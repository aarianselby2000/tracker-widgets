package com.tracker.widgets;

import android.content.Context;

import androidx.annotation.NonNull;
import androidx.work.Worker;
import androidx.work.WorkerParameters;

/** A minute after the last tap on the Calendar widget: redraw it, which puts it back on this month and the coming-up list. */
public class CalResetWorker extends Worker {
    public CalResetWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    @NonNull
    @Override
    public Result doWork() {
        Widgets.update(getApplicationContext(), CalendarWidget.class);
        return Result.success();
    }
}
