package com.tracker.widgets;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Battery use by app (4.8), from Android's own battery stats: the same per-app numbers as Samsung's Battery screen
 * (mAh since the last charge, per app). Reading them needs the DUMP permission, which only a computer can grant, once:
 *   adb shell pm grant com.tracker.widgets android.permission.DUMP
 * Every few minutes this reads them again and adds what each app used since the last reading to today's totals
 * (the stats start over after a charge, so the totals are kept here, per day, for a week).
 */
final class Battery {
    private Battery() {}

    static final long EVERY = 5 * 60_000L;
    private static final Pattern UID = Pattern.compile("^\\s*UID (\\S+): ([0-9.]+)");
    private static final Pattern CAP = Pattern.compile("Capacity: ([0-9.]+)");

    /** Takes a reading if the last one is over 5 minutes old. False when the stats can't be read (no permission). */
    static synchronized boolean sample(Context c) {
        SharedPreferences p = WidgetData.prefs(c);
        long now = System.currentTimeMillis();
        if (now - p.getLong("bt_at", 0) < EVERY) return p.getBoolean("bt_ok", false);
        Map<String, Double> cur = new LinkedHashMap<>();
        double cap = 0;
        try {
            Process pr = new ProcessBuilder("dumpsys", "batterystats", "--usage").redirectErrorStream(true).start();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(pr.getInputStream()))) {
                String line;
                while ((line = r.readLine()) != null) {
                    if (cap == 0) { Matcher m = CAP.matcher(line); if (m.find()) cap = Double.parseDouble(m.group(1)); }
                    Matcher m = UID.matcher(line);
                    if (m.find()) cur.put(m.group(1), Double.parseDouble(m.group(2)));
                }
            }
            pr.waitFor(5, TimeUnit.SECONDS);
            pr.destroy();
        } catch (Throwable ignored) {}
        if (cur.isEmpty()) { p.edit().putLong("bt_at", now).putBoolean("bt_ok", false).apply(); return false; }
        try {
            JSONObject last = new JSONObject(p.getString("bt_last", "{}")), days = new JSONObject(p.getString("bt_days", "{}"));
            String today = LocalDate.now().toString();
            JSONObject day = days.optJSONObject(today);
            if (day == null) day = new JSONObject().put("u", new JSONObject()).put("h", new JSONArray());
            JSONObject u = day.getJSONObject("u");
            if (last.length() > 0) {
                double sumCur = 0, sumLast = 0;
                for (double v : cur.values()) sumCur += v;
                for (Iterator<String> it = last.keys(); it.hasNext(); ) sumLast += last.optDouble(it.next(), 0);
                boolean reset = sumCur < sumLast - 1;   // charged: the stats started over
                for (Map.Entry<String, Double> e : cur.entrySet()) {
                    double d = reset ? e.getValue() : e.getValue() - last.optDouble(e.getKey(), 0);
                    if (d < 0) d = e.getValue();
                    if (d > 0.0005) u.put(e.getKey(), u.optDouble(e.getKey(), 0) + d);
                }
            }
            double total = 0;
            for (Iterator<String> it = u.keys(); it.hasNext(); ) total += u.optDouble(it.next(), 0);
            LocalTime t = LocalTime.now();
            day.getJSONArray("h").put(new JSONArray().put(t.getHour() * 60 + t.getMinute()).put(Math.round(total * 100) / 100.0));
            if (cap > 0) day.put("cap", cap);
            days.put(today, day);
            // Keep 8 days.
            LocalDate oldest = LocalDate.now().minusDays(7);
            for (Iterator<String> it = days.keys(); it.hasNext(); ) { String k = it.next(); try { if (LocalDate.parse(k).isBefore(oldest)) it.remove(); } catch (Exception e) { it.remove(); } }
            JSONObject lastNew = new JSONObject();
            for (Map.Entry<String, Double> e : cur.entrySet()) lastNew.put(e.getKey(), e.getValue());
            p.edit().putString("bt_last", lastNew.toString()).putString("bt_days", days.toString()).putLong("bt_at", now).putBoolean("bt_ok", true)
                    .putFloat("bt_cap", (float) (cap > 0 ? cap : p.getFloat("bt_cap", 5000))).apply();
        } catch (Exception ignored) {}
        return true;
    }

    static JSONObject days(Context c) {
        try { return new JSONObject(WidgetData.prefs(c).getString("bt_days", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    static double capacity(Context c) { return Math.max(1000, WidgetData.prefs(c).getFloat("bt_cap", 5000)); }

    /** mAh used on a day, all apps and the system together. */
    static double total(JSONObject day) {
        double t = 0;
        JSONObject u = day == null ? null : day.optJSONObject("u");
        for (Iterator<String> it = u == null ? null : u.keys(); it != null && it.hasNext(); ) t += u.optDouble(it.next(), 0);
        return t;
    }

    /** The day's running total by this minute of the day (for "vs yesterday by now"), or -1 when unknown. */
    static double byMinute(JSONObject day, int minute) {
        JSONArray h = day == null ? null : day.optJSONArray("h");
        double v = -1;
        for (int i = 0; h != null && i < h.length(); i++) { JSONArray x = h.optJSONArray(i); if (x != null && x.optInt(0) <= minute) v = x.optDouble(1); }
        return v;
    }

    /** "u0a350" → 10350; "1000" → 1000. */
    static int uidOf(String key) {
        try {
            if (key.startsWith("u")) {
                int a = key.indexOf('a'), i = key.indexOf('i');
                int user = Integer.parseInt(key.substring(1, a > 0 ? a : i));
                if (a > 0) return user * 100000 + 10000 + Integer.parseInt(key.substring(a + 1));
                return user * 100000 + 90000 + Integer.parseInt(key.substring(i + 1));   // isolated processes
            }
            return Integer.parseInt(key);
        } catch (Exception e) { return -1; }
    }

    /** [package (or ""), name] for a battery stats UID. */
    static String[] who(Context c, String key) {
        int uid = uidOf(key), app = uid % 100000;
        if (app < 10000) {
            String n;
            switch (app) {
                case 0: n = "Kernel"; break;
                case 1000: n = "Android system"; break;
                case 1001: n = "Phone & mobile network"; break;
                case 1002: n = "Bluetooth"; break;
                case 1010: n = "Wi-Fi"; break;
                case 1013: n = "Media"; break;
                case 1036: n = "System logs"; break;
                case 1041: n = "Audio"; break;
                case 1047: n = "Camera service"; break;
                case 2000: n = "Debugging (adb)"; break;
                default: n = "System (" + app + ")";
            }
            return new String[]{"", n};
        }
        PackageManager pm = c.getPackageManager();
        String[] pk = null;
        try { pk = pm.getPackagesForUid(uid); } catch (Exception ignored) {}
        if (pk == null || pk.length == 0) return new String[]{"", app >= 90000 ? "Isolated process" : "Removed app"};
        try { return new String[]{pk[0], String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(pk[0], 0)))}; }
        catch (Exception e) { return new String[]{pk[0], pk[0]}; }
    }
}
