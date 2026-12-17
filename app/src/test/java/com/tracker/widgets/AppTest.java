package com.tracker.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.os.Looper;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import org.json.JSONArray;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** The app itself: its home page, each widget's page, Settings, and the small Sync card. With -PartOut it also saves pictures. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = {35, 28}, qualifiers = "w411dp-h915dp-xxhdpi")
public class AppTest {
    /** Tile name, the widget's key in art.js, and the part of its page only it has (0: none). */
    private static final Object[][] TILES = {{"HEALTH", "health", R.id.sec_health}, {"MONEY", "money", 0}, {"SCHOOL", "school", 0}, {"SCHEDULE", "schedule", 0},
            {"INBOX", "inbox", R.id.sec_inbox}, {"SCREEN TIME", "screen", R.id.sec_screen}, {"WEATHER", "weather", R.id.sec_weather}, {"CALENDAR", "calendar", R.id.sec_calendar}};
    private Context c;

    @Before
    public void data() throws Exception {
        c = RuntimeEnvironment.getApplication();
        try { androidx.work.WorkManager.initialize(c, new androidx.work.Configuration.Builder().setExecutor(r -> {}).build()); } catch (IllegalStateException already) {}
        android.content.SharedPreferences.Editor e = WidgetData.prefs(c).edit().clear()
                .putString("rows", new JSONArray().put(new JSONArray().put("updated").put(java.time.Instant.now().minusSeconds(720).toString())).toString())
                .putString(WidgetData.KEY_URL, "http://127.0.0.1:9/script.google.com/macros/exec?k=test").putLong("fetched_at", System.currentTimeMillis());
        String f = System.getProperty("art.widget", "");
        if (!f.isEmpty()) e.putString("w", new String(Files.readAllBytes(new File(f).toPath()), "UTF-8"));
        e.commit();
    }

