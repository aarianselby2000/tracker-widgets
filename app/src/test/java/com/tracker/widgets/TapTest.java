package com.tracker.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.os.Bundle;
import android.os.Looper;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Assume;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

/**
 * Puts each widget on a pretend home screen the size it has on the phone, taps its buttons, and checks what's sent.
 * Needs example widget data (-PartWidget=file, the Tracker's json); with -PartOut it also saves pictures with every tap outlined.
 */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = {35, 28}, qualifiers = "w411dp-h915dp-xxhdpi")
public class TapTest {
    private static final String[] KINDS = {"health", "money", "school", "schedule", "sleep", "inbox", "calendar", "weather", "screen"};
    private static final Class<?>[] PROV = {FoodWidget.class, MoneyWidget.class, DeadlinesWidget.class, ScheduleWidget.class, SleepStudyWidget.class, InboxWidget.class, CalendarWidget.class, WeatherWidget.class, ScreenTimeWidget.class};
    private Context c;
    private AppWidgetManager m;

    @Before
    public void data() throws Exception {
        String f = System.getProperty("art.widget", "");
        Assume.assumeFalse(f.isEmpty());
        c = RuntimeEnvironment.getApplication();
        m = AppWidgetManager.getInstance(c);
        try { androidx.work.WorkManager.initialize(c, new androidx.work.Configuration.Builder().setExecutor(r -> {}).build()); } catch (IllegalStateException already) {}   // its jobs never run here: nothing is sent
        WidgetData.prefs(c).edit().clear()
                .putString("w", new String(Files.readAllBytes(new File(f).toPath()), "UTF-8"))
                .putString("rows", new JSONArray().put(new JSONArray().put("updated").put(java.time.Instant.now().minusSeconds(720).toString())).toString())
                .putString(WidgetData.KEY_URL, "http://127.0.0.1:9/script.google.com/macros/exec?k=test").putLong("fetched_at", System.currentTimeMillis()).commit();
        ArtView.forget();
    }

