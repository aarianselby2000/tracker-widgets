package com.tracker.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import android.content.Context;

import androidx.work.WorkInfo;
import androidx.work.WorkManager;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

/** After something is sent, the widgets keep checking back until the Tracker has answered (5.13). */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = {35, 28})
public class SyncTest {
    private Context c;

    @Before
    public void data() {
        c = RuntimeEnvironment.getApplication();
        try { WorkManager.initialize(c, new androidx.work.Configuration.Builder().setExecutor(r -> {}).setTaskExecutor(Runnable::run).build()); } catch (IllegalStateException already) {}
        WidgetData.prefs(c).edit().clear().commit();
    }

    private void sent(boolean answered) throws Exception {
        long t = System.currentTimeMillis();
        WidgetData.prefs(c).edit().putLong("fetched_at", t)
                .putString("outbox", new JSONArray().put(new JSONObject().put("id", "p1").put("op", "photo").put("ts", t).put("_sent", true).put("_sentAt", t)).toString())
                .putString("waiting", answered ? "[]" : "[\"p1\"]")
                .putString("w", answered ? "{\"ph\":[[\"p1\",\"One question before the rest is logged.\"]]}" : "{}").commit();
    }

    @Test
    public void checksBackOftenAtFirst() {
        long at = 0, worst = 0;
        for (long s : RefreshWorker.AFTER) { at += s; worst = Math.max(worst, s); }
        assertTrue("first look within 25 s", RefreshWorker.AFTER[0] <= 25);
        assertTrue("never more than a minute apart", worst <= 60);
        assertTrue("for at least 5 minutes: " + at, at >= 300);
    }

    @Test
    public void keepsCheckingUntilAnswered() throws Exception {
        sent(false);
        assertEquals(1, RefreshWorker.next(c, 0));
        sent(true);
        assertEquals("answered: no more checks", -1, RefreshWorker.next(c, 1));
        sent(false);
        assertEquals("the last check", -1, RefreshWorker.next(c, RefreshWorker.AFTER.length - 1));
    }

    @Test
    public void anUnfinishedSyncTriesAgainLater() throws Exception {
        sent(false);
        long last = 0, total = 0;
        for (int i = 0; AutoSyncWorker.again(c, i) >= 0; i++) { long m = AutoSyncWorker.again(c, i); assertTrue(m >= 10 && m >= last); last = m; total += m; assertTrue("it stops", i < 50); }
        assertTrue("covers the evening: " + total, total >= 5 * 60);
        sent(true);
        WidgetData.prefs(c).edit().putString("waiting", "[]").commit();
        assertEquals("nothing waiting: no retry", -1, AutoSyncWorker.again(c, 0));
    }
}
