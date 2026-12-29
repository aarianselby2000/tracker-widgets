package com.tracker.widgets;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Constraints;
import androidx.work.Data;
import androidx.work.ExistingWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

import java.util.concurrent.TimeUnit;

/** Sends anything left unsent, downloads the Widget tab, and redraws the widgets. */
public class RefreshWorker extends Worker {
    public RefreshWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    /**
     * Seconds between checks after something is sent (5.13, my report: a photo's question reached the sheet just after the
     * first check, and the next one was minutes later). They stop as soon as the Tracker has answered everything.
     */
    static final long[] AFTER = {20, 20, 20, 25, 30, 40, 50, 60, 60};

    static void follow(Context c, int step, ExistingWorkPolicy how) {
        WorkManager.getInstance(c).enqueueUniqueWork("tracker-after", how, new OneTimeWorkRequest.Builder(RefreshWorker.class)
                .setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
                .setInputData(new Data.Builder().putInt("after", step).build()).setInitialDelay(AFTER[step], TimeUnit.SECONDS).build());
    }

    /** The check after this one, or -1 when everything is answered or that was the last. */
    static int next(Context c, int step) {
        return step + 1 < AFTER.length && !Phone.pending(c).isEmpty() ? step + 1 : -1;
    }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        if (Phone.unsent(c) > 0) Phone.flush(c);
        String err = WidgetData.refresh(c);
        if (err == null && WidgetData.canSend(c) && AutoSyncWorker.leftByPc(c)) AutoSyncWorker.now(c);
        // The phone's own widgets: the weather (every 30 minutes, or now after ↻) and steps.
        android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(c);
        boolean force = WidgetData.prefs(c).getBoolean("force_extras", false);
        WidgetData.prefs(c).edit().putBoolean("force_extras", false).apply();
        if (m.getAppWidgetIds(new android.content.ComponentName(c, WeatherWidget.class)).length > 0) Extras.refreshWeather(c, force);
        // Steps, active time and active calories go on to the Tracker's Health section whenever Health Connect is connected,
        // with or without a Steps widget (4.5: I don't use the widget, only the Tracker).
        try { if (StepsHC.granted(c)) StepsHC.refresh(c); } catch (Throwable ignored) {}
        try { Battery.sample(c); } catch (Throwable ignored) {}   // battery by app keeps adding up even when the widget isn't redrawn
        WidgetData.prefs(c).edit().putString("last_error", err == null ? "" : err).apply();
        Widgets.updateAll(c);
        int step = getInputData().getInt("after", -1), next = step < 0 ? -1 : next(c, step);
        if (next >= 0 && !isStopped()) follow(c, next, ExistingWorkPolicy.APPEND_OR_REPLACE);
        return Result.success();
    }
}
