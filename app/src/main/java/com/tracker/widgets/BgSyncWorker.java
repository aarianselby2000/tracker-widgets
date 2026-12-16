package com.tracker.widgets;

import android.content.Context;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.Data;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.OutOfQuotaPolicy;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;

/**
 * The widgets' ⟳ Sync and the Inbox widget's Sync, in the background (5.6, my request: sync without a card showing over
 * everything). Sends what's waiting, fetches the Tracker's latest, and if the Tracker still has to take things in, runs it
 * out of sight (no window) until the sheet's queue is empty and fresh widget data is written. The widget headers say
 * "Syncing…" meanwhile, and a short toast says how it went. The app's own Sync button still uses SyncActivity.
 */
public class BgSyncWorker extends Worker {
    public BgSyncWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    /** Starts a sync now. With inbox, the Tracker is also asked to check email and texts. */
    static void start(Context c, boolean inbox) {
        if (inbox && WidgetData.canSend(c)) {
            try { Phone.send(c, new org.json.JSONObject().put("op", "check").put("what", "inbox")); } catch (Exception ignored) {}
        }
        WidgetData.prefs(c).edit().putLong("syncing_at", System.currentTimeMillis()).apply();
        OneTimeWorkRequest.Builder b = new OneTimeWorkRequest.Builder(BgSyncWorker.class)
                .setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .setInputData(new Data.Builder().putBoolean("inbox", inbox).build());
        if (Build.VERSION.SDK_INT >= 31) b.setExpedited(OutOfQuotaPolicy.RUN_AS_NON_EXPEDITED_WORK_REQUEST);
        // A second tap while one is running doesn't start another (an Inbox check request was already queued above).
        WorkManager.getInstance(c).enqueueUniqueWork("tracker-sync", ExistingWorkPolicy.KEEP, b.build());
        Widgets.updateAll(c);   // the headers say "Syncing…" meanwhile
    }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        long start = System.currentTimeMillis();
        boolean inbox = getInputData().getBoolean("inbox", false) || !Phone.pendingOf(c, "check").isEmpty();
        String msg;
        try {
            alive(c);
            try { if (StepsHC.grantedBackground(c)) StepsHC.refresh(c); } catch (Throwable ignored) {}
            if (Phone.unsent(c) > 0) Phone.flush(c);
            String err = WidgetData.refresh(c);
            try {
                android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(c);
                if (m.getAppWidgetIds(new android.content.ComponentName(c, WeatherWidget.class)).length > 0) Extras.refreshWeather(c, true);
            } catch (Throwable ignored) {}
            if (err != null) msg = err;
            else {
                int waiting = WidgetData.waiting(c).size();
                boolean need = inbox || waiting > 0 || System.currentTimeMillis() - Phone.updatedAt(c) > 20 * 60_000L;
                if (!need) msg = "Synced ✓";
                else if (!TrackerWeb.signedIn()) msg = "Sign in to Claude in Tracker Widgets so Sync can open the Tracker.";
                // An Inbox check can wait up to 3 minutes for another open copy of the Tracker to finish its own check (Tracker v109).
                else msg = runTracker(c, start, inbox ? 420_000 : 100_000);
            }
        } catch (Throwable t) {
            msg = "Couldn't sync (" + t.getClass().getSimpleName() + ")";
        } finally {
            WidgetData.prefs(c).edit().putLong("syncing_at", 0).apply();
            Widgets.updateAll(c);
        }
        final String m = msg;
        new Handler(Looper.getMainLooper()).post(() -> Toast.makeText(c, m, Toast.LENGTH_SHORT).show());
        return Result.success();
    }

    /** Keeps the widget headers on "Syncing…" (it lapses after 30 s on its own). */
    private static void alive(Context c) {
        WidgetData.prefs(c).edit().putLong("syncing_at", System.currentTimeMillis()).apply();
    }

    /** Runs the Tracker with no window until it has taken everything in, the time runs out, or it needs a sign-in. */
    private String runTracker(Context c, long start, long timeout) {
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
                // Not on screen: give it a phone-sized page so it lays out as it would on screen.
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
        String res = "The Tracker didn't finish in time. It'll catch up the next time it's open.";
        try {
            made.await(15, TimeUnit.SECONDS);
            if (web.get() == null) return "Couldn't open the Tracker here.";
            int n = 0;
            while (!isStopped() && System.currentTimeMillis() - start < timeout) {
                Thread.sleep(4000);
                alive(c);
                if (login.get()) { res = "Sign in to Claude in Tracker Widgets so Sync can open the Tracker."; break; }
                boolean fresh = WidgetData.refresh(c) == null && WidgetData.waiting(c).isEmpty() && Phone.updatedAt(c) >= start - 5000;
                if (fresh) { res = "Synced ✓"; break; }
                if (++n % 3 == 0) Widgets.updateAll(c);
            }
            if (isStopped()) res = "Sync was paused by Android. It'll catch up the next time the Tracker is open.";
        } catch (InterruptedException ignored) {
        } finally {
            h.post(() -> { WebView w = web.getAndSet(null); if (w != null) { w.stopLoading(); w.destroy(); } });
        }
        return res;
    }
}