    private static void all(View v, List<View> out) {
        if (v.getVisibility() != View.VISIBLE) return;
        out.add(v);
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) all(((ViewGroup) v).getChildAt(i), out);
    }

    private static View root(android.app.Activity a) { return ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0); }

    private static List<TextView> texts(View root) {
        List<View> l = new ArrayList<>();
        all(root, l);
        List<TextView> out = new ArrayList<>();
        for (View v : l) if (v instanceof TextView) out.add((TextView) v);
        return out;
    }

    private static TextView find(View root, String text) {
        for (TextView t : texts(root)) if (text.contentEquals(t.getText())) return t;
        return null;
    }

    /** What a tap there would press: the text itself or the box it's in. */
    private static void tap(View v) {
        while (v != null && !v.hasOnClickListeners()) v = (View) v.getParent();
        assertNotNull("something to tap", v);
        v.performClick();
    }

    private static View lay(View v, int w, int h) {
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, h == 0 ? View.MeasureSpec.UNSPECIFIED : View.MeasureSpec.EXACTLY));
        v.layout(0, 0, v.getMeasuredWidth(), v.getMeasuredHeight());
        return v;
    }

    private void shot(View v, String name, int w, int h) throws Exception {
        String out = System.getProperty("art.out", "");
        if (out.isEmpty() || android.os.Build.VERSION.SDK_INT != 35) return;
        lay(v, w, h);
        v.getViewTreeObserver().dispatchOnPreDraw();   // where a one-line box scrolls to its text
        Bitmap b = Bitmap.createBitmap(v.getWidth(), v.getHeight(), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        cv.drawColor(0xFF46566F);
        v.draw(cv);
        try (FileOutputStream os = new FileOutputStream(new File(out, name + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, os); }
    }

    private MainActivity app() {
        MainActivity a = Robolectric.buildActivity(MainActivity.class).create().start().resume().visible().get();
        shadowOf(Looper.getMainLooper()).idle();
        return a;
    }

    @Test
    public void eachTileOpensItsPage() throws Exception {
        MainActivity a = app();
        View r = root(a);
        shot(r, "app_home", 1233, 2745);
        for (Object[] t : TILES) {
            assertNotNull(t[0] + " has a tile", find(r, (String) t[0]));
            tap(find(r, (String) t[0]));
            assertEquals(View.GONE, a.findViewById(R.id.home_page).getVisibility());
            assertEquals(t[0], ((TextView) a.findViewById(R.id.det_title)).getText().toString());
            for (int s : new int[]{R.id.sec_health, R.id.sec_inbox, R.id.sec_screen, R.id.sec_weather, R.id.sec_calendar})
                assertEquals(t[0] + " shows its own settings", s == (int) t[2], a.findViewById(s).getVisibility() == View.VISIBLE);
            shot(r, "app_" + t[1], 1233, 2745);
            a.findViewById(R.id.det_back).performClick();
            assertEquals(View.VISIBLE, a.findViewById(R.id.home_page).getVisibility());
        }
        a.findViewById(R.id.gear).performClick();
        assertEquals(View.VISIBLE, a.findViewById(R.id.settings_page).getVisibility());
        shot(r, "app_settings", 1233, 2745);
        a.onBackPressed();
        assertEquals("back goes home", View.VISIBLE, a.findViewById(R.id.home_page).getVisibility());
        assertFalse(a.isFinishing());
        a.findViewById(R.id.sync_now).performClick();
        assertEquals(SyncActivity.class.getName(), shadowOf(a).getNextStartedActivity().getComponent().getClassName());
    }

    /** Every page is in its widget's colors (the widgets' are in art.js), with a drawing on its tile. */
    @Test
    public void colorsMatchTheWidgets() throws Exception {
        String js;
        try (InputStream in = c.getAssets().open("art.js")) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            js = o.toString("UTF-8");
        }
        for (Object[] t : TILES) {
            Matcher m = Pattern.compile(t[1] + ": \\[\"(#[0-9a-f]{6})\"").matcher(js);
            assertTrue(t[1] + " is in art.js", m.find());
            assertEquals((String) t[1], Integer.toHexString(Color.parseColor(m.group(1))), Integer.toHexString(Look.tile((String) t[1]).accent));
            Bitmap b = Look.pic(c, "t_" + t[1], 60);
            assertTrue("a drawing for " + t[1], b != null && b.getWidth() >= 50);
            int on = 0;
            for (int x = 0; x < b.getWidth(); x++) for (int y = 0; y < 60; y++) if ((b.getPixel(x, y) >>> 24) > 128) on++;
            assertTrue(t[1] + " draws " + on, on > b.getWidth() * 60 / 8);
        }
    }

    /** No page still has text in the old gray, red, green, blue or yellow. */
    @Test
    public void nothingInTheOldColors() {
        List<Integer> old = Arrays.asList(0xFF9AA4B1, 0xFFEF6A6A, 0xFF55B981, 0xFF6B9CEC, 0xFFE8BD34, 0xFF5BB3F0, 0xFFA78BF0, 0xFFF0AC55, 0xFF0B1A33);
        MainActivity a = app();
        View r = root(a);
        check("home", r, old);
        for (Object[] t : TILES) {
            tap(find(r, (String) t[0]));
            check((String) t[0], r, old);
            a.findViewById(R.id.det_back).performClick();
        }
        a.findViewById(R.id.gear).performClick();
        a.findViewById(R.id.show_data).performClick();
        check("settings", r, old);
        check("sync", root(Robolectric.buildActivity(SyncActivity.class).create().get()), old);
    }

    private static void check(String page, View r, List<Integer> old) {
        for (TextView t : texts(r)) assertFalse(page + ": \"" + t.getText() + "\" is " + Integer.toHexString(t.getCurrentTextColor()), old.contains(t.getCurrentTextColor()));
    }

    @Test
    public void syncCard() throws Exception {
        SyncActivity a = Robolectric.buildActivity(SyncActivity.class).create().get();
        View r = root(a);
        TextView s = a.findViewById(R.id.sync_status), b = a.findViewById(R.id.sync_action);
        s.setText("Opening the Tracker to add 2 waiting…");
        shot(r, "app_sync", 1233, 0);
        assertEquals(View.GONE, b.getVisibility());
        s.setText("To add what the widgets sent, the Tracker has to open. Sign in to Claude once in Tracker Widgets so Sync can do that here.");
        b.setText("Sign in");
        b.setVisibility(View.VISIBLE);
        shot(r, "app_sync2", 1233, 0);
        a.findViewById(R.id.sync_close).performClick();
        shadowOf(Looper.getMainLooper()).idle();
        assertTrue(a.isFinishing());
    }

    /** Health Connect's "why do you want this" page says where steps really go (ActivitySend: the sheet, then the Tracker). */
    @Test
    public void privacyPageIsTrue() throws Exception {
        View r = root(Robolectric.buildActivity(PrivacyActivity.class).create().start().resume().visible().get());
        StringBuilder all = new StringBuilder();
        for (TextView t : texts(r)) all.append(t.getText()).append(' ');
        shot(r, "app_privacy", 1233, 2745);
        assertFalse("steps are sent on", all.toString().contains("stay on your phone"));
        assertTrue(all.toString().contains("your Google Sheet") && all.toString().contains("Tracker"));
    }

    /** A narrow phone with big text: every title still shows all of itself. */
    @Test
    @Config(qualifiers = "w320dp-h640dp-xxhdpi", fontScale = 1.5f)
    public void narrowWithBigText() throws Exception {
        MainActivity a = app();
        View r = root(a);
        lay(r, 960, 1920);
        for (Object[] t : TILES) whole(find(r, (String) t[0]));
        whole(a.findViewById(R.id.home_title));
        assertTrue("HEALTH is still readable in its tag", find(r, "HEALTH").getTextSize() >= 33);   // 11dp
        shot(r, "app_big_home", 960, 3400);
        for (Object[] t : TILES) {
            tap(find(r, (String) t[0]));
            lay(r, 960, 1920);
            whole(a.findViewById(R.id.det_title));
            if (t[1].equals("health")) shot(r, "app_big_health", 960, 3400);
            a.findViewById(R.id.det_back).performClick();
        }
        SyncActivity s = Robolectric.buildActivity(SyncActivity.class, new Intent()).create().get();
        ((TextView) s.findViewById(R.id.sync_status)).setText("Opening the Tracker to add 2 waiting…");
        shot(root(s), "app_big_sync", 960, 0);
        lay(root(s), 960, 0);
        assertTrue("the Sync card keeps its close button", s.findViewById(R.id.sync_close).getWidth() >= 90);
    }

    private static void whole(TextView t) {
        assertTrue("all of " + t.getText() + " shows", t.getLineCount() == 1 && t.getLayout().getLineEnd(0) == t.getText().length()
                && t.getLayout().getLineWidth(0) <= t.getWidth() - t.getPaddingLeft() - t.getPaddingRight() + 1);
    }
}
