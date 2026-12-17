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
 * Sync on its own (4.3, my request): about 2 minutes after the last tap on any widget, if the Tracker still hasn't taken
 * in what was sent, this runs the Tracker out of sight (no window, nothing on screen) until the sheet's queue is empty
 * and fresh widget data is written, then closes it. Every new tap restarts the 2 minutes. If Android pauses it (battery
 * saver), what's waiting stays waiting and ⟳ Sync still works.
 */
public class AutoSyncWorker extends Worker {
    public AutoSyncWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    /** (Re)starts the 2-minute wait. */
    static void soon(Context c) {
        Constraints net = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        WorkManager.getInstance(c).enqueueUniqueWork("tracker-auto", ExistingWorkPolicy.REPLACE,
                new OneTimeWorkRequest.Builder(AutoSyncWorker.class).setConstraints(net).setInitialDelay(2, TimeUnit.MINUTES).build());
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
        Result r = sync();
        if (!isStopped() && TrackerWeb.signedIn()) retryLater(getApplicationContext());
        return r;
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
