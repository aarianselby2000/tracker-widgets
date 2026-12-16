package com.tracker.widgets;

import android.Manifest;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.BatteryManager;
import android.provider.CalendarContract;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * What a widget's layout (art.js) is given to draw: the Tracker's widget data, the entries still waiting on the phone, what's
 * been opened or chosen on the widget, and for Calendar, Weather and Screen time the phone's own data.
 */
final class ArtData {
    private ArtData() {}

    /** {w, ph, now:{iso,min,ts}, H, r, upd, ui, x}: h is the height in the layouts' units (they are 360 wide), r the corners. */
    static JSONObject of(Context c, String kind, int wid, double h, double r) throws JSONException {
        LocalTime t = LocalTime.now();
        JSONObject d = new JSONObject().put("w", WidgetData.w(c)).put("H", h).put("r", r).put("upd", updated(c))
                .put("now", new JSONObject().put("iso", LocalDate.now().toString()).put("min", t.getHour() * 60 + t.getMinute()).put("ts", System.currentTimeMillis()));
        JSONArray ph = new JSONArray();
        for (JSONObject e : Phone.pending(c)) ph.put(plain(e));
        d.put("ph", ph);
        SharedPreferences p = WidgetData.prefs(c);
        JSONObject ui = new JSONObject(), x = new JSONObject();
        switch (kind) {
            case "health": ui.put("ask", json(p, "ask_ui")); break;
            case "schedule": ui.put("day", Widgets.dayOffset(c, wid)); break;
            case "inbox": inbox(c, p, wid, ui); break;
            case "calendar": x.put("cal", calendar(c, p, wid, ui)); break;
            case "weather": x.put("wx", weather(p)); break;
            case "screen": x.put("sc", screen(c, p, wid)); break;
            default:
        }
        return d.put("ui", ui).put("x", x);
    }

