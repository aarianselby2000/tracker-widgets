package com.tracker.widgets;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.Icon;
import android.net.Uri;
import android.os.Build;
import android.util.Log;
import android.util.LruCache;
import android.view.View;
import android.widget.RemoteViews;
import android.widget.RemoteViewsService;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Puts a drawn widget (Art) on the home screen: one picture, a see-through spot over each button, and a list that scrolls
 * (its rows are pictures too). When anything goes wrong it says so (false) and Widgets draws that widget the old way.
 */
final class ArtView {
    private ArtView() {}

    /** Sharper than 3 pixels a unit can't be seen and only costs memory (a widget may hold 1.5 screens of pixels). */
    private static final float SHARP = 3f;
    static final int[] BOX = {R.id.rb0, R.id.rb1, R.id.rb2, R.id.rb3, R.id.rb4, R.id.rb5, R.id.rb6, R.id.rb7},
            TAP = {R.id.rt0, R.id.rt1, R.id.rt2, R.id.rt3, R.id.rt4, R.id.rt5, R.id.rt6, R.id.rt7};

    /** What each widget shows now, so the same picture isn't sent twice, and the rows its list is showing. */
    private static final Map<Integer, String> PIC = new HashMap<>(), LIST = new HashMap<>();
    private static final Map<Integer, Rows> ROWS = new ConcurrentHashMap<>();
    /** Row pictures already drawn, by their drawing and size: after a tap only the rows that changed are drawn again. */
    private static final LruCache<String, byte[]> DRAWN = new LruCache<String, byte[]>(6 << 20) {
        @Override protected int sizeOf(String k, byte[] v) { return v.length + k.length() * 2; }
    };

    /** A list's rows: k = real pixels per unit, px = pixels per unit their pictures have, w = its width in units, tight = packed smaller. */
    static final class Rows {
        final JSONArray a;
        final float k, px;
        final double w;
        final boolean tight;
        Rows(JSONArray a, float k, float px, double w, boolean tight) { this.a = a; this.k = k; this.px = px; this.w = w; this.tight = tight; }
    }

    /** New Android versions show only the rows that fit in 800 KB together, taps included, so their pictures get this much. */
    static final int ROOM = 700 << 10, TAPS = 4 << 10;   // the taps and texts of a row take up to 4 KB of it

    /** Draws a list's rows (they must be there when the widget is updated). A long list is packed tighter, then drawn less sharp. */
    static Rows fit(Context c, JSONArray a, float k, double w) throws Exception {
        boolean tight = false;
        for (float px = Math.min(k, SHARP); ; ) {
            Rows q = new Rows(a, k, px, w, tight);
            long sum = 0, room = Math.max(150 << 10, ROOM - (long) TAPS * a.length());
            for (int i = 0; i < a.length(); i++) sum += picture(c, q, i).length;
            if (sum <= room || px <= 1.2f) return q;
            if (tight) px = Math.max(1.2f, px * 0.95f * (float) Math.sqrt((double) room / sum));
            tight = true;
        }
    }

    // forget, remove and show run on the drawing thread (Widgets.DRAW), never on the main one: Android may call back into it.

    /** Forgets what the widgets show, so the next update sends everything again (after a restart, or when one is added). */
    static synchronized void forget() { PIC.clear(); LIST.clear(); }

    static synchronized void remove(Context c, int wid) {
        PIC.remove(wid); LIST.remove(wid); ROWS.remove(wid);
        file(c, wid).delete();
    }

