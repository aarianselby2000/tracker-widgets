package com.tracker.widgets;

import android.Manifest;
import android.app.AppOpsManager;
import android.app.PendingIntent;
import android.app.usage.UsageEvents;
import android.app.usage.UsageStatsManager;
import android.content.ContentUris;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.location.Geocoder;
import android.location.Location;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.os.Process;
import android.provider.CalendarContract;
import android.util.TypedValue;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

/** The Weather, Screen time, Calendar and Steps widgets, drawn in the Tracker's style from the phone's own data. */
final class Extras {
    private Extras() {}

    static boolean granted(Context c, String perm) {
        return c.checkSelfPermission(perm) == PackageManager.PERMISSION_GRANTED;
    }

    /** The header's "updated" line (or Syncing…) and its Sync button. Tapping the widget itself opens nothing. */
    private static void header(Context c, RemoteViews v, Class<?> provider, String sub) {
        v.setTextViewText(R.id.updated_text, Widgets.syncing(c) ? "Syncing…" : sub);
        Widgets.syncButton(c, v);
        Pages.click(c, v, R.id.root, "op", "none");   // taps that aren't on a button do nothing
    }

    private static void note(RemoteViews v, int id, String text) {
        v.setTextViewText(id, text);
        v.setViewVisibility(id, text == null || text.isEmpty() ? View.GONE : View.VISIBLE);
    }

    private static String ago(long t) {
        if (t == 0) return "";
        long m = (System.currentTimeMillis() - t) / 60000;
        return m < 2 ? "just now" : m < 60 ? m + " min ago" : (m / 60) + " h ago";
    }

    // ================= Weather (Open-Meteo: free, no account; your location if allowed, else Newark, DE) =================

    static final double DEF_LAT = 39.6837, DEF_LON = -75.7497;

    /** Downloads the forecast when it's over 30 minutes old (or forced). Returns null when it worked. */
    static String refreshWeather(Context c, boolean force) {
        android.content.SharedPreferences p = WidgetData.prefs(c);
        if (!force && System.currentTimeMillis() - p.getLong("wx_at", 0) < 30 * 60000L) return null;
        double lat = DEF_LAT, lon = DEF_LON;
        String place = "Newark, DE";
        if (granted(c, Manifest.permission.ACCESS_COARSE_LOCATION)) {
            try {
                LocationManager lm = (LocationManager) c.getSystemService(Context.LOCATION_SERVICE);
                Location best = null;
                for (String prov : lm.getProviders(true)) {
                    Location l = lm.getLastKnownLocation(prov);
                    if (l != null && (best == null || l.getTime() > best.getTime())) best = l;
                }
                if (best != null) {
                    lat = Math.round(best.getLatitude() * 100) / 100.0;   // about 1 km: plenty for weather
                    lon = Math.round(best.getLongitude() * 100) / 100.0;
                    place = "";
                    try {
                        @SuppressWarnings("deprecation") List<android.location.Address> a = new Geocoder(c, Locale.US).getFromLocation(lat, lon, 1);
                        if (a != null && !a.isEmpty()) place = (a.get(0).getLocality() != null ? a.get(0).getLocality() : "") + (a.get(0).getAdminArea() != null ? ", " + a.get(0).getAdminArea() : "");
                    } catch (Exception ignored) {}
                    if (place.isEmpty()) place = "Your location";
                }
            } catch (SecurityException ignored) {}
        }
        try {
            String url = "https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon
                    + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m"
                    + "&hourly=temperature_2m,weather_code,precipitation_probability,is_day,apparent_temperature"
                    + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset"
                    + "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=7&forecast_hours=24";
            String body = WidgetData.download(url);
            new JSONObject(body);
            p.edit().putString("wx", body).putString("wx_place", place).putLong("wx_at", System.currentTimeMillis()).apply();
            return null;
        } catch (Exception e) {
            return "Couldn't get the weather (" + e.getClass().getSimpleName() + ").";
        }
    }

    static String[] wmo(int code, boolean day) {
        if (code == 0) return new String[]{day ? "☀️" : "🌙", "Clear"};
        if (code == 1) return new String[]{day ? "🌤️" : "🌙", "Mostly clear"};
        if (code == 2) return new String[]{"⛅", "Partly cloudy"};
        if (code == 3) return new String[]{"☁️", "Cloudy"};
        if (code == 45 || code == 48) return new String[]{"🌫️", "Fog"};
        if (code >= 51 && code <= 57) return new String[]{"🌦️", "Drizzle"};
        if (code == 66 || code == 67) return new String[]{"🌧️", "Freezing rain"};
        if (code >= 61 && code <= 65) return new String[]{"🌧️", code == 65 ? "Heavy rain" : "Rain"};
        if (code >= 71 && code <= 77) return new String[]{"🌨️", "Snow"};
        if (code >= 80 && code <= 82) return new String[]{"🌧️", "Showers"};
        if (code == 85 || code == 86) return new String[]{"🌨️", "Snow showers"};
        if (code >= 95) return new String[]{"⛈️", "Thunderstorms"};
        return new String[]{"🌡️", "—"};
    }