    static JSONObject json(SharedPreferences p, String key) {
        try { return new JSONObject(p.getString(key, "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    /** An entry without its photo (the layouts only need to know it's there). */
    private static JSONObject plain(JSONObject e) throws JSONException {
        JSONObject o = new JSONObject();
        for (Iterator<String> it = e.keys(); it.hasNext(); ) { String k = it.next(); if (!k.equals("img")) o.put(k, e.opt(k)); }
        return o;
    }

    /** The header's short line: what's not sent or waiting, else how old the Tracker's numbers are. */
    static String updated(Context c) {
        if (Widgets.syncing(c)) return "Syncing…";
        int un = Phone.unsent(c), wait = 0;
        if (un > 0) return un + " not sent yet";
        for (JSONObject e : Phone.pending(c)) { String op = e.optString("op"); if (!op.equals("text") && !op.equals("activity") && !op.equals("check")) wait++; }
        if (wait > 0) return wait + " waiting";
        String u = WidgetData.load(c).get("updated");
        if (u == null || u.isEmpty()) return WidgetData.fetchedAt(c) == 0 ? "Open the app to set up" : "No data yet";
        try { return ago(Duration.between(Instant.parse(u), Instant.now()).toMinutes()); } catch (Exception e) { return ""; }
    }

    private static String ago(long m) {
        return m < 2 ? "just now" : m < 60 ? m + " min ago" : m < 36 * 60 ? (m / 60) + " h ago" : (m / 1440) + " days ago";
    }

    // ---------- Inbox ----------

    private static void inbox(Context c, SharedPreferences p, int wid, JSONObject ui) throws JSONException {
        JSONObject gone = new JSONObject();
        for (String k : Phone.pendingSugs(c)) gone.put(k, 1);
        boolean armed = System.currentTimeMillis() - p.getLong("ib_arm_at_" + wid, 0) < ActionReceiver.ARM_MS;
        ui.put("gone", gone).put("arm", armed ? p.getString("ib_arm_" + wid, "") : "")
                .put("open", new JSONArray(p.getStringSet("ib_open_" + wid, new java.util.HashSet<>()))).put("split", json(p, "ib_split_" + wid));
    }

    // ---------- Calendar ----------

    private static JSONObject calendar(Context c, SharedPreferences p, int wid, JSONObject ui) throws JSONException {
        if (System.currentTimeMillis() - p.getLong("cal_touch_" + wid, 0) > Extras.CAL_IDLE) p.edit().remove("cal_day_" + wid).remove("cal_mon_" + wid).apply();   // a minute with no taps: back to now
        int mon = Math.max(-12, Math.min(12, p.getInt("cal_mon_" + wid, 0)));
        LocalDate today = LocalDate.now(), first = today.withDayOfMonth(1).plusMonths(mon), from = first.minusDays(first.getDayOfWeek().getValue() % 7), to = from.plusWeeks(6);
        String sel = p.getString("cal_day_" + wid, "");
        try { LocalDate s = LocalDate.parse(sel); if (s.isBefore(from) || !s.isBefore(to)) sel = ""; } catch (Exception e) { sel = ""; }
        ui.put("mon", mon).put("sel", sel);
        if (mon == 0 && today.plusDays(16).isAfter(to)) to = today.plusDays(16);
        boolean ok = Extras.granted(c, Manifest.permission.READ_CALENDAR);
        return new JSONObject().put("ok", ok).put("ev", ok ? events(c, from, to) : new JSONArray());
    }

    /** The phone's calendar events between two days: {t, d0 first day, d1 the day after the last, s, e minutes, all, c color, p place, end ms}. */
    private static JSONArray events(Context c, LocalDate from, LocalDate to) {
        JSONArray out = new JSONArray();
        ZoneId z = ZoneId.systemDefault(), utc = ZoneId.of("UTC");
        Uri.Builder u = CalendarContract.Instances.CONTENT_URI.buildUpon();
        ContentUris.appendId(u, from.atStartOfDay(z).toInstant().toEpochMilli());
        ContentUris.appendId(u, to.atStartOfDay(z).toInstant().toEpochMilli());
        String[] want = {CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.END, CalendarContract.Instances.ALL_DAY,
                CalendarContract.Instances.DISPLAY_COLOR, CalendarContract.Instances.EVENT_LOCATION};
        try (Cursor q = c.getContentResolver().query(u.build(), want, CalendarContract.Instances.VISIBLE + "=1", null, CalendarContract.Instances.BEGIN + " ASC")) {
            while (q != null && q.moveToNext() && out.length() < 400) {
                long b = q.getLong(1), e = Math.max(q.getLong(2), b);
                boolean all = q.getInt(3) == 1;
                LocalDateTime s = Instant.ofEpochMilli(b).atZone(all ? utc : z).toLocalDateTime(), f = Instant.ofEpochMilli(e).atZone(all ? utc : z).toLocalDateTime();
                LocalDate d0 = s.toLocalDate(), d1 = all ? f.toLocalDate() : Instant.ofEpochMilli(Math.max(b, e - 1)).atZone(z).toLocalDate().plusDays(1);
                if (!d1.isAfter(d0)) d1 = d0.plusDays(1);
                String place = q.getString(5);
                out.put(new JSONObject().put("t", q.getString(0) == null || q.getString(0).isEmpty() ? "(no title)" : q.getString(0)).put("d0", d0.toString()).put("d1", d1.toString())
                        .put("s", s.getHour() * 60 + s.getMinute()).put("e", f.getHour() * 60 + f.getMinute()).put("all", all)
                        .put("c", String.format(Locale.US, "#%06x", q.getInt(4) & 0xFFFFFF)).put("p", place == null ? "" : place.trim().replace('\n', ' '))
                        .put("end", all ? JSONObject.NULL : (Object) e));
            }
        } catch (Exception ignored) {}
        return out;
    }

    // ---------- Weather ----------

    private static JSONObject weather(SharedPreferences p) throws JSONException {
        JSONObject x = new JSONObject();
        String raw = p.getString("wx", "");
        long at = p.getLong("wx_at", 0);
        if (raw.isEmpty()) return x;
        try { x.put("o", fromNow(new JSONObject(raw), LocalDateTime.now())); } catch (JSONException e) { return x; }
        return x.put("place", p.getString("wx_place", "Newark, DE")).put("ago", at == 0 ? "" : ago((System.currentTimeMillis() - at) / 60000));
    }

    /** Drops the hours and days of a saved forecast that are over, so "Now" is this hour and the first day is today. */
    static JSONObject fromNow(JSONObject o, LocalDateTime now) throws JSONException {
        trim(o.optJSONObject("hourly"), now.withMinute(0).withSecond(0).withNano(0).toString().substring(0, 16));
        trim(o.optJSONObject("daily"), now.toLocalDate().toString());
        return o;
    }

    private static void trim(JSONObject part, String from) throws JSONException {
        JSONArray t = part == null ? null : part.optJSONArray("time");
        int n = 0;
        while (t != null && n < t.length() && t.optString(n).compareTo(from) < 0) n++;
        if (n == 0 || t == null || n >= t.length()) return;   // nothing over, or all of it (then it's shown as it is)
        List<String> keys = new ArrayList<>();
        for (Iterator<String> it = part.keys(); it.hasNext(); ) keys.add(it.next());
        for (String k : keys) {
            JSONArray a = part.optJSONArray(k), b = new JSONArray();
            for (int i = n; a != null && i < a.length(); i++) b.put(a.opt(i));
            if (a != null) part.put(k, b);
        }
    }

    // ---------- Screen time and Battery ----------

    private static JSONObject screen(Context c, SharedPreferences p, int wid) throws JSONException {
        boolean batt = "batt".equals(p.getString("sc_mode_" + wid, ""));
        JSONObject o = new JSONObject().put("mode", batt ? "batt" : "").put("lim", Extras.screenLimit(c));
        try { Battery.sample(c); } catch (Throwable ignored) {}
        if (batt) return o.put("batt", battery(c, p));
        if (!Extras.usageAllowed(c)) return o.put("ok", false);
        ZoneId z = ZoneId.systemDefault();
        LocalDate today = LocalDate.now();
        long now = System.currentTimeMillis(), midnight = today.atStartOfDay(z).toInstant().toEpochMilli(), total = 0, y = 0;
        Map<String, Long> use = Extras.usage(c, midnight, now);
        for (long v : use.values()) total += v;
        for (long v : Extras.usage(c, midnight - 86400000L, now - 86400000L).values()) y += v;
        // The last 7 days (past days are worked out once and kept).
        JSONObject kept = json(p, "sc_days"), keep = new JSONObject();
        JSONArray days = new JSONArray();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            long ms = i == 0 ? total : kept.optLong(d.toString(), -1);
            if (ms < 0) {
                ms = 0;
                try { for (long v : Extras.usage(c, d.atStartOfDay(z).toInstant().toEpochMilli(), d.plusDays(1).atStartOfDay(z).toInstant().toEpochMilli()).values()) ms += v; } catch (Exception ignored) {}
            }
            if (i > 0) keep.put(d.toString(), ms);
            days.put(new JSONArray().put(d.toString()).put(ms / 60000));
        }
        p.edit().putString("sc_days", keep.toString()).apply();
        List<Map.Entry<String, Long>> apps = new ArrayList<>(use.entrySet());
        apps.removeIf(a -> a.getValue() < 60000);
        apps.sort((a, b) -> Long.compare(b.getValue(), a.getValue()));
        JSONArray rows = new JSONArray();
        PackageManager pm = c.getPackageManager();
        for (int i = 0; i < Math.min(40, apps.size()); i++) {
            String pkg = apps.get(i).getKey(), name = pkg;
            try { name = String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(pkg, 0))); } catch (Exception ignored) {}
            rows.put(new JSONArray().put(pkg).put(name).put(apps.get(i).getValue()));
        }
        return o.put("ok", true).put("total", total).put("y", y).put("days", days).put("apps", rows);
    }

    private static JSONObject battery(Context c, SharedPreferences p) throws JSONException {
        JSONObject o = new JSONObject();
        if (!p.getBoolean("bt_ok", false)) return o.put("ok", false);
        LocalDate today = LocalDate.now();
        LocalTime t = LocalTime.now();
        JSONObject days = Battery.days(c), day = days.optJSONObject(today.toString());
        double cap = Battery.capacity(c), y = Battery.byMinute(days.optJSONObject(today.minusDays(1).toString()), t.getHour() * 60 + t.getMinute());
        o.put("ok", true).put("pct", Battery.total(day) / cap * 100);
        if (y >= 0) o.put("y", y / cap * 100);
        Intent b = c.registerReceiver(null, new IntentFilter(Intent.ACTION_BATTERY_CHANGED));
        int lvl = b == null ? -1 : b.getIntExtra(BatteryManager.EXTRA_LEVEL, -1), st = b == null ? -1 : b.getIntExtra(BatteryManager.EXTRA_STATUS, -1);
        if (lvl >= 0) o.put("now", "Battery now " + Math.round(lvl * 100f / Math.max(1, b.getIntExtra(BatteryManager.EXTRA_SCALE, 100))) + "%"
                + (st == BatteryManager.BATTERY_STATUS_CHARGING || st == BatteryManager.BATTERY_STATUS_FULL ? ", charging" : ""));
        JSONArray h = day == null ? null : day.optJSONArray("h"), h0 = h == null ? null : h.optJSONArray(0), wk = new JSONArray(), rows = new JSONArray();
        if (h0 != null) o.put("since", Widgets.clock(h0.optInt(0)));
        for (int i = 6; i >= 0; i--) { String d = today.minusDays(i).toString(); wk.put(new JSONArray().put(d).put(Math.round(Battery.total(days.optJSONObject(d)) / cap * 100))); }
        JSONObject u = day == null ? null : day.optJSONObject("u");
        Map<String, Double> sum = new HashMap<>();
        Map<String, String> pkg = new HashMap<>();
        for (Iterator<String> it = u == null ? null : u.keys(); it != null && it.hasNext(); ) {
            String k = it.next();
            String[] w = Battery.who(c, k);
            pkg.putIfAbsent(w[1], w[0]);
            sum.merge(w[1], u.optDouble(k, 0), Double::sum);
        }
        List<Map.Entry<String, Double>> list = new ArrayList<>(sum.entrySet());
        list.sort((a, d) -> Double.compare(d.getValue(), a.getValue()));
        for (Map.Entry<String, Double> e : list) {
            double v = e.getValue() / cap * 100;
            if (v >= 0.1 && rows.length() < 40) rows.put(new JSONArray().put(pkg.get(e.getKey())).put(e.getKey()).put(Math.round(v * 10) / 10.0));
        }
        return o.put("days", wk).put("apps", rows);
    }
}