    private int put(Class<?> prov, int w, int h) {
        @SuppressWarnings("unchecked") Class<? extends android.appwidget.AppWidgetProvider> k = (Class<? extends android.appwidget.AppWidgetProvider>) prov;
        int id = shadowOf(m).createWidget(k, R.layout.widget_art);
        Bundle o = new Bundle();
        o.putInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, w);
        o.putInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, h);
        m.updateAppWidgetOptions(id, o);
        settle();
        return id;
    }

    /** Lets the drawing thread and the main thread finish what they were given. */
    private void settle() {
        for (int i = 0; i < 3; i++) {
            try { Widgets.DRAW.submit(() -> {}).get(60, TimeUnit.SECONDS); } catch (Exception e) { throw new RuntimeException(e); }
            shadowOf(Looper.getMainLooper()).idle();
        }
    }

    private static View lay(View v, int w, int h) {
        v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(h, h == 0 ? View.MeasureSpec.UNSPECIFIED : View.MeasureSpec.EXACTLY));
        v.layout(0, 0, v.getMeasuredWidth(), v.getMeasuredHeight());
        return v;
    }

    private static void taps(View v, List<View> out) {
        if (v.getVisibility() != View.VISIBLE) return;
        if (v.hasOnClickListeners() && v.getId() != R.id.root) out.add(v);
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) taps(((ViewGroup) v).getChildAt(i), out);
    }

    private static int[] at(View v, View root) {
        int x = 0, y = 0;
        for (View a = v; a != root; a = (View) a.getParent()) { x += a.getLeft(); y += a.getTop(); }
        return new int[]{x, y, v.getWidth(), v.getHeight()};
    }

    private View widget(int id, int w, int h) {
        float den = c.getResources().getDisplayMetrics().density;
        return lay(shadowOf(m).getViewFor(id), Math.round(w * den), Math.round(h * den));
    }

    private JSONObject last() {
        JSONArray a = Phone.outbox(c);
        return a.length() == 0 ? null : a.optJSONObject(a.length() - 1);
    }

    private void tap(int id, String says) {
        List<View> l = new ArrayList<>();
        taps(widget(id, 372, 523), l);
        StringBuilder all = new StringBuilder();
        for (View v : l) {
            all.append(v.getContentDescription()).append(" | ");
            if (String.valueOf(v.getContentDescription()).startsWith(says)) { v.performClick(); settle(); return; }
        }
        throw new AssertionError("no button \"" + says + "\" in: " + all);
    }

    /** A tap in the list: what Android does with the row's fill-in values and the list's template. */
    private void tapRow(int id, String says) throws Exception {
        ArtView.Rows q = ArtView.rows(c, id);
        StringBuilder all = new StringBuilder();
        for (int i = 0; i < q.a.length(); i++) {
            JSONArray h = q.a.getJSONObject(i).optJSONArray("hits");
            for (int j = 0; h != null && j < h.length(); j++) {
                all.append(h.getJSONArray(j).optString(5)).append(" | ");
                if (!h.getJSONArray(j).optString(5).startsWith(says)) continue;
                new ActionReceiver().onReceive(c, ArtView.extras(new Intent(c, ActionReceiver.class).setAction(ActionReceiver.ACT_LIST), h.getJSONArray(j).getJSONObject(4), id));
                settle();
                return;
            }
        }
        throw new AssertionError("no row button \"" + says + "\" in: " + all);
    }

    @Test
    public void everyWidgetShows() throws Exception {
        String out = System.getProperty("art.out", "");
        int w = 372, h = 523;
        float den = c.getResources().getDisplayMetrics().density;
        for (int k = 0; k < KINDS.length; k++) {
            int id = put(PROV[k], w, h);
            ArtView.forget();
            assertTrue(KINDS[k] + ": " + WidgetData.prefs(c).getString("art_err", ""), ArtView.show(c, m, KINDS[k], id));
            View v = widget(id, w, h);
            assertNotNull(KINDS[k] + " isn't the drawn one", v.findViewById(R.id.art_pic));
            List<View> l = new ArrayList<>();
            taps(v, l);
            Bitmap b = Bitmap.createBitmap(v.getWidth(), v.getHeight(), Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(b);
            v.draw(cv);
            Paint p = new Paint();
            p.setStyle(Paint.Style.STROKE);
            p.setStrokeWidth(3);
            p.setColor(0xFFFF2BD6);
            for (View t : l) {
                int[] a = at(t, v);
                assertTrue(KINDS[k] + " tap off the widget: " + t.getContentDescription(), a[0] >= 0 && a[1] >= 0 && a[2] > 20 && a[3] > 20 && a[0] + a[2] <= v.getWidth() + 2 && a[1] + a[3] <= v.getHeight() + 2);
                cv.drawRect(a[0], a[1], a[0] + a[2], a[1] + a[3], p);
            }
            View box = v.findViewById(R.id.art_list_box);
            if (box.getVisibility() == View.VISIBLE) {
                int[] a = {box.getPaddingLeft(), box.getPaddingTop(), v.getWidth() - box.getPaddingLeft() - box.getPaddingRight(), v.getHeight() - box.getPaddingTop() - box.getPaddingBottom()};
                p.setColor(0xFF2BE3FF);
                cv.drawRect(a[0], a[1], a[0] + a[2], a[1] + a[3], p);
                ArtView.Rows q = ArtView.rows(c, id);
                cv.save();
                cv.clipRect(a[0], a[1], a[0] + a[2], a[1] + a[3]);
                int y = a[1];
                for (int i = 0; i < q.a.length(); i++) {
                    RemoteViews rv = ArtView.row(c, q, i, id);
                    View r = lay(rv.apply(c, new FrameLayout(c)), a[2], 0);
                    assertEquals(KINDS[k] + " row " + i + " height", q.a.getJSONObject(i).getDouble("h") * q.k, r.getHeight(), 3);
                    if (y < a[1] + a[3]) {
                        cv.save();
                        cv.translate(a[0], y);
                        r.draw(cv);
                        p.setColor(0xFFFF2BD6);
                        for (int n = 0; n < ArtView.TAP.length; n++) if (r.findViewById(ArtView.BOX[n]).getVisibility() == View.VISIBLE) {
                            int[] z = at(r.findViewById(ArtView.TAP[n]), r);
                            cv.drawRect(z[0], z[1], z[0] + z[2], z[1] + z[3], p);
                        }
                        cv.restore();
                    }
                    y += r.getHeight();
                }
                cv.restore();
            }
            if (!out.isEmpty() && android.os.Build.VERSION.SDK_INT == 35) try (FileOutputStream os = new FileOutputStream(new File(out, "apply_" + KINDS[k] + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, os); }
        }
    }

    /** No row may have more buttons than the row layout has room for. */
    @Test
    public void rowsHaveRoomForTheirButtons() throws Exception {
        for (int k = 0; k < KINDS.length; k++) {
            int id = put(PROV[k], 372, 523);
            ArtView.Rows q = ArtView.rows(c, id);
            // New Android versions drop the rows that don't fit in 800 KB (pictures, taps and all)
            int size = 0;
            for (int i = 0; i < q.a.length(); i++) {
                android.os.Parcel p = android.os.Parcel.obtain();
                ArtView.row(c, q, i, id).writeToParcel(p, 0);
                size += p.dataSize();
                p.recycle();
            }
            System.out.println("rows of " + KINDS[k] + ": " + q.a.length() + ", " + size / 1024 + " KB");
            assertTrue(KINDS[k] + " rows take " + size / 1024 + " KB", size < 760 << 10);
            for (int i = 0; i < q.a.length(); i++) {
                JSONArray h = q.a.getJSONObject(i).optJSONArray("hits");
                assertTrue(KINDS[k] + " row " + i, h == null || h.length() <= ArtView.TAP.length);
            }
        }
    }

    /** 40 apps with busy rows: the pictures get smaller, none is left out. */
    @Test
    public void longListsFit() throws Exception {
        int id = put(InboxWidget.class, 372, 523);
        JSONArray few = ArtView.rows(c, id).a, many = new JSONArray();
        for (int i = 0; i < 60; i++) { JSONObject o = new JSONObject(few.getJSONObject(i % few.length()).toString()); many.put(o.put("svg", o.getString("svg").replace("</svg>", "<rect x=\"" + i * 3 + "\" y=\"9\" width=\"40\" height=\"20\" fill=\"#12" + (10 + i) + "ff\"/></svg>"))); }
        long t = System.nanoTime();
        ArtView.Rows q = ArtView.fit(c, many, 3.1f, 334);
        int size = 0;
        for (int i = 0; i < 60; i++) { android.os.Parcel p = android.os.Parcel.obtain(); ArtView.row(c, q, i, id).writeToParcel(p, 0); size += p.dataSize(); p.recycle(); }
        System.out.println("60 rows: " + size / 1024 + " KB at " + q.px + " px" + (q.tight ? " tight" : "") + ", " + (System.nanoTime() - t) / 1000000 + " ms");
        assertTrue("60 rows take " + size / 1024 + " KB", size < 760 << 10);
    }

    @Test
    public void healthButtonsSend() throws Exception {
        JSONObject w = WidgetData.w(c);
        JSONArray asks = w.getJSONObject("h").optJSONArray("asks"), q = new JSONArray(), r = new JSONArray();
        for (int i = 0; i < asks.length(); i++) ("r".equals(asks.getJSONObject(i).optString("k")) ? r : q).put(asks.getJSONObject(i));
        w.getJSONObject("h").put("asks", q);
        WidgetData.prefs(c).edit().putString("w", w.toString()).commit();
        int id = put(FoodWidget.class, 372, 523);
        tap(id, "Night creatine");
        assertEquals("supps", last().optString("op"));
        assertEquals("cr", last().optString("which"));
        tap(id, "Vitamins");
        assertEquals("vit", last().optString("which"));

        // Tracker version 143 and later: Centrum Men, vitamin D and the fiber gummies each have their own button
        w.getJSONObject("h").put("vit", 0).put("vd", 0).put("fb", 0).put("vdS", 12).put("fbS", 2).put("vdL", 1).put("fbL", 1);
        WidgetData.prefs(c).edit().putString("w", w.toString()).remove("outbox").commit();
        Widgets.update(c, FoodWidget.class);
        settle();
        for (String[] b : new String[][]{{"Centrum Men", "mv"}, {"Vitamin D", "vd"}, {"Fiber", "fb"}}) {
            tap(id, b[0]);
            assertEquals("supps", last().optString("op"));
            assertEquals(b[1], last().optString("which"));
            assertTrue(b[0], last().optBoolean("on"));
        }
        int n = Phone.outbox(c).length();

        // a question about a photo: pick the first answer, and it's gone from the widget
        String ask = q.getJSONObject(0).getString("id");
        tap(id, q.getJSONObject(0).getJSONArray("o").getJSONArray(0).getString(0));
        assertEquals(n + 1, Phone.outbox(c).length());
        assertEquals("ask", last().optString("op"));
        assertEquals(ask, last().optString("ask"));
        assertEquals(0, last().getInt("pick"));

        // a shared receipt: the second item is theirs, the third half; then paid by Mom
        w.getJSONObject("h").put("asks", r);
        WidgetData.prefs(c).edit().putString("w", w.toString()).commit();
        Widgets.update(c, FoodWidget.class);
        settle();
        JSONObject rc = r.getJSONObject(0);
        int lines = rc.getJSONArray("i").length();
        n = Phone.outbox(c).length();
        new ActionReceiver().onReceive(c, new Intent(c, ActionReceiver.class).putExtra("op", "askset").putExtra("ask", rc.getString("id")).putExtra("i", "1").putExtra("v", "0").putExtra("n", "" + lines));
        settle();
        assertEquals("choosing sends nothing", n, Phone.outbox(c).length());
        tapRow(id, "Half");
        tap(id, "Save, paid with Mom");
        assertEquals(n + 1, Phone.outbox(c).length());
        assertEquals(rc.getString("id"), last().optString("ask"));
        assertEquals("Mom", last().optString("pay"));
        assertEquals(lines, last().getJSONArray("shares").length());
        assertEquals(0.5, last().getJSONArray("shares").getDouble(0), 0);
        assertEquals(0, last().getJSONArray("shares").getDouble(1), 0);
        if (lines > 2) assertEquals(1, last().getJSONArray("shares").getDouble(2), 0);
        assertFalse("its choices are forgotten", WidgetData.prefs(c).getString("ask_ui", "").contains(rc.getString("id")));
    }

    @Test
    public void inboxSplitSends() throws Exception {
        int id = put(InboxWidget.class, 372, 523);
        tapRow(id, "Split this receipt");
        assertEquals("opening sends nothing", 0, Phone.outbox(c).length());
        tapRow(id, "Theirs");
        tapRow(id, "Save, paid with Checking");
        JSONObject e = last();
        assertEquals("sug", e.optString("op"));
        assertEquals("add", e.optString("do"));
        assertEquals("Self", e.optString("card"));
        assertEquals(0, e.getJSONArray("shares").getDouble(0), 0);
        assertTrue(e.getJSONArray("shares").length() >= 1);
        assertEquals("{}", WidgetData.prefs(c).getString("ib_split_" + id, ""));
        int n = Phone.outbox(c).length();
        tap(id, "Clear all");
        assertEquals("the first tap only asks", n, Phone.outbox(c).length());
    }

    @Test
    public void daysAndMonths() throws Exception {
        int s = put(ScheduleWidget.class, 372, 523), k = put(CalendarWidget.class, 372, 523);
        new ActionReceiver().onReceive(c, new Intent(c, ActionReceiver.class).putExtra("op", "calmon").putExtra("to", "-1").putExtra("wid", "" + k));
        new ActionReceiver().onReceive(c, new Intent(c, ActionReceiver.class).putExtra("op", "day").putExtra("to", "1").putExtra("wid", "" + s));
        settle();
        assertEquals(-1, WidgetData.prefs(c).getInt("cal_mon_" + k, 0));
        assertEquals(1, Widgets.dayOffset(c, s));
        assertEquals(0, Phone.outbox(c).length());
    }

    /** Very small, or with nothing to draw from, the older layouts still show. */
    @Test
    public void smallUsesTheOldLook() {
        int id = put(MoneyWidget.class, 200, 110);
        assertFalse(ArtView.show(c, m, "money", id));
        assertTrue(WidgetData.prefs(c).getString("art_err", "").isEmpty());
    }
}