    /** Draws one placed widget. False when it can't, or when it's better drawn the old way (very small, or the old sheet data). */
    static synchronized boolean show(Context c, AppWidgetManager m, String kind, int wid) {
        String step = "size";
        try {
            int[] s = Widgets.sizeDp(c, wid);
            boolean tracker = !kind.equals("weather") && !kind.equals("screen") && !kind.equals("calendar");
            if (s[0] < 230 || s[1] < 150 || tracker && WidgetData.w(c).length() == 0 && !WidgetData.load(c).isEmpty()) { PIC.remove(wid); LIST.remove(wid); return false; }
            float den = c.getResources().getDisplayMetrics().density, k = s[0] * den / Art.VW;
            double h = Math.max(180, s[1] * (double) Art.VW / s[0]), ky = s[1] * den / h;
            step = "data";
            JSONObject data = ArtData.of(c, kind, wid, h, corner(c, k));
            step = "layout";
            JSONObject r = Art.layout(c, kind, data);
            step = "list";
            JSONObject l = r.optJSONObject("list");
            boolean rowsNew = false;
            if (l != null) {
                String sig = k + "|" + l;
                rowsNew = !sig.equals(LIST.get(wid));
                if (rowsNew || ROWS.get(wid) == null) {
                    Rows q = fit(c, l.getJSONArray("rows"), k, l.getDouble("w"));
                    ROWS.put(wid, q);
                    save(c, wid, q);
                }
                LIST.put(wid, sig);
            }
            String pic = s[0] + "x" + s[1] + "|" + r.getString("svg") + r.getJSONArray("hits") + (l == null ? "" : l.opt("x") + "," + l.opt("y") + "," + l.opt("w") + "," + l.opt("h"));
            if (pic.equals(PIC.get(wid)) && !rowsNew) return true;
            step = "picture";
            for (float px = Math.min(k, SHARP); ; px *= 0.7f) {
                Bitmap b = Art.bitmap(r.getString("svg"), Math.round(Art.VW * px), (int) Math.round(h * px));
                try { m.updateAppWidget(wid, views(c, kind, wid, r, b, k, (float) ky, s, den)); break; }
                catch (IllegalArgumentException e) { if (px < 1) throw e; }   // too many pixels for this phone: try a smaller picture
            }
            PIC.put(wid, pic);
            if (rowsNew) m.notifyAppWidgetViewDataChanged(wid, R.id.art_list);
            if (WidgetData.prefs(c).contains("art_err")) WidgetData.prefs(c).edit().remove("art_err").apply();
            return true;
        } catch (Throwable t) {
            PIC.remove(wid); LIST.remove(wid);
            Log.w("TrackerWidgets", "drawing " + kind + " (" + step + ")", t);
            WidgetData.prefs(c).edit().putString("art_err", kind + ", " + step + ": " + t).apply();
            return false;
        }
    }

    /** The corners the launcher cuts widgets to, in units, so the border follows them. */
    private static double corner(Context c, float k) {
        float r = 0;
        if (Build.VERSION.SDK_INT >= 31) try { r = c.getResources().getDimension(android.R.dimen.system_app_widget_background_radius) / k; } catch (Exception ignored) {}
        return r < 8 ? 24 : Math.min(36, Math.round(r));
    }

