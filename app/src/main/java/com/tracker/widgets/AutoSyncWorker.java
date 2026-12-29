package com.tracker.widgets;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

/**
 * Sync on its own (4.3, my request): about 20 seconds after the last tap on any widget (2 minutes until 5.13), if the
 * Tracker still hasn't taken in what was sent, this runs the Tracker out of sight (no window, nothing on screen) until the
 * sheet's queue is empty and fresh widget data is written, then closes it. Every new tap restarts the 20 seconds, but never
 * cuts off a sync that is running: that one takes the new tap in too. If Android pauses it (battery saver), what's waiting
 * stays waiting and ⟳ Sync still works.
 */
public class AutoSyncWorker extends Worker {
    public AutoSyncWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    static final long WAIT_S = 20;
    private static boolean running, more;   // more: something came while a sync was running

    /** True if one is running: it looks again when it's done, and isn't cut off while the Tracker is saving. */
    private static synchronized boolean leaveIt() {
        if (running) more = true;
        return running;
    }

    static synchronized void started() { running = true; more = false; }

    /** Did something come in the meantime? */
    static synchronized boolean ended() {
        boolean m = more;
        running = more = false;
        return m;
    }

    /** (Re)starts the wait. */
    static void soon(Context c) {
        if (leaveIt()) return;
        Constraints net = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        WorkManager.getInstance(c).enqueueUniqueWork("tracker-auto", ExistingWorkPolicy.REPLACE,
                new OneTimeWorkRequest.Builder(AutoSyncWorker.class).setConstraints(net).setInitialDelay(WAIT_S, TimeUnit.SECONDS).build());
    }

    /** At once: my PC put something in the queue (5.14). */
    static void now(Context c) {
        WidgetData.prefs(c).edit().putLong("pc_sync_at", System.currentTimeMillis()).apply();
        if (leaveIt()) return;
        OneTimeWorkRequest.Builder b = new OneTimeWorkRequest.Builder(AutoSyncWorker.class)
                .setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build());
        if (android.os.Build.VERSION.SDK_INT >= 31) b.setExpedited(androidx.work.OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST);
        WorkManager.getInstance(c).enqueueUniqueWork("tracker-auto", ExistingWorkPolicy.REPLACE, b.build());
    }

    /** Something from my PC still waits and nobody said so (this phone was away): the 30-minute refresh sees it. */
    static boolean leftByPc(Context c) {
        if (System.currentTimeMillis() - WidgetData.prefs(c).getLong("pc_sync_at", 0) < 10 * 60_000L) return false;   // that one is on it
        for (String id : WidgetData.waiting(c)) if (id.startsWith("pc")) return true;
        return false;
    }

    /** Minutes until another try when a sync ended with something still waiting (5.13): Claude was busy, or no connection. -1: none. */
    private static final long[] AGAIN = {10, 15, 30, 60, 60, 120, 120};

    static long again(Context c, int run) {
        return run < AGAIN.length && (Phone.unsent(c) > 0 || !WidgetData.waiting(c).isEmpty()) ? AGAIN[run] : -1;
    }

    private void retryLater(Context c) {
        int run = getInputData().getInt("run", 0);
        long m = again(c, run);
        if (m < 0) return;
        WorkManager.getInstance(c).enqueueUniqueWork("tracker-auto-again", ExistingWorkPolicy.APPEND_OR_REPLACE,
                new OneTimeWorkRequest.Builder(AutoSyncWorker.class).setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                        .setInputData(new androidx.work.Data.Builder().putInt("run", run + 1).build()).setInitialDelay(m, TimeUnit.MINUTES).build());
    }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        started();
        boolean came = false;
        try {
            sync();
        } finally {
            came = ended();
        }
        if (came && (Phone.unsent(c) > 0 || !WidgetData.waiting(c).isEmpty())) {
            soon(c);   // what came too late for this one; it replaces this work, so nothing may follow it here
        } else if (!isStopped() && TrackerWeb.signedIn()) retryLater(c);
        return Result.success();
    }

    private Result sync() {
        Context c = getApplicationContext();
        if (Widgets.syncing(c)) return Result.success();   // ⟳ Sync is already doing it
        try {
            if (Phone.unsent(c) > 0) Phone.flush(c);
            if (WidgetData.refresh(c) != null) return Result.success();
        } catch (Throwable t) { return Result.success(); }
        if (WidgetData.waiting(c).isEmpty() || !TrackerWeb.signedIn()) { Widgets.updateAll(c); return Result.success(); }

        long start = System.currentTimeMillis();
        Handler h = new Handler(Looper.getMainLooper());
        AtomicReference<WebView> web = new AtomicReference<>();
        AtomicBoolean login = new AtomicBoolean(false);
        CountDownLatch made = new CountDownLatch(1);
        h.post(() -> {
            try {
                WebView w = TrackerWeb.make(c);
                w.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView view, String url) { if (TrackerWeb.isLogin(url)) login.set(true); }
                });
                // Not on screen: give it a phone-sized page so it lays out as it would in Sync.
                w.measure(android.view.View.MeasureSpec.makeMeasureSpec(1080, android.view.View.MeasureSpec.EXACTLY),
                        android.view.View.MeasureSpec.makeMeasureSpec(1400, android.view.View.MeasureSpec.EXACTLY));
                w.layout(0, 0, 1080, 1400);
                w.onResume();
                w.resumeTimers();
                w.loadUrl(WidgetData.TRACKER_URL);
                web.set(w);
            } catch (Throwable ignored) {}
            made.countDown();
        });
        try {
            made.await(15, TimeUnit.SECONDS);
            // Every 5 seconds for up to 2 minutes: queue empty and fresh data written?
            while (web.get() != null && !login.get() && !isStopped() && System.currentTimeMillis() - start < 120_000) {
                Thread.sleep(5000);
                if (WidgetData.refresh(c) == null && WidgetData.waiting(c).isEmpty() && Phone.updatedAt(c) >= start - 5000) break;
            }
        } catch (InterruptedException ignored) {
        } finally {
            h.post(() -> { WebView w = web.getAndSet(null); if (w != null) { w.stopLoading(); w.destroy(); } });
        }
        Widgets.updateAll(c);
        return Result.success();
    }
}
