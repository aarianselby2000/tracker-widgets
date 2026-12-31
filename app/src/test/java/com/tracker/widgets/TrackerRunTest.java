package com.tracker.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.ProviderInfo;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.After;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;

import java.net.InetAddress;
import java.net.ServerSocket;
import java.net.Socket;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

/** 6.0: my laptop takes in what the widgets sent, through Claude Infinite; this phone only when the laptop can't. */
@RunWith(RobolectricTestRunner.class)
@Config(sdk = {35, 28})
public class TrackerRunTest {
    /** The Claude Infinite app, as far as this one sees it. */
    public static class Infinite extends ContentProvider {
        static final Deque<String> says = new ArrayDeque<>();
        static final List<String> asked = new ArrayList<>();
        static Runnable then;
        @Override public Bundle call(String what, String arg, Bundle more) {
            asked.add(what + ":" + arg);
            String s = says.size() > 1 ? says.poll() : says.peek();
            if ("breaks".equals(s)) throw new IllegalStateException("oops");
            if ("done".equals(s) && then != null) then.run();
            Bundle b = new Bundle();
            b.putString("state", s);
            if ("no".equals(s)) b.putString("why", "The laptop didn't answer.");
            return b;
        }
        @Override public boolean onCreate() { return true; }
        @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
        @Override public String getType(Uri u) { return null; }
        @Override public Uri insert(Uri u, ContentValues v) { return null; }
        @Override public int delete(Uri u, String s, String[] a) { return 0; }
        @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
    }

    private Context c;
    private ServerSocket sheet;
    private volatile String waiting = "[\"p1\"]";
    private int here;
    private String hereSays;

    @Before
    public void data() throws Exception {
        c = RuntimeEnvironment.getApplication();
        sheet = new ServerSocket(0, 5, InetAddress.getLoopbackAddress());
        new Thread(() -> {
            while (!sheet.isClosed()) try (Socket s = sheet.accept()) {
                java.io.InputStream in = s.getInputStream();
                StringBuilder head = new StringBuilder();
                while (head.indexOf("\r\n\r\n") < 0) head.append((char) in.read());
                byte[] b = new JSONObject().put("ok", true).put("waiting", new JSONArray(waiting))
                        .put("rows", new JSONArray().put(new JSONArray().put("updated").put(java.time.Instant.now().toString()))).toString().getBytes("UTF-8");
                s.getOutputStream().write(("HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: " + b.length + "\r\nConnection: close\r\n\r\n").getBytes());
                s.getOutputStream().write(b);
            } catch (Exception closed) { /* the test is over */ }
        }).start();
        WidgetData.prefs(c).edit().clear().putString(WidgetData.KEY_URL, "http://127.0.0.1:" + sheet.getLocalPort() + "/script.google.com/macros/exec?k=test").commit();
        Infinite.says.clear();
        Infinite.asked.clear();
        Infinite.then = null;
        TrackerRun.PAUSE_MS = 5;
        TrackerRun.here = (ctx, start, most, stop, tick) -> { here++; return hereSays; };
        here = 0;
        hereSays = TrackerRun.DONE;
    }

    @After
    public void over() throws Exception {
        sheet.close();
        TrackerRun.PAUSE_MS = 4000;
        TrackerRun.here = TrackerRun::phone;
    }

    private void infinite(String... says) {
        ProviderInfo i = new ProviderInfo();
        i.authority = "com.claudepc.sync";
        i.packageName = "com.claudepc";
        i.name = Infinite.class.getName();
        i.applicationInfo = new android.content.pm.ApplicationInfo();
        i.applicationInfo.packageName = "com.claudepc";
        org.robolectric.Shadows.shadowOf(c.getPackageManager()).addOrUpdateProvider(i);
        Robolectric.buildContentProvider(Infinite.class).create(i);
        for (String s : says) Infinite.says.add(s);
    }

    private String go(boolean inbox) { return TrackerRun.go(c, 2000, inbox, () -> false, () -> {}); }

    @Test
    public void theLaptopTakesItInAndThePhoneOpensNothing() {
        infinite("working", "working", "done");
        Infinite.then = () -> waiting = "[]";
        assertEquals(TrackerRun.DONE, go(false));
        assertEquals(3, Infinite.asked.size());
        assertEquals("sync:null", Infinite.asked.get(0));
        assertEquals(0, here);
        assertTrue(TrackerRun.last(c).isEmpty());
    }

    @Test
    public void anInboxCheckSaysSo() {
        infinite("done");
        waiting = "[]";
        assertEquals(TrackerRun.DONE, go(true));
        assertEquals("sync:inbox", Infinite.asked.get(0));
    }

    @Test
    public void whenTheLaptopCantThePhoneDoesIt() {
        for (String s : new String[]{"no", "breaks"}) {
            here = 0;
            Infinite.says.clear();
            infinite(s);
            assertEquals(TrackerRun.DONE, go(false));
            assertEquals(s, 1, here);
            assertFalse("the app can say why", TrackerRun.last(c).isEmpty());
        }
    }

    @Test
    public void withoutClaudeInfiniteThePhoneDoesIt() {
        assertFalse(TrackerRun.pcApp(c));
        assertEquals(TrackerRun.DONE, go(false));
        assertEquals(1, here);
    }

    /** Something typed while the laptop was finishing: it's asked again, but not forever. */
    @Test
    public void whatCameTooLateIsAskedForAgain() {
        infinite("done");
        int[] n = {0};
        Infinite.then = () -> { if (++n[0] == 2) waiting = "[]"; };
        assertEquals(TrackerRun.DONE, go(false));
        assertEquals(2, Infinite.asked.size());
        waiting = "[\"p2\"]";
        Infinite.then = null;
        Infinite.asked.clear();
        assertEquals(TrackerRun.LATE, go(false));
        assertTrue("" + Infinite.asked.size(), Infinite.asked.size() <= 3);
        assertEquals("never both at once", 0, here);
    }

    @Test
    public void aLaptopThatNeverFinishesIsGivenUpOn() {
        infinite("working");
        long t = System.nanoTime();
        assertEquals(TrackerRun.LATE, TrackerRun.go(c, 100, false, () -> false, () -> {}));
        assertTrue((System.nanoTime() - t) / 1_000_000 < 5000);
        assertEquals(0, here);
    }

    @Test
    public void aStoppedSyncStops() {
        infinite("working");
        assertEquals(TrackerRun.PAUSED, TrackerRun.go(c, 60_000, false, () -> true, () -> {}));
        assertEquals(0, here);
    }
}