    static RemoteViews weather(Context c, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_weather);
        android.content.SharedPreferences p = WidgetData.prefs(c);
        float k = Widgets.scale(c, wid);
        header(c, v, WeatherWidget.class, ago(p.getLong("wx_at", 0)));
        String raw = p.getString("wx", "");
        if (raw.isEmpty()) { note(v, R.id.w_note, "Getting the weather… tap ↻ if it doesn't show up."); return v; }
        note(v, R.id.w_note, "");
        try {
            JSONObject o = new JSONObject(raw), cur = o.getJSONObject("current"), d = o.getJSONObject("daily"), h = o.getJSONObject("hourly");
            String[] wx = wmo(cur.optInt("weather_code"), cur.optInt("is_day", 1) == 1);
            v.setTextViewText(R.id.w_icon, wx[0]);
            v.setTextViewText(R.id.w_temp, Math.round(cur.optDouble("temperature_2m")) + "°");
            v.setTextViewText(R.id.w_cond, wx[1]);
            v.setTextViewText(R.id.w_feels, "Feels " + Math.round(cur.optDouble("apparent_temperature")) + "° · wind " + Math.round(cur.optDouble("wind_speed_10m")) + " mph · " + cur.optInt("relative_humidity_2m") + "% humid");
            v.setTextViewText(R.id.w_hilo, "H " + Math.round(d.getJSONArray("temperature_2m_max").optDouble(0)) + "°  L " + Math.round(d.getJSONArray("temperature_2m_min").optDouble(0)) + "°"
                    + (d.getJSONArray("precipitation_probability_max").optInt(0) > 0 ? "  ·  💧 " + d.getJSONArray("precipitation_probability_max").optInt(0) + "%" : ""));
            v.setTextViewText(R.id.w_place, "📍 " + p.getString("wx_place", "Newark, DE"));
            // Sunrise and sunset today (4.6).
            JSONArray sr = d.optJSONArray("sunrise"), ss = d.optJSONArray("sunset");
            String sun = "";
            try { sun = "🌅 " + hhmm(sr.optString(0)) + "  🌇 " + hhmm(ss.optString(0)); } catch (Exception ignored) {}
            v.setTextViewText(R.id.w_sun, sun);
            wxTips(v, h, cur);
            Widgets.ts(v, R.id.w_temp, 48, k);
            Widgets.ts(v, R.id.w_cond, 15, k);
            // the next hours
            v.removeAllViews(R.id.w_hours);
            JSONArray ht = h.getJSONArray("time"), htemp = h.getJSONArray("temperature_2m"), hc = h.getJSONArray("weather_code"), hp = h.getJSONArray("precipitation_probability"), hd = h.getJSONArray("is_day");
            int[] sz = Widgets.sizeDp(c, wid);
            int cells = Math.max(4, Math.min(8, (sz[0] - 26) / 48));
            for (int i = 0; i < Math.min(cells, ht.length()); i++) {
                RemoteViews cell = new RemoteViews(c.getPackageName(), R.layout.item_wx_hour);
                LocalDateTime t = LocalDateTime.parse(ht.optString(i));
                cell.setTextViewText(R.id.wh_t, i == 0 ? "Now" : Widgets.clock(t.getHour() * 60).replace(" AM", "a").replace(" PM", "p"));
                cell.setTextViewText(R.id.wh_i, wmo(hc.optInt(i), hd.optInt(i, 1) == 1)[0]);
                cell.setTextViewText(R.id.wh_v, Math.round(htemp.optDouble(i)) + "°");
                cell.setTextViewText(R.id.wh_p, hp.optInt(i) > 0 ? hp.optInt(i) + "%" : "");
                v.addView(R.id.w_hours, cell);
            }
            // The next days, as many as fit: each day's low–high as a bar on one shared scale, so the days line up (4.6).
            v.removeAllViews(R.id.w_days);
            JSONArray dt = d.getJSONArray("time"), dc = d.getJSONArray("weather_code"), dmax = d.getJSONArray("temperature_2m_max"), dmin = d.getJSONArray("temperature_2m_min"), dp = d.getJSONArray("precipitation_probability_max");
            int fit = (int) Math.max(2, (sz[1] - (26 + 70 + 20 + 30 + 80 + 30 + 52) * k - 26) / (24 * k));
            int last = Math.min(dt.length(), fit + 1);
            double lo = 999, hi = -999;
            for (int i = 1; i < last; i++) { lo = Math.min(lo, dmin.optDouble(i)); hi = Math.max(hi, dmax.optDouble(i)); }
            float trackW = sz[0] - 26 - (40 + 26 + 36 + 32 + 6 + 34);
            for (int i = 1; i < last; i++) {
                RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.item_wx_day2);
                LocalDate day = LocalDate.parse(dt.optString(i));
                String[] w = wmo(dc.optInt(i), true);
                row.setTextViewText(R.id.wd_n, i == 1 ? "Tmrw" : day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.US));
                row.setTextViewText(R.id.wd_i, w[0]);
                row.setTextViewText(R.id.wd_p, dp.optInt(i) >= 20 ? "💧" + dp.optInt(i) + "%" : "");
                long mn = Math.round(dmin.optDouble(i)), mx = Math.round(dmax.optDouble(i));
                row.setTextViewText(R.id.wd_lo, mn + "°");
                row.setTextViewText(R.id.wd_hi, mx + "°");
                if (Build.VERSION.SDK_INT >= 31 && hi > lo) {
                    float x0 = (float) ((dmin.optDouble(i) - lo) / (hi - lo)) * trackW, x1 = (float) ((dmax.optDouble(i) - lo) / (hi - lo)) * trackW;
                    row.setViewLayoutWidth(R.id.wd_bar, Math.max(6, x1 - x0), TypedValue.COMPLEX_UNIT_DIP);
                    row.setViewLayoutMargin(R.id.wd_bar, RemoteViews.MARGIN_LEFT, Math.min(x0, trackW - 6), TypedValue.COMPLEX_UNIT_DIP);
                }
                for (int id : new int[]{R.id.wd_n, R.id.wd_lo, R.id.wd_hi}) row.setTextViewTextSize(id, TypedValue.COMPLEX_UNIT_SP, 12.5f * k);
                v.addView(R.id.w_days, row);
            }
        } catch (Exception e) {
            note(v, R.id.w_note, "Couldn't read the forecast. Tap ↻.");
        }
        return v;
    }

    /** "2026-12-03T07:08" → "7:08 AM". */
    private static String hhmm(String iso) {
        LocalDateTime t = LocalDateTime.parse(iso);
        return Widgets.clock(t.getHour() * 60 + t.getMinute());
    }

    private static boolean wet(int code) { return code >= 51 && code <= 67 || code >= 80 && code <= 82 || code >= 95; }
    private static boolean snowy(int code) { return code >= 71 && code <= 77 || code == 85 || code == 86; }

    /** The rain alert (only when rain or snow is likely later today, or falling now) and what to wear for the next 12 hours (4.6). */
    private static void wxTips(RemoteViews v, JSONObject h, JSONObject cur) {
        String rain = "", wear = "";
        try {
            JSONArray ht = h.getJSONArray("time"), hc = h.getJSONArray("weather_code"), hp = h.getJSONArray("precipitation_probability");
            JSONArray ha = h.optJSONArray("apparent_temperature");
            LocalDate today = LocalDate.now();
            int n = ht.length();
            boolean nowWet = wet(cur.optInt("weather_code")) || snowy(cur.optInt("weather_code"));
            String what = snowy(cur.optInt("weather_code")) ? "Snow" : "Rain";
            if (nowWet) {
                int stop = -1;
                for (int i = 1; i < n && LocalDateTime.parse(ht.optString(i)).toLocalDate().equals(today); i++) if (hp.optInt(i) < 30) { stop = i; break; }
                rain = (what.equals("Snow") ? "❄ " : "🌧 ") + what + " now" + (stop > 0 ? ", easing by ~" + hourLabel(ht.optString(stop)) : "");
            } else {
                for (int i = 1; i < n && LocalDateTime.parse(ht.optString(i)).toLocalDate().equals(today); i++) {
                    if (hp.optInt(i) >= 50) {
                        boolean sn = snowy(hc.optInt(i));
                        rain = (sn ? "❄ Snow" : "🌧 Rain") + " likely from ~" + hourLabel(ht.optString(i)) + " (" + hp.optInt(i) + "%)";
                        break;
                    }
                }
            }
            // What to wear: by the coldest it will feel in the next 12 hours, plus an umbrella if rain is likely.
            double feel = cur.optDouble("apparent_temperature"), min = feel;
            int minAt = 0, wetMax = 0;
            for (int i = 0; i < Math.min(12, n); i++) {
                double f = ha != null ? ha.optDouble(i, feel) : feel;
                if (f < min) { min = f; minAt = i; }
                wetMax = Math.max(wetMax, hp.optInt(i));
            }
            String base = min < 25 ? "🧥 Heavy coat, hat and gloves" : min < 40 ? "🧥 Warm jacket" : min < 55 ? "🧥 Light jacket or hoodie" : min < 70 ? "👕 Long sleeves" : "👕 T-shirt weather";
            wear = base + (wetMax >= 50 ? " + umbrella" : "")
                    + (minAt >= 2 && feel - min >= 3 ? " — feels " + Math.round(min) + "° by " + hourLabel(ht.optString(minAt)) : " — feels " + Math.round(feel) + "°");
        } catch (Exception ignored) {}
        v.setTextViewText(R.id.w_rain, rain);
        v.setViewVisibility(R.id.w_rain, rain.isEmpty() ? View.GONE : View.VISIBLE);
        v.setTextViewText(R.id.w_wear, wear);
        v.setViewVisibility(R.id.w_wear, wear.isEmpty() ? View.GONE : View.VISIBLE);
    }

    /** "2026-12-03T18:00" → "6 PM". */
    private static String hourLabel(String iso) {
        int hr = LocalDateTime.parse(iso).getHour();
        return (hr % 12 == 0 ? 12 : hr % 12) + (hr < 12 ? " AM" : " PM");
    }

    // ================= Screen time (Android's usage access; nothing leaves the phone) =================

    static boolean usageAllowed(Context c) {
        AppOpsManager ops = (AppOpsManager) c.getSystemService(Context.APP_OPS_SERVICE);
        int mode = Build.VERSION.SDK_INT >= 29 ? ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName())
                : ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), c.getPackageName());
        return mode == AppOpsManager.MODE_ALLOWED;
    }

    /** Foreground time per app between two moments, from the activity resume/pause events. */
    static Map<String, Long> usage(Context c, long from, long to) {
        Map<String, Long> fg = new HashMap<>(), open = new HashMap<>();
        UsageStatsManager um = (UsageStatsManager) c.getSystemService(Context.USAGE_STATS_SERVICE);
        UsageEvents ev = um.queryEvents(from, to);
        UsageEvents.Event e = new UsageEvents.Event();
        while (ev.hasNextEvent()) {
            ev.getNextEvent(e);
            String pkg = e.getPackageName();
            int t = e.getEventType();
            if (t == UsageEvents.Event.ACTIVITY_RESUMED) open.put(pkg, e.getTimeStamp());
            else if (t == UsageEvents.Event.ACTIVITY_PAUSED || t == UsageEvents.Event.ACTIVITY_STOPPED) {
                Long s = open.remove(pkg);
                if (s != null) fg.put(pkg, (fg.containsKey(pkg) ? fg.get(pkg) : 0L) + (e.getTimeStamp() - s));
            }
        }
        for (Map.Entry<String, Long> o : open.entrySet()) fg.put(o.getKey(), (fg.containsKey(o.getKey()) ? fg.get(o.getKey()) : 0L) + (to - o.getValue()));
        // Not counted: the home screen, the system UI and this app.
        Set<String> skip = new HashSet<>();
        skip.add(c.getPackageName());
        skip.add("com.android.systemui");
        try {
            android.content.pm.ResolveInfo home = c.getPackageManager().resolveActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME), 0);
            if (home != null) skip.add(home.activityInfo.packageName);
        } catch (Exception ignored) {}
        for (String sk : skip) fg.remove(sk);
        return fg;
    }

    /** Daily screen time limit in minutes, set in the app (4 hours to start). */
    static int screenLimit(Context c) { return Math.max(15, WidgetData.prefs(c).getInt("screen_limit", 240)); }

    static RemoteViews screen(Context c, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_screen);
        float k = Widgets.scale(c, wid);
        header(c, v, ScreenTimeWidget.class, "today");
        // Screen time or Battery (4.8): the button in the header flips between them, same layout.
        boolean batt = "batt".equals(WidgetData.prefs(c).getString("sc_mode_" + wid, ""));
        Pages.click(c, v, R.id.sc_flip, "op", "scmode", "wid", String.valueOf(wid), "to", batt ? "" : "batt");
        v.setTextViewText(R.id.sc_flip, batt ? "📱 Screen" : "🔋 Battery");
        v.setTextViewText(R.id.title_text, batt ? "BATTERY" : "SCREEN TIME");
        try { Battery.sample(c); } catch (Throwable ignored) {}
        if (batt) return battery(c, v, wid, k);
        if (!usageAllowed(c)) {
            v.setTextViewText(R.id.sc_total, "–");
            note(v, R.id.sc_note, "Open Tracker Widgets and tap Allow screen time (usage access). It stays on your phone.");
            return v;
        }
        note(v, R.id.sc_note, "");
        android.content.SharedPreferences p = WidgetData.prefs(c);
        ZoneId z = ZoneId.systemDefault();
        LocalDate today = LocalDate.now();
        long now = System.currentTimeMillis(), midnight = today.atStartOfDay(z).toInstant().toEpochMilli();
        Map<String, Long> todayUse = usage(c, midnight, now);
        long total = 0;
        for (long t : todayUse.values()) total += t;
        // Today against the limit: purple, orange past 75%, red past the limit.
        int lim = screenLimit(c);
        long limMs = lim * 60_000L;
        double frac = total / (double) limMs;
        v.setTextViewText(R.id.sc_total, dur(total));
        v.setTextViewText(R.id.sc_of, "of " + limLabel(lim) + " limit");
        int[] bars = {R.id.sc_bar_g, R.id.sc_bar_o, R.id.sc_bar_r};
        int show = frac > 1 ? 2 : frac > 0.75 ? 1 : 0;
        for (int i = 0; i < 3; i++) v.setViewVisibility(bars[i], i == show ? View.VISIBLE : View.GONE);
        v.setProgressBar(bars[show], 100, (int) Math.min(100, Math.round(frac * 100)), false);
        v.setTextViewText(R.id.sc_left, total <= limMs ? dur(limMs - total) + " left today" : dur(total - limMs) + " over your limit");
        v.setTextColor(R.id.sc_left, frac > 1 ? 0xFFE77E66 : Widgets.MUTED);
        // Yesterday up to the same time, for a fair comparison.
        long yTotal = 0;
        for (long t : usage(c, midnight - 86400000L, now - 86400000L).values()) yTotal += t;
        long diff = total - yTotal;
        v.setTextViewText(R.id.sc_sub, yTotal == 0 ? "" : Math.abs(diff) < 60000 ? "= yesterday" : (diff > 0 ? "▲ " : "▼ ") + dur(Math.abs(diff)) + " vs yesterday");
        v.setTextColor(R.id.sc_sub, yTotal == 0 || Math.abs(diff) < 60000 ? Widgets.MUTED : diff > 0 ? 0xFFF0A040 : 0xFF55B981);
        Widgets.ts(v, R.id.sc_total, 34, k);
        // The last 7 days (past days are worked out once and kept), with a line at the limit; days over it are red.
        v.removeAllViews(R.id.sc_days);
        if (Build.VERSION.SDK_INT >= 31) {
            JSONObject kept;
            try { kept = new JSONObject(p.getString("sc_days", "{}")); } catch (Exception e) { kept = new JSONObject(); }
            JSONObject keep = new JSONObject();
            long[] mins = new long[7];
            for (int i = 6; i >= 0; i--) {
                LocalDate d = today.minusDays(i);
                long ms;
                if (i == 0) ms = total;
                else if (kept.has(d.toString())) ms = kept.optLong(d.toString());
                else {
                    long s0 = d.atStartOfDay(z).toInstant().toEpochMilli(), s1 = d.plusDays(1).atStartOfDay(z).toInstant().toEpochMilli();
                    ms = 0;
                    try { for (long t : usage(c, s0, s1).values()) ms += t; } catch (Exception ignored) {}
                }
                if (i > 0) try { keep.put(d.toString(), ms); } catch (Exception ignored) {}
                mins[6 - i] = ms / 60000;
            }
            p.edit().putString("sc_days", keep.toString()).apply();
            int max = lim;
            for (long m : mins) max = (int) Math.max(max, m);
            max = (int) (max * 1.1);
            for (int i = 0; i < 7; i++) {
                int m = (int) mins[i];
                v.addView(R.id.sc_days, Widgets.ssCol(c, m, max, lim, 36, m > lim ? 0xFFE77E66 : 0xFFA78BF0, i == 6, today.minusDays(6 - i).toString(),
                        m <= 0 ? "" : String.format(Locale.US, "%.1f", m / 60.0), k));
            }
        } else v.setViewVisibility(R.id.sc_days, View.GONE);
        // Every app over a minute today, most used first: a scrolling list (ListService kind "apps").
        List<Map.Entry<String, Long>> apps = new ArrayList<>(todayUse.entrySet());
        apps.removeIf(x -> x.getValue() < 60000);
        apps.sort((x, y) -> Long.compare(y.getValue(), x.getValue()));
        JSONArray rows = new JSONArray();
        for (int i = 0; i < Math.min(40, apps.size()); i++) rows.put(new JSONArray().put(apps.get(i).getKey()).put(apps.get(i).getValue() / 60000 * 60000));
        v.setTextViewText(R.id.sc_empty, "Nothing over a minute yet today.");
        p.edit().putString("sc_rows_" + wid, rows.toString()).apply();
        Widgets.list(c, v, wid, R.id.sc_list, R.id.sc_empty, "apps");
        return v;
    }

    /** The Battery side: today's use as % of a full charge, vs yesterday by now, 7 days, and every app's share, scrolling. */
    private static RemoteViews battery(Context c, RemoteViews v, int wid, float k) {
        android.content.SharedPreferences p = WidgetData.prefs(c);
        JSONArray rows = new JSONArray();
        int[] bars = {R.id.sc_bar_g, R.id.sc_bar_o, R.id.sc_bar_r};
        if (!p.getBoolean("bt_ok", false)) {
            v.setTextViewText(R.id.sc_total, "–");
            v.setTextViewText(R.id.sc_of, "");
            v.setTextViewText(R.id.sc_sub, "");
            v.setTextViewText(R.id.sc_left, "");
            for (int b : bars) v.setViewVisibility(b, View.GONE);
            v.removeAllViews(R.id.sc_days);
            note(v, R.id.sc_note, "Battery by app needs a one-time permission from a computer: adb shell pm grant com.tracker.widgets android.permission.DUMP");
            p.edit().putString("sc_rows_" + wid, rows.toString()).apply();
            Widgets.list(c, v, wid, R.id.sc_list, R.id.sc_empty, "apps");
            v.setTextViewText(R.id.sc_empty, "");
            return v;
        }
        note(v, R.id.sc_note, "");
        LocalDate today = LocalDate.now();
        JSONObject days = Battery.days(c), day = days.optJSONObject(today.toString()), yday = days.optJSONObject(today.minusDays(1).toString());
        double cap = Battery.capacity(c), mah = Battery.total(day), pct = mah / cap * 100;
        v.setTextViewText(R.id.sc_total, Math.round(pct) + "%");
        v.setTextViewText(R.id.sc_of, "of a full charge used today");
        int show = pct > 100 ? 2 : pct > 75 ? 1 : 0;
        for (int i = 0; i < 3; i++) v.setViewVisibility(bars[i], i == show ? View.VISIBLE : View.GONE);
        v.setProgressBar(bars[show], 100, (int) Math.min(100, Math.round(pct)), false);
        java.time.LocalTime t = java.time.LocalTime.now();
        double y = Battery.byMinute(yday, t.getHour() * 60 + t.getMinute());
        if (y >= 0) {
            double d = pct - y / cap * 100;
            v.setTextViewText(R.id.sc_sub, Math.abs(d) < 1 ? "= yesterday" : (d > 0 ? "▲ " : "▼ ") + Math.round(Math.abs(d)) + "% vs yesterday");
            v.setTextColor(R.id.sc_sub, Math.abs(d) < 1 ? Widgets.MUTED : d > 0 ? 0xFFF0A040 : 0xFF55B981);
        } else v.setTextViewText(R.id.sc_sub, "");
        // The battery right now.
        android.content.Intent bi = c.registerReceiver(null, new android.content.IntentFilter(android.content.Intent.ACTION_BATTERY_CHANGED));
        String nowLine = "";
        if (bi != null) {
            int lvl = bi.getIntExtra(android.os.BatteryManager.EXTRA_LEVEL, -1), sc = bi.getIntExtra(android.os.BatteryManager.EXTRA_SCALE, 100);
            int st = bi.getIntExtra(android.os.BatteryManager.EXTRA_STATUS, -1);
            boolean chg = st == android.os.BatteryManager.BATTERY_STATUS_CHARGING || st == android.os.BatteryManager.BATTERY_STATUS_FULL;
            if (lvl >= 0) nowLine = "Battery now " + Math.round(lvl * 100f / sc) + "%" + (chg ? " · charging" : "");
        }
        v.setTextViewText(R.id.sc_left, nowLine + (day == null ? "" : (nowLine.isEmpty() ? "" : " · ") + "counting since " + firstTime(day)));
        v.setTextColor(R.id.sc_left, Widgets.MUTED);
        Widgets.ts(v, R.id.sc_total, 34, k);
        // The last 7 days, with a line at a full charge (days with no readings are empty).
        v.removeAllViews(R.id.sc_days);
        if (Build.VERSION.SDK_INT >= 31) {
            int[] pc = new int[7];
            int max = 100;
            for (int i = 0; i < 7; i++) { pc[i] = (int) Math.round(Battery.total(days.optJSONObject(today.minusDays(6 - i).toString())) / cap * 100); max = Math.max(max, pc[i]); }
            max = (int) (max * 1.1);
            for (int i = 0; i < 7; i++)
                v.addView(R.id.sc_days, Widgets.ssCol(c, pc[i], max, 100, 36, pc[i] > 100 ? 0xFFE77E66 : 0xFFA78BF0, i == 6, today.minusDays(6 - i).toString(), pc[i] <= 0 ? "" : pc[i] + "%", k));
        } else v.setViewVisibility(R.id.sc_days, View.GONE);
        // Every app (and the system's parts) by its share of a full charge today.
        JSONObject u = day != null ? day.optJSONObject("u") : null;
        Map<String, double[]> byName = new HashMap<>();
        Map<String, String> pkgOf = new HashMap<>();
        for (java.util.Iterator<String> it = u == null ? null : u.keys(); it != null && it.hasNext(); ) {
            String key = it.next();
            String[] w = Battery.who(c, key);
            double[] acc = byName.get(w[1]);
            if (acc == null) { acc = new double[1]; byName.put(w[1], acc); pkgOf.put(w[1], w[0]); }
            acc[0] += u.optDouble(key, 0);
        }
        List<Map.Entry<String, double[]>> list = new ArrayList<>(byName.entrySet());
        list.sort((a, b) -> Double.compare(b.getValue()[0], a.getValue()[0]));
        for (Map.Entry<String, double[]> e : list) {
            double ap = e.getValue()[0] / cap * 100;
            if (ap < 0.1 || rows.length() >= 40) continue;
            rows.put(new JSONArray().put(pkgOf.get(e.getKey())).put(e.getKey()).put((Object) (Math.round(ap * 10) / 10.0)).put("b"));
        }
        p.edit().putString("sc_rows_" + wid, rows.toString()).apply();
        Widgets.list(c, v, wid, R.id.sc_list, R.id.sc_empty, "apps");
        v.setTextViewText(R.id.sc_empty, "Counting starts now: check back in a little while.");
        return v;
    }

    private static String firstTime(JSONObject day) {
        JSONArray h = day.optJSONArray("h");
        JSONArray x = h != null && h.length() > 0 ? h.optJSONArray(0) : null;
        return x == null ? "now" : Widgets.clock(x.optInt(0));
    }

    /** One app's battery row: same look as the screen time rows, with its % of a full charge. */
    static RemoteViews battRow(Context c, String pkg, String name, double pct, double top, float k) {
        RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.item_app_row);
        PackageManager pm = c.getPackageManager();
        try {
            android.content.pm.ApplicationInfo ai = pm.getApplicationInfo(pkg.isEmpty() ? "android" : pkg, 0);
            row.setImageViewBitmap(R.id.app_icon, bitmap(pm.getApplicationIcon(ai), Math.round(28 * c.getResources().getDisplayMetrics().density)));
        } catch (Exception ignored) {}
        row.setTextViewText(R.id.app_name, name);
        row.setTextViewText(R.id.app_time, (pct < 10 ? String.format(Locale.US, "%.1f", pct) : String.valueOf(Math.round(pct))) + "%");
        row.setProgressBar(R.id.app_bar, 100, (int) Math.round(pct * 100.0 / Math.max(0.1, top)), false);
        row.setTextViewTextSize(R.id.app_name, TypedValue.COMPLEX_UNIT_SP, 12.5f * k);
        row.setTextViewTextSize(R.id.app_time, TypedValue.COMPLEX_UNIT_SP, 13.5f * k);
        return row;
    }

    /** 240 → "4h", 90 → "1h 30m". */
    private static String limLabel(int min) { return min % 60 == 0 ? (min / 60) + "h" : dur(min * 60_000L); }

    /** One app's row for the Screen time list: icon, name, time, and a bar against the most-used app. */
    static RemoteViews appRow(Context c, String pkg, long ms, long top, float k) {
        RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.item_app_row);
        PackageManager pm = c.getPackageManager();
        String name = pkg;
        try {
            android.content.pm.ApplicationInfo ai = pm.getApplicationInfo(pkg, 0);
            name = String.valueOf(pm.getApplicationLabel(ai));
            row.setImageViewBitmap(R.id.app_icon, bitmap(pm.getApplicationIcon(ai), Math.round(28 * c.getResources().getDisplayMetrics().density)));
        } catch (Exception ignored) {}
        row.setTextViewText(R.id.app_name, name);
        row.setTextViewText(R.id.app_time, dur(ms));
        row.setProgressBar(R.id.app_bar, 100, (int) Math.round(ms * 100.0 / Math.max(1, top)), false);
        row.setTextViewTextSize(R.id.app_name, TypedValue.COMPLEX_UNIT_SP, 12.5f * k);
        row.setTextViewTextSize(R.id.app_time, TypedValue.COMPLEX_UNIT_SP, 13.5f * k);
        return row;
    }

    private static Bitmap bitmap(Drawable d, int px) {
        Bitmap b = Bitmap.createBitmap(px, px, Bitmap.Config.ARGB_8888);
        Canvas cv = new Canvas(b);
        d.setBounds(0, 0, px, px);
        d.draw(cv);
        return b;
    }

    static String dur(long ms) {
        long m = Math.round(ms / 60000.0);
        return m < 60 ? m + "m" : (m / 60) + "h " + (m % 60) + "m";
    }

    // ================= Calendar (your phone's calendars) =================

    /** After this long with no taps on the Calendar it goes back to this month and the coming-up list (4.4). */
    static final long CAL_IDLE = 60_000;

    static RemoteViews calendar(Context c, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_calendar);
        float k = Widgets.scale(c, wid);
        header(c, v, CalendarWidget.class, "");
        android.content.SharedPreferences pr = WidgetData.prefs(c);
        String w = String.valueOf(wid);
        // A minute with no taps: back to now.
        if (System.currentTimeMillis() - pr.getLong("cal_touch_" + wid, 0) > CAL_IDLE)
            pr.edit().remove("cal_day_" + wid).remove("cal_mon_" + wid).apply();
        int mon = Math.max(-12, Math.min(12, pr.getInt("cal_mon_" + wid, 0)));
        LocalDate today = LocalDate.now(), first = today.withDayOfMonth(1).plusMonths(mon);
        v.setTextViewText(R.id.cal_month, first.format(DateTimeFormatter.ofPattern("MMMM yyyy", Locale.US)).toUpperCase(Locale.US));
        Widgets.ts(v, R.id.cal_month, 17, k);
        Pages.click(c, v, R.id.cal_prev, "op", "calmon", "wid", w, "to", String.valueOf(mon - 1));
        Pages.click(c, v, R.id.cal_next, "op", "calmon", "wid", w, "to", String.valueOf(mon + 1));
        Pages.click(c, v, R.id.cal_month, "op", "calmon", "wid", w, "to", "0");
        boolean ok = granted(c, Manifest.permission.READ_CALENDAR);
        note(v, R.id.cal_note, ok ? "" : "Open Tracker Widgets and tap Allow calendar to see your events.");
        ZoneId z = ZoneId.systemDefault(), utc = ZoneId.of("UTC");
        LocalDate gridStart = first.minusDays(first.getDayOfWeek().getValue() % 7), gridEnd = gridStart.plusWeeks(6);
        // The day you tapped stays chosen until you tap it again (or ✕), change month, or leave it a minute.
        LocalDate sel = null;
        try { String x = pr.getString("cal_day_" + wid, ""); if (!x.isEmpty()) sel = LocalDate.parse(x); } catch (Exception ignored) {}
        if (sel != null && (sel.isBefore(gridStart) || !sel.isBefore(gridEnd))) sel = null;
        LocalDate until = mon == 0 && today.plusDays(15).isAfter(gridEnd) ? today.plusDays(15) : gridEnd;
        List<long[]> times = new ArrayList<>();
        List<String[]> info = new ArrayList<>();   // title, location, first day, day after the last
        Map<LocalDate, List<Integer>> dots = new HashMap<>();   // each day's event colors, in order, for its dots
        if (ok) {
            Uri.Builder ub = CalendarContract.Instances.CONTENT_URI.buildUpon();
            ContentUris.appendId(ub, gridStart.atStartOfDay(z).toInstant().toEpochMilli());
            ContentUris.appendId(ub, until.atStartOfDay(z).toInstant().toEpochMilli());
            String[] proj = {CalendarContract.Instances.TITLE, CalendarContract.Instances.BEGIN, CalendarContract.Instances.END, CalendarContract.Instances.ALL_DAY,
                    CalendarContract.Instances.DISPLAY_COLOR, CalendarContract.Instances.EVENT_LOCATION};
            try (Cursor cur = c.getContentResolver().query(ub.build(), proj, CalendarContract.Instances.VISIBLE + "=1", null, CalendarContract.Instances.BEGIN + " ASC")) {
                while (cur != null && cur.moveToNext()) {
                    long bg = cur.getLong(1), en = Math.max(cur.getLong(2), cur.getLong(1));
                    boolean allDay = cur.getInt(3) == 1;
                    LocalDate d0, d1;
                    if (allDay) { d0 = Instant.ofEpochMilli(bg).atZone(utc).toLocalDate(); d1 = Instant.ofEpochMilli(en).atZone(utc).toLocalDate(); }
                    else { d0 = Instant.ofEpochMilli(bg).atZone(z).toLocalDate(); d1 = Instant.ofEpochMilli(Math.max(bg, en - 1)).atZone(z).toLocalDate().plusDays(1); }
                    if (!d1.isAfter(d0)) d1 = d0.plusDays(1);
                    int col = cur.getInt(4) | 0xFF000000;
                    for (LocalDate x = d0; x.isBefore(d1) && x.isBefore(d0.plusDays(40)); x = x.plusDays(1)) dots.computeIfAbsent(x, q -> new ArrayList<>()).add(col);
                    times.add(new long[]{bg, en, allDay ? 1 : 0, col});
                    info.add(new String[]{cur.getString(0) == null ? "(no title)" : cur.getString(0), cur.getString(5) == null ? "" : cur.getString(5), d0.toString(), d1.toString()});
                }
            } catch (Exception ignored) {}
        }
        // The month grid: tap a day to see it below. Up to 3 dots a day, in its events' calendar colors (yours only).
        v.removeAllViews(R.id.cal_grid);
        int[][] cell = {{R.id.c0, R.id.c0_bg, R.id.c0_t, R.id.c0_d}, {R.id.c1, R.id.c1_bg, R.id.c1_t, R.id.c1_d}, {R.id.c2, R.id.c2_bg, R.id.c2_t, R.id.c2_d},
                {R.id.c3, R.id.c3_bg, R.id.c3_t, R.id.c3_d}, {R.id.c4, R.id.c4_bg, R.id.c4_t, R.id.c4_d}, {R.id.c5, R.id.c5_bg, R.id.c5_t, R.id.c5_d}, {R.id.c6, R.id.c6_bg, R.id.c6_t, R.id.c6_d}};
        LocalDate d = gridStart;
        for (int wk = 0; wk < 6 && (wk == 0 || d.getMonth() == first.getMonth()); wk++) {
            RemoteViews row = new RemoteViews(c.getPackageName(), R.layout.item_cal_week);
            for (int i = 0; i < 7; i++, d = d.plusDays(1)) {
                boolean inMonth = d.getMonth() == first.getMonth(), isToday = d.equals(today), isSel = d.equals(sel), filled = isToday || isSel;
                row.setTextViewText(cell[i][2], String.valueOf(d.getDayOfMonth()));
                row.setTextColor(cell[i][2], filled ? 0xFF12161B : !inMonth ? 0xFF4A525E : d.isBefore(today) ? Widgets.MUTED : Widgets.INK);
                row.setViewVisibility(cell[i][1], filled ? View.VISIBLE : View.INVISIBLE);
                row.setInt(cell[i][1], "setColorFilter", isToday ? 0xFFF0AC55 : 0xFF6B9CEC);
                android.text.SpannableStringBuilder dt = new android.text.SpannableStringBuilder();
                List<Integer> dc = dots.get(d);
                if (dc != null && !filled && inMonth) {
                    List<Integer> seen = new ArrayList<>();
                    for (int col : dc) if (!seen.contains(col) && seen.size() < 3) seen.add(col);
                    for (int col : seen) { int s0 = dt.length(); dt.append("•"); dt.setSpan(new android.text.style.ForegroundColorSpan(col), s0, dt.length(), 0); }
                }
                row.setTextViewText(cell[i][3], dt);
                row.setTextViewTextSize(cell[i][3], TypedValue.COMPLEX_UNIT_SP, 11);
                row.setTextViewTextSize(cell[i][2], TypedValue.COMPLEX_UNIT_SP, 12.5f * k);
                Pages.click(c, row, cell[i][0], "op", "calday", "wid", w, "to", isSel ? "" : d.toString());
            }
            v.addView(R.id.cal_grid, row);
        }
        // Miranda's days from the Tracker (today and the next 6), [start, end, title, category, shared, place].
        Map<LocalDate, JSONArray> mi = new HashMap<>();
        JSONObject sd = WidgetData.w(c).optJSONObject("s");
        if (sd != null) {
            try { mi.put(LocalDate.parse(sd.optString("date")), sd.optJSONArray("mi")); } catch (Exception ignored) {}
            JSONArray ds = sd.optJSONArray("days");
            for (int i = 0; ds != null && i < ds.length(); i++) {
                JSONObject x = ds.optJSONObject(i);
                if (x != null) try { mi.put(LocalDate.parse(x.optString("date")), x.optJSONArray("mi")); } catch (Exception ignored) {}
            }
        }
        // Which days the list shows: the chosen day; else this month from now (about 2 weeks); else that whole month.
        LocalDate from, to;
        if (sel != null) { from = sel; to = sel.plusDays(1); }
        else if (mon == 0) { from = today; to = until; }
        else { from = first; to = first.plusMonths(1); }
        v.setTextViewText(R.id.cal_list_h, "✕");
        v.setViewVisibility(R.id.cal_list_h, sel != null ? View.VISIBLE : View.GONE);
        Pages.click(c, v, R.id.cal_list_h, "op", "calday", "wid", w, "to", "");
        JSONArray items = new JSONArray();   // ListService kind "cal": ["calday", label, today?] and ["cal2", mine, hers]
        long now = System.currentTimeMillis();
        for (LocalDate day = from; day.isBefore(to); day = day.plusDays(1)) {
            List<JSONArray> me = new ArrayList<>(), her = new ArrayList<>();
            for (int i = 0; i < times.size(); i++) {
                long[] t = times.get(i);
                String[] in = info.get(i);
                LocalDate d0 = LocalDate.parse(in[2]), d1 = LocalDate.parse(in[3]);
                if (day.isBefore(d0) || !day.isBefore(d1)) continue;
                if (sel == null && day.equals(today) && t[1] < now) continue;   // what's over today drops off the coming-up list
                String when;
                if (t[2] == 1) when = "all day";
                else {
                    LocalDateTime st = Instant.ofEpochMilli(t[0]).atZone(z).toLocalDateTime(), en = Instant.ofEpochMilli(t[1]).atZone(z).toLocalDateTime();
                    when = (d0.equals(day) ? Widgets.clock(st.getHour() * 60 + st.getMinute()) : "…") + " – "
                            + (en.toLocalDate().equals(day) ? Widgets.clock(en.getHour() * 60 + en.getMinute()) : "…");
                }
                me.add(new JSONArray().put(in[0]).put(when + (in[1].isEmpty() ? "" : " · " + in[1])).put((int) t[3]));
            }
            JSONArray m = mi.get(day);
            int nowMin = java.time.LocalTime.now().getHour() * 60 + java.time.LocalTime.now().getMinute();
            for (int i = 0; m != null && i < m.length(); i++) {
                JSONArray e = m.optJSONArray(i);
                if (e == null || "sleep".equals(e.optString(3))) continue;
                int s0 = e.optInt(0), e0 = e.optInt(1);
                if (sel == null && day.equals(today) && (e0 > s0 ? e0 : e0 + 1440) <= nowMin) continue;
                String col = ListService.CAT.containsKey(e.optString(3)) ? ListService.CAT.get(e.optString(3)) : "#EE77AE";
                String place = e.optString(5);
                her.add(new JSONArray().put((e.optInt(4) == 1 ? "♥ " : "") + e.optString(2))
                        .put(Widgets.clock(s0) + " – " + Widgets.clock(e0) + (place.isEmpty() ? "" : " · " + place)).put(android.graphics.Color.parseColor(col)));
            }
            if (me.isEmpty() && her.isEmpty() && sel == null) continue;
            String label = day.equals(today) ? "TODAY · " + day.format(DateTimeFormatter.ofPattern("EEE M/d", Locale.US))
                    : day.equals(today.plusDays(1)) ? "TOMORROW · " + day.format(DateTimeFormatter.ofPattern("EEE M/d", Locale.US))
                    : day.format(DateTimeFormatter.ofPattern(sel != null ? "EEEE, MMM d" : "EEE M/d", Locale.US));
            items.put(new JSONArray().put("calday").put(label.toUpperCase(Locale.US)).put(day.equals(today) ? 1 : 0));
            boolean known = m != null;   // Miranda's side is only known for the Tracker's 7 days
            int n = Math.max(1, Math.max(me.size(), her.size()));
            for (int i = 0; i < n; i++)
                items.put(new JSONArray().put("cal2").put(i < me.size() ? me.get(i) : i == 0 ? "none" : "")
                        .put(i < her.size() ? her.get(i) : i == 0 && known ? "none" : ""));
        }
        if (ok && items.length() == 0) items.put(new JSONArray().put("note").put(mon == 0 ? "Nothing in the next two weeks." : "Nothing this month."));
        calList(c, v, wid, items);
        return v;
    }

    /** The calendar's list scrolls (all of it, no "+N more"): its rows are kept for ListService kind "cal". */
    private static void calList(Context c, RemoteViews v, int wid, JSONArray items) {
        WidgetData.prefs(c).edit().putString("cal_rows_" + wid, items.toString()).apply();
        Widgets.list(c, v, wid, R.id.cal_list, R.id.cal_empty, "cal");
    }

    // ================= Steps (Health Connect; Samsung Health or Google Fit can sync into it) =================

    /** Daily goals, set in the app: steps (10,000), active minutes (90) and active calories (500), Samsung Health's defaults for the last two. */
    static int goal(Context c) { return Math.max(500, WidgetData.prefs(c).getInt("steps_goal", 10000)); }
    static int goalMin(Context c) { return Math.max(5, WidgetData.prefs(c).getInt("steps_goal_min", 90)); }
    static int goalKcal(Context c) { return Math.max(50, WidgetData.prefs(c).getInt("steps_goal_kcal", 500)); }

    private static int pctOf(long v, int g) { return v <= 0 ? 0 : (int) Math.min(100, v * 100 / g); }

    /** A day's three rings: outer steps, middle active time, center active calories, each filling toward its goal. */
    private static void rings(Context c, RemoteViews v, int r1, int r2, int r3, long steps, long min, long kcal) {
        v.setProgressBar(r1, 100, pctOf(steps, goal(c)), false);
        v.setProgressBar(r2, 100, pctOf(min, goalMin(c)), false);
        v.setProgressBar(r3, 100, pctOf(kcal, goalKcal(c)), false);
    }

    /** The last n days as [date, steps, active minutes, active kcal] (Health Connect and the import combined), skipping days with nothing. */
    static JSONArray activityDays(Context c, int n) {
        android.content.SharedPreferences p = WidgetData.prefs(c);
        Map<String, JSONArray> byDay = new HashMap<>();
        JSONObject imp = null;
        try {
            JSONArray days = new JSONArray(p.getString("steps", "[]"));
            for (int i = 0; i < days.length(); i++) byDay.put(days.getJSONArray(i).optString(0), days.getJSONArray(i));
        } catch (Exception ignored) {}
        try { String si = p.getString("steps_import", ""); if (!si.isEmpty()) imp = new JSONObject(si); } catch (Exception ignored) {}
        JSONArray out = new JSONArray();
        LocalDate today = LocalDate.now();
        for (int i = n - 1; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            long[] v = dayVals(p, byDay, imp, d, i == 0);
            if (v[0] < 0 && v[1] < 0 && v[2] < 0) continue;
            out.put(new JSONArray().put(d.toString()).put(v[0]).put(v[1]).put(v[2]));
        }
        return out;
    }

    /** A day's steps, active minutes and active kcal: Health Connect's, or the Samsung Health import's where that's higher (-1 = none). */
    private static long[] dayVals(android.content.SharedPreferences p, Map<String, JSONArray> byDay, JSONObject imp, LocalDate d, boolean today) {
        JSONArray y = byDay.get(d.toString());
        long s = y == null ? -1 : y.optLong(1, -1), k = y == null ? -1 : y.optLong(2, -1), m = y == null ? -1 : y.optLong(4, -1);
        if (today && m < 0 && s >= 0) m = p.getLong("steps_active_min", -1);
        JSONArray q = imp == null ? null : imp.optJSONArray(d.toString());
        if (q != null) { s = Math.max(s, q.optLong(0, -1)); m = Math.max(m, q.optLong(1, -1)); k = Math.max(k, q.optLong(2, -1)); }
        return new long[]{s, m, k};
    }

    static RemoteViews steps(Context c, int wid) {
        // Tall widget: big rings in the middle with the numbers in a row under them; otherwise the rings sit beside the numbers.
        int[] sz = Widgets.sizeDp(c, wid);
        boolean tall = sz[1] >= 300 && sz[1] > sz[0] * 0.8f;
        RemoteViews v = new RemoteViews(c.getPackageName(), tall ? R.layout.widget_steps_tall : R.layout.widget_steps);
        float k = Widgets.scale(c, wid);
        android.content.SharedPreferences p = WidgetData.prefs(c);
        long at = p.getLong("steps_at", 0);
        header(c, v, StepsWidget.class, ago(at));
        String raw = p.getString("steps", ""), err = p.getString("steps_err", "");
        // "BG": Health Connect wouldn't let the 30-minute refresh read (only open apps may, unless you allow background reading).
        boolean stale = System.currentTimeMillis() - at > 2 * 3600_000L;
        if (err.equals("BG")) err = stale ? "Tap ⟳ Sync to update your steps (Health Connect lets apps read them only while open unless you allow background reading)." : "";
        Map<String, JSONArray> byDay = new HashMap<>();
        boolean none = true;
        try {
            JSONArray days = new JSONArray(raw.isEmpty() ? "[]" : raw);   // [date, steps, active kcal, -1, active minutes]; -1 = no data
            for (int i = 0; i < days.length(); i++) {
                JSONArray x = days.getJSONArray(i);
                byDay.put(x.optString(0), x);
                if (x.optLong(1) > 0) none = false;
            }
        } catch (Exception ignored) {}
        JSONObject imp = null;   // the Samsung Health import, {date: [steps, active minutes, kcal]}
        try {
            String si = p.getString("steps_import", "");
            if (!si.isEmpty()) { imp = new JSONObject(si); if (imp.length() > 0) none = false; }
        } catch (Exception ignored) {}
        LocalDate today = LocalDate.now(), first = today.minusDays(29);
        String w = String.valueOf(wid);
        // The day shown big (today unless you tapped another) and which week the strip shows; both go back to today on a new day.
        LocalDate sel = today;
        int page = 0;
        if (today.toString().equals(p.getString("steps_sel_on_" + wid, ""))) {
            try { String x = p.getString("steps_sel_" + wid, ""); if (!x.isEmpty()) sel = LocalDate.parse(x); } catch (Exception ignored) {}
            page = Math.max(0, Math.min(4, p.getInt("steps_page_" + wid, 0)));
        }
        if (sel.isAfter(today) || sel.isBefore(first)) sel = today;
        long[] sv = dayVals(p, byDay, imp, sel, sel.equals(today));
        long steps = sv[0], min = sv[1], kcal = sv[2];
        rings(c, v, R.id.sp_r1, R.id.sp_r2, R.id.sp_r3, steps, min, kcal);
        v.setTextViewText(R.id.sp_day, sel.equals(today) ? "TODAY" : sel.equals(today.minusDays(1)) ? "YESTERDAY"
                : sel.format(DateTimeFormatter.ofPattern("EEEE, MMM d", Locale.US)).toUpperCase(Locale.US));
        v.setTextViewText(R.id.sp_steps, steps < 0 ? "–" : String.format(Locale.US, "%,d", steps));
        v.setTextViewText(R.id.sp_steps_l, String.format(Locale.US, tall ? "of %,d steps" : "/ %,d steps", goal(c)));
        v.setTextViewText(R.id.sp_active, min < 0 ? "–" : "≈ " + min);
        v.setTextViewText(R.id.sp_active_l, (tall ? "of " : "/ ") + goalMin(c) + " min active");
        v.setTextViewText(R.id.sp_kcal, kcal < 0 ? "–" : String.format(Locale.US, "%,d", kcal));
        v.setTextViewText(R.id.sp_kcal_l, String.format(Locale.US, tall ? "of %,d active kcal" : "/ %,d active kcal", goalKcal(c)));
        for (int id : new int[]{R.id.sp_steps, R.id.sp_active, R.id.sp_kcal}) Widgets.ts(v, id, tall ? 24 : 20, k);
        for (int id : new int[]{R.id.sp_steps_l, R.id.sp_active_l, R.id.sp_kcal_l}) Widgets.ts(v, id, tall ? 10.5f : 11, k);
        Widgets.ts(v, R.id.sp_day, tall ? 13 : 12, k);
        // The small rings in the strip: as big as a seventh of the width allows.
        float cellW = (sz[0] - 26 - 60) / 7f, mini = Math.max(30, Math.min(cellW - 6, tall ? 56 : 44));
        // The week strip: a small set of rings per day; tap one to show it big, ‹ › for the weeks before (30 days are kept).
        v.removeAllViews(R.id.sp_strip);
        LocalDate end = today.minusDays(7L * page);
        for (LocalDate d = end.minusDays(6); !d.isAfter(end); d = d.plusDays(1)) {
            RemoteViews cell = new RemoteViews(c.getPackageName(), R.layout.item_ring_day);
            if (Build.VERSION.SDK_INT >= 31) sizeRings(cell, R.id.rd_rings, R.id.rd_2, R.id.rd_3, mini, 36, 5, 10);
            Widgets.ts(cell, R.id.rd_lab, 10, k);
            Widgets.ts(cell, R.id.rd_num, 11, k);
            long[] dv = dayVals(p, byDay, imp, d, d.equals(today));
            rings(c, cell, R.id.rd_1, R.id.rd_2, R.id.rd_3, dv[0], dv[1], dv[2]);
            cell.setTextViewText(R.id.rd_lab, d.equals(today) ? "TODAY" : d.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.US).toUpperCase(Locale.US));
            cell.setTextViewText(R.id.rd_num, String.valueOf(d.getDayOfMonth()));
            boolean inRange = !d.isBefore(first);
            cell.setTextColor(R.id.rd_num, !inRange ? 0xFF4A525E : d.equals(sel) ? 0xFF74C35E : Widgets.INK);
            if (d.equals(sel)) cell.setInt(R.id.rd_cell, "setBackgroundResource", R.drawable.soft_plain);
            if (inRange) Pages.click(c, cell, R.id.rd_cell, "op", "stepday", "wid", w, "to", d.equals(today) ? "" : d.toString());
            v.addView(R.id.sp_strip, cell);
        }
        v.setTextColor(R.id.sp_prev, page < 4 ? Widgets.INK : 0xFF4A525E);
        v.setTextColor(R.id.sp_next, page > 0 ? Widgets.INK : 0xFF4A525E);
        if (page < 4) Pages.click(c, v, R.id.sp_prev, "op", "steppage", "wid", w, "to", String.valueOf(page + 1));
        if (page > 0) Pages.click(c, v, R.id.sp_next, "op", "steppage", "wid", w, "to", String.valueOf(page - 1));
        // A note when something's missing.
        String nt = err;
        if (nt.isEmpty() && raw.isEmpty() && imp == null) nt = "Open Tracker Widgets and tap Connect next to Steps (Health Connect), then ⟳ Sync.";
        else if (nt.isEmpty() && none)
            nt = "Health Connect has no steps from Samsung Health yet. In Tracker Widgets, tap Check Samsung Health's access, allow Samsung Health to share "
                    + "Steps and Active calories, then open Samsung Health once so it sends them, and tap ⟳ Sync.";
        else if (nt.isEmpty() && !p.getBoolean("steps_all", true))
            nt = "For calories and active time, open Tracker Widgets and tap More next to Steps.";
        long firstEntry = p.getLong("steps_first", 0);
        ZoneId zz = ZoneId.systemDefault();
        if (nt.isEmpty() && sel.equals(today) && firstEntry > today.atStartOfDay(zz).plusHours(5).toInstant().toEpochMilli())
            nt = "Health Connect only has today's steps from " + Instant.ofEpochMilli(firstEntry).atZone(zz).format(DateTimeFormatter.ofPattern("h:mm a", Locale.US))
                    + " on, so today is short of Samsung Health's count.";
        note(v, R.id.sp_note, nt);
        // The big rings fill what's left: the width (tall) or half of it (beside the numbers), and the height after everything else.
        if (Build.VERSION.SDK_INT >= 31) {
            float rest = (nt.isEmpty() ? 0 : 64) + (mini + 40) + 40 * k;   // note, strip, header and padding
            float big = tall ? Math.min(sz[0] - 40, sz[1] - rest - (24 + 62) * k) : Math.min(sz[0] * 0.48f, sz[1] - rest - 12);
            sizeRings(v, R.id.sp_rings, R.id.sp_r2, R.id.sp_r3, Math.max(96, Math.min(big, 340)), 128, 15, 30);
        }
        return v;
    }

    /** Sets a set of rings to a size; the middle and inner rings' insets grow with it (the drawables are drawn for `base` dp). */
    @androidx.annotation.RequiresApi(31)
    private static void sizeRings(RemoteViews v, int frame, int mid, int in, float size, float base, float midInset, float inInset) {
        v.setViewLayoutWidth(frame, size, TypedValue.COMPLEX_UNIT_DIP);
        v.setViewLayoutHeight(frame, size, TypedValue.COMPLEX_UNIT_DIP);
        float a = size * midInset / base, b = size * inInset / base;
        for (int t : new int[]{RemoteViews.MARGIN_LEFT, RemoteViews.MARGIN_TOP, RemoteViews.MARGIN_RIGHT, RemoteViews.MARGIN_BOTTOM}) {
            v.setViewLayoutMargin(mid, t, a, TypedValue.COMPLEX_UNIT_DIP);
            v.setViewLayoutMargin(in, t, b, TypedValue.COMPLEX_UNIT_DIP);
        }
    }
}
