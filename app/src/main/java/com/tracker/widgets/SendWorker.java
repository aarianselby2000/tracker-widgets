package com.tracker.widgets;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.ExistingWorkPolicy;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

/** Sends saved phone entries to the sheet, then checks back for the Tracker's result a little later. */
public class SendWorker extends Worker {
    public SendWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    @NonNull
    @Override
    public Result doWork() {
        Context c = getApplicationContext();
        String err = Phone.flush(c);
        WidgetData.prefs(c).edit().putString("send_error", err == null ? "" : err).apply();
        Widgets.updateAll(c);
        if (err != null && err.startsWith("Couldn't send") && getRunAttemptCount() < 8) return Result.retry();
        if (err == null) {
            // If the Tracker is open somewhere it takes entries in within about 30 seconds (a photo takes up to a minute more).
            RefreshWorker.follow(c, 0, ExistingWorkPolicy.REPLACE);
        }
        return Result.success();
    }
}
