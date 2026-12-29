package com.tracker.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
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
        try { WorkManager.initialize(c, new androidx.work.Configuration.Builder().setExecutor(r -> {}).setTaskExecutor(java.util.concurrent.Executors.newSingleThreadExecutor()).build()); } catch (IllegalStateException already) {}
        WidgetData.prefs(c).edit().clear().commit();
    }

    private void sent(boolean answered) throws Exception {
        long t = System.currentTimeMillis();
        WidgetData.prefs(c).edit().putLong("fetched_at", t)
                .putString("outbox", new JSONArray().put(new JSONObject().put("id", "p1").put("op", "photo").put("ts", t).put("_sent", true).put("_sentAt", t)).toString())
                .putString("waiting", answered ? "[]" : "[\"p1\"]")
                .putString("w", answered ? "{\"ph\":[[\"p1\",\"One question before the rest is logged.\"]]}" : "{}").commit();
    }

    /** What my PC logged is taken in at once when it says so, and by the half-hour refresh when it couldn't (5.14). */
    @Test
    public void takesInWhatThePcLogged() throws Exception {
        WidgetData.prefs(c).edit().putString("waiting", "[\"p1\"]").commit();
        assertFalse("only a widget's own entry", AutoSyncWorker.leftByPc(c));
        WidgetData.prefs(c).edit().putString("waiting", "[\"p1\",\"pcabc\"]").commit();
        assertTrue(AutoSyncWorker.leftByPc(c));
        assertFalse(ask("sync"));
        assertTrue("no phone link, so nothing to sync with", AutoSyncWorker.leftByPc(c));
        WidgetData.prefs(c).edit().putString(WidgetData.KEY_URL, "https://script.google.com/macros/s/x/exec?k=y").commit();
        assertFalse(ask("something else"));
        assertTrue(AutoSyncWorker.leftByPc(c));
        assertTrue(ask("sync"));
        assertFalse("that sync is on it", AutoSyncWorker.leftByPc(c));
        assertEquals(1, WorkManager.getInstance(c).getWorkInfosForUniqueWork("tracker-auto").get().size());
    }

    /** 5.14: 20 seconds after the last tap, and a tap never cuts off a sync that is saving. */
    @Test
    public void aTapWaitsForARunningSync() throws Exception {
        WorkManager wm = WorkManager.getInstance(c);
        assertTrue(AutoSyncWorker.WAIT_S <= 20);
        AutoSyncWorker.soon(c);
        java.util.UUID first = wm.getWorkInfosForUniqueWork("tracker-auto").get().get(0).getId();
        assertEquals(AutoSyncWorker.WAIT_S * 1000, wm.getWorkInfoById(first).get().getInitialDelayMillis());
        AutoSyncWorker.started();
        try {
            AutoSyncWorker.soon(c);
            AutoSyncWorker.now(c);
            assertEquals("the running one is left alone", first, wm.getWorkInfosForUniqueWork("tracker-auto").get().get(0).getId());
        } finally {
            assertTrue("and it knows something came", AutoSyncWorker.ended());
        }
        AutoSyncWorker.started();
        assertFalse(AutoSyncWorker.ended());
        AutoSyncWorker.soon(c);
        assertFalse("none running: the wait starts again", first.equals(wm.getWorkInfosForUniqueWork("tracker-auto").get().get(0).getId()));
    }

    private boolean ask(String what) {
        return c.getContentResolver().call(android.net.Uri.parse("content://com.tracker.widgets.sync"), what, null, null).getBoolean("ok");
    }

    @Test
    public void onlyAnAppWithMyKeyCanAsk() {
        assertTrue(SyncDoor.mine(c, android.os.Process.myUid()));
        int other = 10_777;
        org.robolectric.shadows.ShadowPackageManager pm = org.robolectric.Shadows.shadowOf(c.getPackageManager());
        android.content.pm.PackageInfo p = new android.content.pm.PackageInfo();
        p.packageName = "someone.else";
        p.applicationInfo = new android.content.pm.ApplicationInfo();
        p.applicationInfo.packageName = p.packageName;
        p.applicationInfo.uid = other;
        p.signatures = new android.content.pm.Signature[]{new android.content.pm.Signature("aabb")};
        pm.installPackage(p);
        pm.setPackagesForUid(other, p.packageName);
        assertFalse(SyncDoor.mine(c, other));
        assertFalse("nobody", SyncDoor.mine(c, 10_778));
        android.content.pm.PackageInfo q = new android.content.pm.PackageInfo();
        q.packageName = "my.other.app";
        q.applicationInfo = new android.content.pm.ApplicationInfo();
        q.applicationInfo.packageName = q.packageName;
        q.applicationInfo.uid = 10_779;
        q.signatures = pm.getInternalMutablePackageInfo(c.getPackageName()).signatures = new android.content.pm.Signature[]{new android.content.pm.Signature("ccdd")};
        pm.installPackage(q);
        pm.setPackagesForUid(10_779, q.packageName);
        assertTrue("signed with my key", SyncDoor.mine(c, 10_779));
        assertFalse(SyncDoor.mine(c, other));
        org.robolectric.shadows.ShadowBinder.setCallingUid(other);
        try {
            ask("sync");
            org.junit.Assert.fail("it let a stranger in");
        } catch (SecurityException right) {
            // as it should
        } finally {
            org.robolectric.shadows.ShadowBinder.reset();
        }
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
