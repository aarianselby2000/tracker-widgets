package com.tracker.widgets;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;
import static org.robolectric.Shadows.shadowOf;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.os.Bundle;
import android.os.Looper;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.widget.EditText;
import android.widget.Switch;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Before;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.Robolectric;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.android.controller.ActivityController;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/** Add food with a photo (Shared meal, a note, how it was paid), a typed answer, and a saved forecast read later in the day. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = {35, 28}, qualifiers = "w411dp-h915dp-xxhdpi")
public class FormTest {
    private Context c;

    @Before
    public void link() {
        c = RuntimeEnvironment.getApplication();
        try { androidx.work.WorkManager.initialize(c, new androidx.work.Configuration.Builder().setExecutor(r -> {}).build()); } catch (IllegalStateException already) {}
        WidgetData.prefs(c).edit().clear().putString(WidgetData.KEY_URL, "http://127.0.0.1:9/script.google.com/macros/exec?k=test").commit();
    }

    private static void all(View v, List<View> out) {
        if (v.getVisibility() != View.VISIBLE) return;
        out.add(v);
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) all(((ViewGroup) v).getChildAt(i), out);
    }

    private static View root(EntryActivity a) { return ((ViewGroup) a.findViewById(android.R.id.content)).getChildAt(0); }

    private static View find(EntryActivity a, String text) {
        List<View> l = new ArrayList<>();
        all(root(a), l);
        for (View v : l) if (v instanceof TextView && text.contentEquals(((TextView) v).getText())) return v;
        return null;
    }

    private static <T> T one(EntryActivity a, Class<T> k) {
        List<View> l = new ArrayList<>();
        all(root(a), l);
        for (View v : l) if (k.isInstance(v)) return k.cast(v);
        throw new AssertionError("no " + k.getSimpleName());
    }

    private static Switch sw(EntryActivity a, String title) {
        List<View> l = new ArrayList<>();
        all(root(a), l);
        for (View v : l) if (v instanceof Switch && title.contentEquals(v.getContentDescription())) return (Switch) v;
        throw new AssertionError("no switch " + title);
    }

    private void shot(EntryActivity a, String name) throws Exception {
        String out = System.getProperty("art.out", "");
        if (out.isEmpty() || android.os.Build.VERSION.SDK_INT != 35) return;
        View v = root(a);
        v.measure(View.MeasureSpec.makeMeasureSpec(1080, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
        v.layout(0, 0, v.getMeasuredWidth(), v.getMeasuredHeight());
        Bitmap b = Bitmap.createBitmap(v.getWidth(), v.getHeight(), Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        cv.drawColor(0xFF1A2028);
        v.draw(cv);
        try (FileOutputStream os = new FileOutputStream(new File(out, name + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, os); }
    }

    private JSONObject last() { JSONArray a = Phone.outbox(c); return a.length() == 0 ? null : a.optJSONObject(a.length() - 1); }

    @Test
    public void sharedReceiptPhoto() throws Exception {
        Bitmap b = Bitmap.createBitmap(300, 200, Bitmap.Config.ARGB_8888);
        b.eraseColor(0xFF8A6A4A);
        ByteArrayOutputStream os = new ByteArrayOutputStream();
        b.compress(Bitmap.CompressFormat.JPEG, 80, os);
        Bundle had = new Bundle();   // the form comes back from the camera with its photo
        had.putString("photo", Base64.encodeToString(os.toByteArray(), Base64.NO_WRAP));
        ActivityController<EntryActivity> k = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", "food")).create(had).start().resume();
        EntryActivity a = k.get();
        assertTrue("says Send photo", find(a, "Send photo") != null && find(a, "Add") == null);
        shot(a, "form_photo");
        sw(a, "Shared meal").performClick();
        one(a, EditText.class).setText("ate half");
        find(a, "Mom").performClick();
        Bundle keep = new Bundle();
        k.saveInstanceState(keep);
        assertTrue("the switch is kept when the screen turns", keep.getBoolean("shared"));
        find(a, "Send photo").performClick();
        JSONObject e = last();
        assertEquals("photo", e.optString("op"));
        assertTrue(e.optBoolean("shared"));
        assertEquals("ate half", e.optString("note"));
        assertEquals("Mom", e.optString("pay"));
        assertTrue(a.isFinishing());
    }

    /** 5.16: a photo of what was left goes to the last meal, so there's nothing to pay or share. */
    @Test
    public void leftoversPhoto() throws Exception {
        Bundle had = new Bundle();
        had.putString("photo", "AAAA");
        EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", "food")).create(had).start().resume().get();
        assertTrue(find(a, "Mom") != null);
        sw(a, "Leftovers").performClick();
        shot(a, "form_left");
        assertEquals("nothing to pay", null, find(a, "Mom"));
        assertEquals("nothing to share", null, find(a, "Shared meal"));
        find(a, "Send photo").performClick();
        JSONObject e = last();
        assertTrue(e.optBoolean("left"));
        assertEquals("skip", e.optString("pay"));
        assertEquals(false, e.optBoolean("shared"));
    }

    @Test
    public void typedFoodStillWorks() throws Exception {
        EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", "food")).create().start().resume().get();
        shot(a, "form_food");
        assertEquals("no photo, no Shared meal", null, find(a, "Shared meal"));
        one(a, EditText.class).setText("2 eggs");
        find(a, "Add").performClick();
        assertEquals("food", last().optString("op"));
        assertEquals("2 eggs", last().optString("text"));
        assertFalse(last().has("shared"));
    }

    @Test
    public void typedAnswer() throws Exception {
        EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", "ask").putExtra("ask", "q1").putExtra("q", "Is the wrap chicken or tofu?")).create().start().resume().get();
        shot(a, "form_ask");
        one(a, EditText.class).setText("falafel");
        find(a, "Save answer").performClick();
        assertEquals("ask", last().optString("op"));
        assertEquals("q1", last().optString("ask"));
        assertEquals("falafel", last().optString("text"));
    }

    @Test
    public void moneyEntry() throws Exception {
        EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", "money").putExtra("dir", "out")).create().start().resume().get();
        shot(a, "form_money");
        List<EditText> f = every(a, EditText.class);
        f.get(0).setText("12.5");
        f.get(1).setText("Birthday card");
        find(a, "Gifts").performClick();
        find(a, "Mom").performClick();
        assertTrue("the fields show the category picked", find(a, "Gifts").isSelected() && !find(a, "Food").isSelected());
        shot(a, "form_money2");
        find(a, "Add entry").performClick();
        JSONObject e = last();
        assertEquals("money out Gifts Birthday card Mom", e.optString("op") + " " + e.optString("dir") + " " + e.optString("type") + " " + e.optString("source") + " " + e.optString("card"));
        assertEquals(12.5, e.optDouble("amount"), 0);
        assertTrue(a.isFinishing());
    }

    @Test
    public void moneyGotAndMoved() throws Exception {
        EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", "money").putExtra("dir", "in")).create().start().resume().get();
        assertTrue("opened from + Got", find(a, "＋ Received").isSelected() && find(a, "Paycheck") != null && find(a, "Food") == null);
        shot(a, "form_money_in");
        find(a, "⇄ Moved").performClick();
        assertTrue("moving money has no card", find(a, "To savings") != null && find(a, "Mom") == null);
        shot(a, "form_money_move");
        every(a, EditText.class).get(0).setText("0");
        find(a, "Add entry").performClick();
        assertEquals("$0 isn't added", null, last());
    }

    @Test
    public void otherForms() throws Exception {
        for (String m : new String[]{"quick", "studystart", "study"}) {
            EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", m)).create().start().resume().get();
            shot(a, "form_" + m);
            assertTrue(m, every(a, EditText.class).size() > 0);
        }
    }

    /** The forms use the same colors as the widget they open from (the widgets' are in art.js). */
    @Test
    public void formsMatchTheWidgets() throws Exception {
        String js = asset("art.js");
        String[][] want = {{"food", "health"}, {"ask", "health"}, {"money", "money"}, {"quick", "inbox"}, {"study", "schedule"}, {"studystart", "schedule"}};
        for (String[] w : want) {
            java.util.regex.Matcher m = java.util.regex.Pattern.compile(w[1] + ": \\[\"(#[0-9a-f]{6})\"").matcher(js);
            assertTrue(w[1] + " is in art.js", m.find());
            assertEquals(w[0], Integer.toHexString(android.graphics.Color.parseColor(m.group(1))), Integer.toHexString(Look.of(w[0]).accent));
        }
    }

    /** Every category and way to pay has its drawing, and each one really draws something. */
    @Test
    public void drawings() throws Exception {
        List<String> names = new ArrayList<>(java.util.Arrays.asList("food", "ask", "out", "in", "move", "quick", "study"));
        for (List<String> l : java.util.Arrays.asList(EntryActivity.CATS, EntryActivity.INCOME, EntryActivity.MOVES)) for (String x : l) names.add("MI_" + x);
        for (String x : EntryActivity.CARD_VALUES) names.add("card_" + x);
        for (String n : names) {
            Bitmap b = Look.pic(c, n, 60);
            assertTrue("a drawing for " + n, b != null && b.getHeight() == 60 && b.getWidth() >= 40);
            int[] px = new int[b.getWidth() * b.getHeight()];
            b.getPixels(px, 0, b.getWidth(), 0, 0, b.getWidth(), b.getHeight());
            int on = 0;
            for (int p : px) if ((p >>> 24) > 128) on++;
            assertTrue(n + " draws " + on + " of " + px.length, on > px.length / 12);
        }
        assertEquals("a category of your own gets no drawing of its own", null, Look.pic(c, "MI_Subscriptions", 60));
    }

    /** A narrow phone with big text: the title's row still has its close button, and nothing is wider than the form. */
    @Test
    @Config(qualifiers = "w320dp-h640dp-xxhdpi", fontScale = 1.5f)
    public void narrowWithBigText() throws Exception {
        for (String m : new String[]{"food", "money", "study"}) {
            EntryActivity a = Robolectric.buildActivity(EntryActivity.class, new Intent().putExtra("mode", m)).create().start().resume().get();
            View v = root(a);
            int w = 883;   // 92% of the screen
            v.measure(View.MeasureSpec.makeMeasureSpec(w, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(0, View.MeasureSpec.UNSPECIFIED));
            v.layout(0, 0, w, v.getMeasuredHeight());
            View x = find(a, "✕");
            int[] at = {0, 0};
            for (View q = x; q != v; q = (View) q.getParent()) { at[0] += q.getLeft(); at[1] += q.getTop(); }
            assertEquals(m + ": close is whole", 102, x.getWidth());
            assertTrue(m + ": close is on the form, not at " + at[0], at[0] + x.getWidth() <= w - 50);
            for (String whole : m.equals("food") ? new String[]{"ADD FOOD"} : m.equals("money") ? new String[]{"ADD ENTRY", "− Spent", "＋ Received", "⇄ Moved", "AMOUNT"} : new String[]{"DONE STUDYING"}) {
                TextView t = (TextView) find(a, whole);
                assertTrue(m + ": all of " + whole + " shows", t.getLineCount() == 1 && t.getLayout().getLineEnd(0) == whole.length() && t.getLayout().getLineWidth(0) <= t.getWidth() - t.getPaddingLeft() - t.getPaddingRight() + 1);
            }
            for (TextView t : every(a, TextView.class)) if (t.getText().toString().matches("(Today, |Started |Stopped ).*")) assertEquals(m + ": " + t.getText() + " is on one line", 1, t.getLineCount());
            String out = System.getProperty("art.out", "");
            if (out.isEmpty() || android.os.Build.VERSION.SDK_INT != 35) continue;
            Bitmap b = Bitmap.createBitmap(w, v.getHeight(), Bitmap.Config.ARGB_8888);
            v.draw(new Canvas(b));
            try (FileOutputStream os = new FileOutputStream(new File(out, "form_big_" + m + ".png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, os); }
        }
    }

    /** The app icon: a ring in the four sections' colors (Health on top, then Money, School, Schedule) with a flame in it. */
    @Test
    public void icon() throws Exception {
        android.graphics.drawable.AdaptiveIconDrawable d = (android.graphics.drawable.AdaptiveIconDrawable) c.getDrawable(R.mipmap.ic_launcher);
        Bitmap b = Bitmap.createBitmap(432, 432, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        d.setBounds(0, 0, 432, 432);
        d.draw(cv);
        int r = 165;
        int[][] at = {{216, 216 - r, 28}, {216 + r, 216, 45}, {216, 216 + r, 215}, {216 - r, 216, 257}, {216, 190, 15}};
        for (int[] q : at) {
            float[] hsv = new float[3];
            android.graphics.Color.colorToHSV(b.getPixel(q[0], q[1]), hsv);
            assertTrue("hue " + hsv[0] + " where " + q[2] + " should be", Math.abs(hsv[0] - q[2]) < 14 && hsv[1] > .25f && hsv[2] > .9f);
        }
        String out = System.getProperty("art.out", "");
        if (!out.isEmpty() && android.os.Build.VERSION.SDK_INT == 35) try (FileOutputStream os = new FileOutputStream(new File(out, "form_icon.png"))) { b.compress(Bitmap.CompressFormat.PNG, 100, os); }
    }

    private String asset(String name) throws Exception {
        try (java.io.InputStream in = c.getAssets().open(name)) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toString("UTF-8");
        }
    }

    private static <T> List<T> every(EntryActivity a, Class<T> k) {
        List<View> l = new ArrayList<>();
        all(root(a), l);
        List<T> out = new ArrayList<>();
        for (View v : l) if (k.isInstance(v)) out.add(k.cast(v));
        return out;
    }

    @Test
    public void forecastStartsNow() throws Exception {
        JSONObject o = new JSONObject("{\"hourly\":{\"time\":[\"2026-12-16T13:00\",\"2026-12-16T14:00\",\"2026-12-16T15:00\"],\"temperature_2m\":[1,2,3]},"
                + "\"daily\":{\"time\":[\"2026-12-15\",\"2026-12-16\",\"2026-12-17\"],\"temperature_2m_max\":[10,11,12]}}");
        ArtData.fromNow(o, LocalDateTime.of(2026, 12, 16, 14, 40));
        assertEquals("[2,3]", o.getJSONObject("hourly").getJSONArray("temperature_2m").toString());
        assertEquals("[11,12]", o.getJSONObject("daily").getJSONArray("temperature_2m_max").toString());
        ArtData.fromNow(o, LocalDateTime.of(2026, 12, 20, 9, 0));
        assertEquals("a very old forecast is left as it is", 2, o.getJSONObject("hourly").getJSONArray("time").length());
        shadowOf(Looper.getMainLooper()).idle();
    }
}
