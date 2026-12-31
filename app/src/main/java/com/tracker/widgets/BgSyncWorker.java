package com.tracker.widgets;

import android.content.Context;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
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

/**
 * The widgets' ⟳ Sync, the Inbox widget's Sync and the app's own, in the background (5.6, my request: no card showing over
 * everything). Sends what's waiting, fetches the Tracker's latest, and if the Tracker still has to take things in, has that done
 * out of sight (TrackerRun: my laptop, or else this phone). The widget headers say "Syncing…" meanwhile, and a short toast says
 * how it went.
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
        boolean inbox = getInputData().getBoolean("inbox", false) || !Phone.pendingOf(c, "check").isEmpty();
        String msg;
        try {
            alive(c);
            try { if (StepsHC.granted(c)) StepsHC.refresh(c); }   // refused quietly when the app isn't open and may not read in the background
             catch (Throwable ignored) {}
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
                if (!need) msg = TrackerRun.DONE;
                // An Inbox check can wait up to 3 minutes for another open copy of the Tracker to finish its own check (Tracker v109).
                else msg = TrackerRun.go(c, inbox ? 420_000 : 120_000, inbox, this::isStopped, () -> alive(c));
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

    /** Keeps the widget headers on "Syncing…" (it lapses after a minute on its own). */
    private static void alive(Context c) {
        WidgetData.prefs(c).edit().putLong("syncing_at", System.currentTimeMillis()).apply();
    }
}