    static RemoteViews views(Context c, String kind, int wid, JSONObject r, Bitmap b, float kx, float ky, int[] dp, float den) throws JSONException {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_art);
        v.setImageViewBitmap(R.id.art_pic, b);
        v.setContentDescription(R.id.art_pic, NAMES.get(kind));
        Pages.click(c, v, R.id.root, "op", "none");   // a tap that isn't on a button does nothing (the launcher might open an app)
        int w = Math.round(dp[0] * den), h = Math.round(dp[1] * den);
        JSONObject l = r.optJSONObject("list");
        v.setViewVisibility(R.id.art_list_box, l == null ? View.GONE : View.VISIBLE);
        if (l != null) {
            pad(v, R.id.art_list_box, l.getDouble("x"), l.getDouble("y"), l.getDouble("w"), l.getDouble("h"), kx, ky, w, h);
            Widgets.list(c, v, wid, R.id.art_list, R.id.art_empty, "art");
        }
        v.removeAllViews(R.id.art_taps);
        JSONArray hits = r.getJSONArray("hits");
        for (int i = 0; i < hits.length(); i++) {
            JSONArray t = hits.getJSONArray(i);
            PendingIntent pi = tap(c, t.getJSONObject(4), wid);
            if (pi == null) continue;
            RemoteViews q = new RemoteViews(c.getPackageName(), R.layout.art_tap);
            pad(q, R.id.tap_box, t.getDouble(0), t.getDouble(1), t.getDouble(2), t.getDouble(3), kx, ky, w, h);
            q.setContentDescription(R.id.tap, t.optString(5));
            q.setOnClickPendingIntent(R.id.tap, pi);
            v.addView(R.id.art_taps, q);
        }
        return v;
    }

    private static final Map<String, String> NAMES = new HashMap<>();
    static {
        String[] n = {"health", "Health", "money", "Money", "school", "School", "schedule", "Schedule", "sleep", "Sleep and study", "inbox", "Inbox", "calendar", "Calendar", "weather", "Weather", "screen", "Screen time"};
        for (int i = 0; i < n.length; i += 2) NAMES.put(n[i], n[i + 1]);
    }

    /** Places a box inside its full-size frame by padding (sizes in units, the frame w × h in pixels). */
    private static void pad(RemoteViews v, int id, double x, double y, double bw, double bh, float kx, float ky, int w, int h) {
        int l = (int) Math.round(x * kx), t = (int) Math.round(y * ky);
        v.setViewPadding(id, Math.max(0, l), Math.max(0, t), Math.max(0, w - (int) Math.round((x + bw) * kx)), Math.max(0, h - (int) Math.round((y + bh) * ky)));
    }

    /** What a tap on the picture does: {open: form, …} opens a form, {op: …} goes to ActionReceiver. */
    private static PendingIntent tap(Context c, JSONObject act, int wid) {
        String open = act.optString("open");
        if (!open.isEmpty()) {
            StringBuilder key = new StringBuilder("tracker://entry/art");
            Intent i = new Intent(c, EntryActivity.class).putExtra("mode", open).putExtra("camera", act.optInt("camera") == 1);
            for (Iterator<String> it = act.keys(); it.hasNext(); ) {
                String k = it.next();
                key.append('/').append(k).append('=').append(Uri.encode(act.optString(k)));
                if (!k.equals("open") && !k.equals("camera")) i.putExtra(k, act.optString(k));
            }
            i.setData(Uri.parse(key.toString())).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            return PendingIntent.getActivity(c, key.toString().hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        }
        if (act.optString("op").isEmpty()) return null;
        Intent i = extras(new Intent(c, ActionReceiver.class), act, wid);
        String key = ActionReceiver.ACT + "|art|" + wid + "|" + act;
        return PendingIntent.getBroadcast(c, key.hashCode(), i.setAction(key), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** An act's values as text extras, the way ActionReceiver reads them, with the widget they came from. */
    static Intent extras(Intent i, JSONObject act, int wid) {
        for (Iterator<String> it = act.keys(); it.hasNext(); ) { String k = it.next(); i.putExtra(k, act.optString(k)); }
        return i.putExtra("wid", String.valueOf(wid));
    }

    // ---------- the list's rows ----------

    private static File file(Context c, int wid) { return new File(c.getFilesDir(), "art_rows_" + wid + ".json"); }

    /** Kept on the phone for when Android starts the app again only to fill the list. */
    private static void save(Context c, int wid, Rows q) {
        try { Files.write(file(c, wid).toPath(), new JSONObject().put("k", q.k).put("px", q.px).put("w", q.w).put("tight", q.tight).put("rows", q.a).toString().getBytes(StandardCharsets.UTF_8)); } catch (Exception ignored) {}
    }

    static Rows rows(Context c, int wid) {
        Rows q = ROWS.get(wid);
        if (q != null) return q;
        try {
            JSONObject o = new JSONObject(new String(Files.readAllBytes(file(c, wid).toPath()), StandardCharsets.UTF_8));
            q = new Rows(o.getJSONArray("rows"), (float) o.getDouble("k"), (float) o.getDouble("px"), o.getDouble("w"), o.optBoolean("tight"));
            ROWS.put(wid, q);
            return q;
        } catch (Exception e) { return new Rows(new JSONArray(), 1, 1, 1, false); }
    }

    /** A row's picture, packed: this way rows don't count toward the widget's pixel limit. */
    @SuppressWarnings("deprecation")
    private static byte[] picture(Context c, Rows q, int i) throws Exception {
        JSONObject o = q.a.getJSONObject(i);
        float px = q.px;
        JSONArray ic = o.optJSONArray("ic");
        String key = px + (q.tight ? "t|" : "|") + q.w + "|" + (ic == null ? "" : ic) + o.getString("svg");
        byte[] b = DRAWN.get(key);
        if (b != null) return b;
        Bitmap bm = Art.bitmap(o.getString("svg"), (int) Math.round(q.w * px), (int) Math.round(o.getDouble("h") * px));
        if (ic != null) try {   // an app's own icon, which only the phone has
            String pkg = ic.optString(0);
            Drawable d = c.getPackageManager().getApplicationIcon(pkg.isEmpty() ? "android" : pkg);
            int x = Math.round((float) ic.optDouble(1) * px), y = Math.round((float) ic.optDouble(2) * px), s = Math.round((float) ic.optDouble(3) * px);
            d.setBounds(x, y, x + s, y + s);
            d.draw(new Canvas(bm));
        } catch (Exception ignored) {}
        ByteArrayOutputStream out = new ByteArrayOutputStream(16384);
        bm.compress(!q.tight ? Bitmap.CompressFormat.PNG : Build.VERSION.SDK_INT < 30 ? Bitmap.CompressFormat.WEBP : Bitmap.CompressFormat.WEBP_LOSSY, q.tight ? 90 : 100, out);
        bm.recycle();
        DRAWN.put(key, b = out.toByteArray());
        return b;
    }

    static RemoteViews row(Context c, Rows q, int i, int wid) throws Exception {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.art_row);
        byte[] b = picture(c, q, i);
        v.setImageViewIcon(R.id.row_pic, Icon.createWithData(b, 0, b.length));
        JSONObject o = q.a.getJSONObject(i);
        JSONArray hits = o.optJSONArray("hits");
        int w = (int) Math.round(q.w * q.k), h = (int) Math.round(o.getDouble("h") * q.k);
        for (int n = 0; n < TAP.length; n++) {
            JSONArray t = hits == null ? null : hits.optJSONArray(n);
            v.setViewVisibility(BOX[n], t == null ? View.GONE : View.VISIBLE);
            if (t == null) continue;
            pad(v, BOX[n], t.getDouble(0), t.getDouble(1), t.getDouble(2), t.getDouble(3), q.k, q.k, w, h);
            v.setContentDescription(TAP[n], t.optString(5));
            v.setOnClickFillInIntent(TAP[n], extras(new Intent(), t.getJSONObject(4), wid));
        }
        return v;
    }

    /** Feeds a drawn widget's list (ListService kind "art"). */
    static final class Factory implements RemoteViewsService.RemoteViewsFactory {
        private final Context c;
        private final int wid;
        private Rows q = new Rows(new JSONArray(), 1, 1, 1, false);

        Factory(Context c, int wid) { this.c = c; this.wid = wid; }

        @Override public void onCreate() {}
        @Override public void onDataSetChanged() { q = rows(c, wid); }
        @Override public void onDestroy() {}
        @Override public int getCount() { return q.a.length(); }
        @Override public RemoteViews getViewAt(int i) {
            try { return row(c, q, i, wid); } catch (Throwable t) { return new RemoteViews(c.getPackageName(), R.layout.art_row); }
        }
        @Override public RemoteViews getLoadingView() { return new RemoteViews(c.getPackageName(), R.layout.art_loading); }
        @Override public int getViewTypeCount() { return 1; }
        @Override public long getItemId(int i) { return i; }
        @Override public boolean hasStableIds() { return false; }
    }
}
