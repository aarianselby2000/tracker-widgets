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
        one(a, Switch.class).performClick();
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
