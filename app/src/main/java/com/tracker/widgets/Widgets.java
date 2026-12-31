package com.tracker.widgets;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.text.SpannableStringBuilder;
import android.text.style.ForegroundColorSpan;
import android.text.style.StyleSpan;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.NumberFormat;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/** Builds each widget's view from the last downloaded data plus entries made on the phone that aren't applied yet. */
final class Widgets {
    private Widgets() {}

    static final String ACTION_REFRESH = "com.tracker.widgets.REFRESH";

    // Colors from the Tracker's dark theme.
    static final int INK = 0xFFE9EDF2, MUTED = 0xFF9AA4B1, SUNK = 0xFF2A313B, PRIMARY = 0xFFE6EAEF, ON_PRIMARY = 0xFF12161B;
    static final int OVERDUE_BG = 0xFF5C6662;

    /** Redraws every placed widget of every kind. */
    static void updateAll(Context c) { update(c); }

    /** Redraws the placed widget that has this id, and only its kind (a tap on a widget changes only that widget). */
    static void updateOf(Context c, int wid) {
        try {
            android.appwidget.AppWidgetProviderInfo info = AppWidgetManager.getInstance(c).getAppWidgetInfo(wid);
            if (info != null) { update(c, Class.forName(info.provider.getClassName())); return; }
        } catch (Exception ignored) {}
        update(c);
    }

    /** Redraws the placed widgets of these kinds (all kinds when none are given). Each kind skipped saves its work:
     *  screen time scans the whole day's app events and the calendar queries the phone, so a tap redraws only what it changed. */
    static void update(Context c, Class<?>... only) {
        Context a = c.getApplicationContext() == null ? c : c.getApplicationContext();
        if (Thread.currentThread() == drawer) { draw(a, only); return; }
        java.util.concurrent.Future<?> f = DRAW.submit(() -> {
            try { draw(a, only); } catch (Throwable t) { android.util.Log.w("TrackerWidgets", "update", t); }
        });
        // A background worker waits for it (Android may stop the app once the worker is done); the main thread never does.
        if (android.os.Looper.myLooper() != android.os.Looper.getMainLooper())
            try { f.get(60, java.util.concurrent.TimeUnit.SECONDS); } catch (Exception ignored) {}
    }

    private static volatile Thread drawer;
    /** Widgets are drawn one at a time on their own thread: a drawn widget (5.8) takes a moment, too long for the main thread. */
    static final java.util.concurrent.ExecutorService DRAW = java.util.concurrent.Executors.newSingleThreadExecutor(r -> {
        Thread t = new Thread(null, r, "widget-draw", 8 << 20);
        drawer = t;
        return t;
    });

    /** Each kind is drawn as a picture (ArtView); the older layouts below are there for when that fails or doesn't fit. */
    private static void draw(Context c, Class<?>... only) {
        java.util.Set<Class<?>> on = new java.util.HashSet<>(Arrays.asList(only));
        boolean all = on.isEmpty();
        AppWidgetManager m = AppWidgetManager.getInstance(c);
        Map<String, String> d = WidgetData.load(c);
        JSONObject w = WidgetData.w(c);
        if (all || on.contains(FoodWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, FoodWidget.class))) {
            if (ArtView.show(c, m, "health", id)) continue;
            m.updateAppWidget(id, food(c, d, w, id));
            String fs = foodSig(c, w, id), fk = "food_sig_" + id;   // reload the list only when it changed (keeps your scroll place)
            if (!fs.equals(WidgetData.prefs(c).getString(fk, ""))) {
                WidgetData.prefs(c).edit().putString(fk, fs).apply();
                m.notifyAppWidgetViewDataChanged(id, R.id.h_list);
            }
        }
        if (all || on.contains(MoneyWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, MoneyWidget.class))) {
            if (ArtView.show(c, m, "money", id)) continue;
            m.updateAppWidget(id, money(c, d, w, id));
            // Reload the cards only when what they show changed: a reload mid-swipe can jump or scatter the stack.
            String sig = moneySig(c, w, id), key = "acct_sig_" + id;
            if (!sig.equals(WidgetData.prefs(c).getString(key, ""))) {
                WidgetData.prefs(c).edit().putString(key, sig).apply();
                m.notifyAppWidgetViewDataChanged(id, R.id.mrec_list);
            }
        }
        if (all || on.contains(ScheduleWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, ScheduleWidget.class))) {
            if (ArtView.show(c, m, "schedule", id)) continue;
            m.updateAppWidget(id, schedule(c, d, w, id));
        }
        if (all || on.contains(SleepStudyWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, SleepStudyWidget.class))) {
            if (ArtView.show(c, m, "sleep", id)) continue;
            m.updateAppWidget(id, sleepStudy(c, d, w, id));
        }
        if (all || on.contains(DeadlinesWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, DeadlinesWidget.class))) {
            if (ArtView.show(c, m, "school", id)) continue;
            m.updateAppWidget(id, school(c, d, id));
            String ds = Integer.toHexString((String.valueOf(WidgetData.w(c).optJSONArray("a")) + "|" + scale(c, id)).hashCode()), dk = "due_sig_" + id;
            if (!ds.equals(WidgetData.prefs(c).getString(dk, ""))) {   // reload the list only when it changed (keeps your scroll place)
                WidgetData.prefs(c).edit().putString(dk, ds).apply();
                m.notifyAppWidgetViewDataChanged(id, R.id.due_list);
            }
        }
        if (all || on.contains(WeatherWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, WeatherWidget.class)))
            if (!ArtView.show(c, m, "weather", id)) m.updateAppWidget(id, Extras.weather(c, id));
        if (all || on.contains(ScreenTimeWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, ScreenTimeWidget.class))) {
            if (ArtView.show(c, m, "screen", id)) continue;
            m.updateAppWidget(id, Extras.screen(c, id));
            String ss = Integer.toHexString((WidgetData.prefs(c).getString("sc_rows_" + id, "") + "|" + scale(c, id)).hashCode()), sk = "sc_sig_" + id;
            if (!ss.equals(WidgetData.prefs(c).getString(sk, ""))) {   // reload the app list only when it changed (keeps your scroll place)
                WidgetData.prefs(c).edit().putString(sk, ss).apply();
                m.notifyAppWidgetViewDataChanged(id, R.id.sc_list);
            }
        }
        if (all || on.contains(CalendarWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, CalendarWidget.class))) {
            if (ArtView.show(c, m, "calendar", id)) continue;
            m.updateAppWidget(id, Extras.calendar(c, id));
            String cs = Integer.toHexString((WidgetData.prefs(c).getString("cal_rows_" + id, "") + "|" + scale(c, id)).hashCode()), ck = "cal_sig_" + id;
            if (!cs.equals(WidgetData.prefs(c).getString(ck, ""))) {   // reload the list only when it changed (keeps your scroll place)
                WidgetData.prefs(c).edit().putString(ck, cs).apply();
                m.notifyAppWidgetViewDataChanged(id, R.id.cal_list);
            }
        }
        if (all || on.contains(InboxWidget.class)) for (int id : m.getAppWidgetIds(new ComponentName(c, InboxWidget.class))) {
            if (ArtView.show(c, m, "inbox", id)) continue;
            m.updateAppWidget(id, inbox(c, d, id));
            m.notifyAppWidgetViewDataChanged(id, R.id.inbox_list);
        }
    }

    /** What the Money cards show: the accounts, entries still waiting, and the widget's size. */
    private static String moneySig(Context c, JSONObject w, int id) {
        JSONObject mo = w.optJSONObject("m");
        StringBuilder s = new StringBuilder(mo == null ? "" : String.valueOf(mo.has("feed") ? mo.optJSONArray("feed") : mo.optJSONArray("acc")));
        for (JSONObject e : Phone.pendingOf(c, "money")) s.append('|').append(e.optString("id"));
        s.append('|').append(scale(c, id));
        return Integer.toHexString(s.toString().hashCode()) + ":" + s.length();
    }

    /** What the food list shows: today's foods, recent foods, entries still waiting, and the widget's size. */
    private static String foodSig(Context c, JSONObject w, int id) {
        JSONObject h = w.optJSONObject("h");
        StringBuilder s = new StringBuilder(h == null ? "" : String.valueOf(h.optJSONArray("foods")) + (h.has("common") ? h.optJSONArray("common") : h.optJSONArray("recent")));
        for (JSONObject e : Phone.pendingOf(c, "food")) s.append('|').append(e.optString("id"));
        for (JSONObject e : Phone.pendingOf(c, "photo")) s.append('|').append(e.optString("id"));
        s.append('|').append(scale(c, id));
        return Integer.toHexString(s.toString().hashCode()) + ":" + s.length();
    }

    // ---------- Health ----------

    static RemoteViews food(Context c, Map<String, String> d, JSONObject w, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_food);
        common(c, v, d, "#health", FoodWidget.class);
        float k = scale(c, wid);
        title(v, k);
        JSONObject h = w.optJSONObject("h");
        // The Tracker's food bars (blue on the way, green on target, orange over) and water.
        Double kcal = h != null ? opt(h, "kcal") : num(d.get("kcal")), kcalT = h != null ? opt(h, "kcalT") : num(d.get("kcal_target"));
        Double p = h != null ? opt(h, "p") : num(d.get("protein")), pT = h != null ? opt(h, "pT") : num(d.get("protein_target"));
        Double cb = h != null ? opt(h, "c") : null, cT = h != null ? opt(h, "cT") : null, f = h != null ? opt(h, "f") : null, fT = h != null ? opt(h, "fT") : null;
        Double water = h != null ? opt(h, "water") : num(d.get("water_oz")), waterG = h != null ? opt(h, "waterG") : num(d.get("water_goal_oz"));
        double addW = Phone.pendingWater(c);
        if (addW > 0) water = (water == null ? 0 : water) + addW;
        // Tracker v164 and newer: drunk today against the day's goal. Before that, what was taken away came off both.
        double lost = h != null && !h.has("waterNow") ? h.optDouble("waterL", 0) : 0;
        if (lost > 0 && waterG != null) { water = (water == null ? 0 : water) - lost; waterG -= lost; }
        // Foods added again from the widget count right away (their numbers are known).
        for (JSONObject e : Phone.pendingOf(c, "food")) if (e.has("kcal")) {
            kcal = (kcal == null ? 0 : kcal) + e.optDouble("kcal", 0);
            p = (p == null ? 0 : p) + e.optDouble("p", 0);
            cb = (cb == null ? 0 : cb) + e.optDouble("c", 0);
            f = (f == null ? 0 : f) + e.optDouble("f", 0);
        }
        v.removeAllViews(R.id.h_bars);
        v.addView(R.id.h_bars, Pages.row(c, hbar("Calories", kcal, kcalT, "kcal", "kcal"), k));
        v.addView(R.id.h_bars, Pages.row(c, hbar("Protein", p, pT, "g", "p"), k));
        v.addView(R.id.h_bars, Pages.row(c, hbar("Carbs", cb, cT, "g", "c"), k));
        v.addView(R.id.h_bars, Pages.row(c, hbar("Fat", f, fT, "g", "f"), k));
        v.addView(R.id.h_bars, Pages.row(c, hbar("Water", water, waterG, "oz", "w"), k));
        // Caffeine against the daily limit (400 mg), like the Food tab: green under 75%, orange near, red over.
        Double caf = h != null ? opt(h, "caf") : num(d.get("caffeine_mg")), cafL = h != null && h.has("cafL") ? opt(h, "cafL") : Double.valueOf(400);
        v.addView(R.id.h_bars, Pages.row(c, hbar("Caffeine", caf == null ? Double.valueOf(0) : caf, cafL, "mg", "caf"), k));
        String left = "";
        if (kcal != null && kcalT != null && kcalT > 0)
            left = kcal < kcalT ? fmt(kcalT - kcal) + " kcal and " + fmt(Math.max(0, (pT == null ? 0 : pT) - (p == null ? 0 : p))) + " g protein left" : "Calorie target reached";
        v.setTextViewText(R.id.h_left, left);
        v.setViewVisibility(R.id.h_left, left.isEmpty() ? View.GONE : View.VISIBLE);
        ts(v, R.id.h_left, 11.5f, k);
        ts(v, R.id.h_food_h, 12, k);
        // Today's food and, under it, the foods logged most, each with its score and ＋ to add it again (ListService kind "foods").
        list(c, v, wid, R.id.h_list, R.id.h_empty, "foods");
        // Water in parts of your bottle (the size set in the Tracker).
        int bottle = h != null ? h.optInt("bottle", 40) : 40;
        if (bottle <= 0) bottle = 40;
        v.setOnClickPendingIntent(R.id.btn_w1, act(c, "water", "oz", fmt1(bottle / 4.0)));
        v.setOnClickPendingIntent(R.id.btn_w2, act(c, "water", "oz", fmt1(bottle / 2.0)));
        v.setOnClickPendingIntent(R.id.btn_w3, act(c, "water", "oz", String.valueOf(bottle)));
        // Vitamins in the morning and creatine at night, checked apart (Tracker version 93+; older data has one "supps").
        boolean both = "yes".equals(h != null ? h.optString("supps") : d.get("supplements"));
        boolean vit = h != null && h.has("vit") ? h.optInt("vit") == 1 : both, cr = h != null && h.has("cr") ? h.optInt("cr") == 1 : both;
        // Centrum Men and vitamin D are checked apart since Tracker version 143; this small button checks both.
        boolean vd = h == null || !h.has("vd") || h.optInt("vd") == 1;
        Boolean pv = Phone.pendingSupps(c, "mv"), pd = Phone.pendingSupps(c, "vd"), pc = Phone.pendingSupps(c, "cr");
        vit = (pv != null ? pv : vit) && (pd != null ? pd : vd);
        if (pc != null) cr = pc;
        v.setTextViewText(R.id.btn_supps, vit ? "✓ Vitamins" : "Vitamins");
        v.setTextColor(R.id.btn_supps, vit ? 0xFF55B981 : MUTED);
        v.setOnClickPendingIntent(R.id.btn_supps, supp(c, "vit", !vit));
        // Missed last night (Tracker 97+): 15 g today makes it up and keeps the creatine streak. crM = [missed day, streak kept, made up 0/1].
        JSONArray crM = h != null ? h.optJSONArray("crM") : null;
        boolean made = crM != null && crM.optInt(2) == 1;
        Boolean p15 = Phone.pendingSupps(c, "cr15");
        if (p15 != null) { made = p15; if (p15) cr = true; }
        if (crM != null && !made) {
            v.setTextViewText(R.id.btn_cr, (cr ? "✓ Creatine → " : "Creatine ") + "15 g");
            v.setTextColor(R.id.btn_cr, 0xFFF0A040);
            v.setOnClickPendingIntent(R.id.btn_cr, supp(c, "cr15", true));
        } else {
            v.setTextViewText(R.id.btn_cr, cr ? (made ? "✓ Creatine 15 g" : "✓ Creatine") : "Creatine");
            v.setTextColor(R.id.btn_cr, cr ? 0xFF55B981 : MUTED);
            v.setOnClickPendingIntent(R.id.btn_cr, supp(c, "cr", !cr));
        }
        v.setOnClickPendingIntent(R.id.btn_food, entry(c, "food", null, false));
        v.setOnClickPendingIntent(R.id.btn_cam, entry(c, "food", null, true));
        return v;
    }

    /** A food bar row: ["bar", label, "1,820 / 3,330 kcal", pct, color] with the Food tab's color rules. */
    private static JSONArray hbar(String label, Double a, Double t, String unit, String kind) {
        double v = a == null ? 0 : a, pct = t != null && t > 0 ? v / t * 100 : 0;
        String col = kind.equals("caf") ? (pct > 100 ? "r" : pct > 75 ? "o" : "g") : kind.equals("w") ? (pct >= 100 ? "g" : "w") : t == null || t <= 0 ? "b"
                : kind.equals("kcal") ? (pct > 105 ? "o" : pct >= 90 ? "g" : "b") : kind.equals("p") ? (pct >= 100 ? "g" : "b") : (pct > 115 ? "o" : pct >= 90 ? "g" : "b");
        return new JSONArray().put("bar").put(label).put((a == null ? "–" : fmt(v)) + (t != null && t > 0 ? " / " + fmt(t) : "") + " " + unit)
                .put((int) Math.max(0, Math.min(100, Math.round(pct)))).put(col);
    }

    /** A food's score from the Tracker (−7…+7): its color, chip background and word, as on the Food tab. */
    static int scoreColor(int s) { return s >= 4 ? 0xFF55B981 : s >= 1 ? 0xFF1BAF7A : s == 0 ? MUTED : s >= -2 ? 0xFFF0A040 : s >= -4 ? 0xFFF0835C : 0xFFF07070; }
    static int scoreChip(int s) {
        return s >= 7 ? R.drawable.chip_best : s >= 6 ? R.drawable.chip_top : s >= 4 ? R.drawable.chip_good : s >= 1 ? R.drawable.chip_teal : s == 0 ? R.drawable.chip_gray
                : s >= -2 ? R.drawable.chip_orange : s >= -4 ? R.drawable.chip_redor : s >= -5 ? R.drawable.chip_bad : s >= -6 ? R.drawable.chip_terr : R.drawable.chip_worst;
    }
    static String scoreWord(int s) {
        return s >= 7 ? "Best" : s >= 6 ? "Top" : s >= 4 ? "Great" : s >= 2 ? "Good" : s >= 1 ? "Slightly good" : s == 0 ? "Neutral"
                : s >= -2 ? "Slightly harmful" : s >= -4 ? "Harmful" : s >= -5 ? "Very harmful" : s >= -6 ? "Terrible" : "Worst";
    }

    /** One food: [name, kcal, "HH:MM", protein, carbs, fat, serving, source, score] (the score is item 10 in rows the list builds). */
    static RemoteViews foodCard(Context c, JSONArray x, float k) {
        RemoteViews r = new RemoteViews(c.getPackageName(), R.layout.item_food_card);
        String at = x.optString(2), t = "";
        if (at.matches("\\d{1,2}:\\d{2}")) { String[] q = at.split(":"); t = clock(Integer.parseInt(q[0]) * 60 + Integer.parseInt(q[1])).replace(" AM", "a").replace(" PM", "p"); }
        r.setTextViewText(R.id.fc_time, t);
        r.setViewVisibility(R.id.fc_time, t.isEmpty() ? View.GONE : View.VISIBLE);
        r.setTextViewText(R.id.fc_name, x.optString(0));
        int kc = x.optInt(1, -1);
        r.setTextViewText(R.id.fc_kcal, kc >= 0 ? fmt(kc) : "");
        String src = x.optString(7), badge = src.equals("photo") ? "📷 " : src.equals("receipt") ? "🧾 " : src.equals("label") ? "🏷 " : src.equals("email") ? "✉ " : "";
        Object s8 = x.opt(8), so = s8 instanceof Number ? s8 : x.opt(9);
        SpannableStringBuilder sv = new SpannableStringBuilder();
        if (so instanceof Number) {
            int sc = ((Number) so).intValue();
            r.setTextViewText(R.id.fc_score, (sc >= 7 ? "★ " : sc <= -7 ? "✖ " : "") + (sc > 0 ? "+" : sc < 0 ? "−" : "") + Math.abs(sc));
            r.setTextColor(R.id.fc_score, scoreColor(sc));
            r.setInt(R.id.fc_score, "setBackgroundResource", scoreChip(sc));
            r.setViewVisibility(R.id.fc_score, View.VISIBLE);
            r.setTextViewTextSize(R.id.fc_score, android.util.TypedValue.COMPLEX_UNIT_SP, 10.5f * k);
            sv.append(scoreWord(sc));
            sv.setSpan(new ForegroundColorSpan(scoreColor(sc)), 0, sv.length(), 0);
            sv.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), 0, sv.length(), 0);
        } else r.setViewVisibility(R.id.fc_score, View.GONE);
        String serving = badge + x.optString(6);
        if (sv.length() > 0 && !serving.trim().isEmpty()) sv.append("  ·  ");
        sv.append(serving);
        r.setTextViewText(R.id.fc_serving, sv);
        SpannableStringBuilder m = new SpannableStringBuilder();
        if (x.optInt(3, -1) >= 0) macros(m, x.optInt(3), x.optInt(4), x.optInt(5));
        r.setTextViewText(R.id.fc_macros, m);
        r.setTextViewTextSize(R.id.fc_time, android.util.TypedValue.COMPLEX_UNIT_SP, 11 * k);
        r.setTextViewTextSize(R.id.fc_name, android.util.TypedValue.COMPLEX_UNIT_SP, 12.5f * k);
        r.setTextViewTextSize(R.id.fc_kcal, android.util.TypedValue.COMPLEX_UNIT_SP, 15 * k);
        r.setTextViewTextSize(R.id.fc_serving, android.util.TypedValue.COMPLEX_UNIT_SP, 10.5f * k);
        r.setTextViewTextSize(R.id.fc_macros, android.util.TypedValue.COMPLEX_UNIT_SP, 10.5f * k);
        return r;
    }

    /** "P 20  C 55  F 22" in the Tracker's protein blue, carb yellow and fat pink. */
    private static void macros(SpannableStringBuilder b, int p, int cb, int f) {
        String[][] parts = {{"P " + p, "#6B9CEC"}, {"C " + cb, "#E8BD34"}, {"F " + f, "#EE77AE"}};
        for (int i = 0; i < 3; i++) {
            if (i > 0) b.append("  ");
            int s0 = b.length();
            b.append(parts[i][0]);
            b.setSpan(new ForegroundColorSpan(android.graphics.Color.parseColor(parts[i][1])), s0, b.length(), 0);
            b.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), s0, b.length(), 0);
        }
    }

    /** "8:05a  2 eggs and toast  320 · 18 g P" */
    static CharSequence logLine(String at, String name, int kcal, int p) {
        SpannableStringBuilder b = new SpannableStringBuilder();
        String t = "";
        if (at != null && at.matches("\\d{1,2}:\\d{2}")) { String[] q = at.split(":"); t = clock(Integer.parseInt(q[0]) * 60 + Integer.parseInt(q[1])).replace(" AM", "a").replace(" PM", "p"); }
        if (!t.isEmpty()) { b.append(t).append("  "); b.setSpan(new ForegroundColorSpan(MUTED), 0, b.length(), 0); }
        b.append(name);
        if (kcal >= 0) {
            b.append("  ");
            int s1 = b.length();
            b.append(fmt(kcal));
            b.setSpan(new ForegroundColorSpan(0xFFF0A040), s1, b.length(), 0);
            b.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), s1, b.length(), 0);
        }
        if (p > 0) {
            int s2 = b.length();
            b.append(" · ").append(String.valueOf(p)).append(" g P");
            b.setSpan(new ForegroundColorSpan(0xFF6B9CEC), s2, b.length(), 0);
        }
        return b;
    }

    // ---------- Money ----------

    static final List<String> SPEND = Arrays.asList("Food", "Supplies", "Gifts", "Fun", "Bill");

    /** Money (reworked in 4.1, my choices 2026-12-03): Checking, Savings and Cash as three rows, each with its change since
     *  the 1st and a labeled bar (Checking: room above your minimum, with Mom's and Dad's card spending under it; Savings:
     *  toward your goal; Cash: cash spent this month). Then this month's spending vs the same day last month, one scrolling
     *  list of recent entries (ListService kind "mrec"), and Spent / Got / receipt. */
    static RemoteViews money(Context c, Map<String, String> d, JSONObject w, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_money);
        common(c, v, d, "#money", MoneyWidget.class);
        float k = scale(c, wid);
        title(v, k);
        JSONObject m = w.optJSONObject("m");
        JSONArray acc = m != null ? m.optJSONArray("acc") : null;
        // This month's spending, plus what's waiting from the phone (by card too).
        Double spent = m != null ? opt(m, "spent") : num(d.get("month_spent"));
        double pMom = 0, pDad = 0, pCash = 0;
        for (JSONObject e : Phone.pendingOf(c, "money"))
            if ("out".equals(e.optString("dir")) && SPEND.contains(e.optString("type"))) {
                double a = e.optDouble("amount", 0);
                spent = (spent == null ? 0 : spent) + a;
                String cd = e.optString("card");
                if ("Mom".equals(cd)) pMom += a; else if ("Dad".equals(cd)) pDad += a; else if ("Cash".equals(cd)) pCash += a;
            }
        double total = spent == null ? 0 : spent;
        JSONObject cs = m != null ? m.optJSONObject("cardSpend") : null;
        v.removeAllViews(R.id.acct_rows);
        int shown = 0;
        for (int i = 0; acc != null && i < acc.length(); i++) {
            JSONObject a = acc.optJSONObject(i);
            if (a == null) continue;
            String key = a.optString("k");
            RemoteViews r = new RemoteViews(c.getPackageName(), R.layout.row_acct);
            r.setTextViewText(R.id.ra_name, a.optString("name").toUpperCase(Locale.US));
            r.setTextColor(R.id.ra_name, acctColor(key));
            boolean has = a.has("bal") && !a.isNull("bal");
            double pend = pendingEffect(c, key), bal = a.optDouble("bal", 0) + pend;
            r.setTextViewText(R.id.ra_bal, has ? (pend != 0 ? "≈ " : "") + dollars(bal) : "–");
            // How the balance moved since the 1st (Tracker 95+).
            if (has && a.has("chg")) {
                double chg = a.optDouble("chg", 0) + pend, base = bal - chg;
                changeChip(r, R.id.ra_chg, chg, base > 0 ? chg / base * 100 : null, chg >= 0, true, null, k);
            }
            int bar = -1, pc = 0;
            CharSequence lbl = "";
            if (key.equals("checking") && has) {
                double min = a.optDouble("min", 0), buf = a.optDouble("buffer", 0), room = bal - min;
                String st = room < 0 ? "under" : room <= buf ? "close" : "ok";
                bar = st.equals("under") ? R.id.ra_bar_r : st.equals("close") ? R.id.ra_bar_a : R.id.ra_bar_g;
                r.setTextColor(R.id.ra_bal, st.equals("under") ? 0xFFF07070 : st.equals("close") ? 0xFFF0A040 : 0xFF55B981);
                // Full at $200 above your minimum, or twice your minimum if that's more.
                pc = room <= 0 ? 0 : (int) Math.round(Math.min(1, room / Math.max(min * 2, 200)) * 100);
                lbl = room < 0 ? dollars(-room) + " below your " + whole(min) + " min" : whole(room) + " above your " + whole(min) + " min";
                // Mom's and Dad's cards: spent on each this month (the bar is its share of all spending), vs the same day last month.
                for (String who : new String[]{"Mom", "Dad"}) {
                    JSONArray x = cs != null ? cs.optJSONArray(who) : null;
                    double cur = (x != null ? x.optDouble(0, 0) : 0) + (who.equals("Mom") ? pMom : pDad), prev = x != null ? x.optDouble(1, 0) : 0;
                    r.addView(R.id.ra_subs, subRow(c, who + " card", cur, prev, total, who.equals("Mom") ? R.id.rs_bar_p : R.id.rs_bar_b, k));
                }
            } else if (key.equals("savings") && has) {
                double goal = a.optDouble("goal", 0);
                if (goal > 0) {
                    bar = R.id.ra_bar_b;
                    pc = (int) Math.round(Math.max(0, Math.min(1, bal / goal)) * 100);
                    lbl = Math.round(Math.max(0, bal / goal * 100)) + "% of " + whole(goal) + " goal";
                }
            } else if (key.equals("cash") && has) {
                if (bal < 0) r.setTextColor(R.id.ra_bal, 0xFFF07070);
                double cur = a.optDouble("spent", 0) + pCash, prev = a.optDouble("spentPrev", 0);
                bar = R.id.ra_bar_y;
                pc = total > 0 ? (int) Math.round(Math.min(1, cur / total) * 100) : 0;
                SpannableStringBuilder b = new SpannableStringBuilder(whole(cur) + " spent this month");
                String ch = spendChange(cur, prev, false, null);
                if (!ch.isEmpty()) {
                    b.append("  ");
                    int s0 = b.length();
                    b.append(ch);
                    b.setSpan(new ForegroundColorSpan(cur - prev <= 0 ? 0xFF55B981 : 0xFFF07070), s0, b.length(), 0);
                    b.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), s0, b.length(), 0);
                }
                lbl = b;
            } else if (!has) lbl = a.optString("note");
            for (int id : new int[]{R.id.ra_bar_g, R.id.ra_bar_a, R.id.ra_bar_r, R.id.ra_bar_b, R.id.ra_bar_y}) r.setViewVisibility(id, id == bar ? View.VISIBLE : View.GONE);
            if (bar != -1) r.setProgressBar(bar, 100, pc, false);
            r.setTextViewText(R.id.ra_lbl, lbl);
            r.setViewVisibility(R.id.ra_barrow, bar == -1 && lbl.length() == 0 ? View.GONE : View.VISIBLE);
            ts(r, R.id.ra_name, 13, k);
            ts(r, R.id.ra_bal, 18, k);
            ts(r, R.id.ra_lbl, 11, k);
            v.addView(R.id.acct_rows, r);
            shown++;
        }
        v.setViewVisibility(R.id.acct_empty, shown == 0 ? View.VISIBLE : View.GONE);
        // This month's spending vs the same day last month (less is green).
        v.setTextViewText(R.id.spent_val, spent == null ? "–" : dollars(spent));
        if (m != null && m.has("spentPrev")) {
            String pm = m.optString("prevMonth");
            String mon = pm.length() >= 7 ? java.time.Month.of(Integer.parseInt(pm.substring(5, 7))).getDisplayName(java.time.format.TextStyle.SHORT, Locale.US) : "last month";
            double prev = m.optDouble("spentPrev", 0), diff = total - prev;
            if (total > 0 || prev > 0) {
                v.setTextViewText(R.id.spent_chg, spendChange(total, prev, true, mon));
                chipStyle(v, R.id.spent_chg, diff <= 0, k);
            }
        }
        ts(v, R.id.spent_h, 12, k);
        ts(v, R.id.spent_val, 15, k);
        ts(v, R.id.mrec_h, 12, k);
        list(c, v, wid, R.id.mrec_list, R.id.mrec_empty, "mrec");
        v.setOnClickPendingIntent(R.id.btn_out, entry(c, "money", "out", false));
        v.setOnClickPendingIntent(R.id.btn_in, entry(c, "money", "in", false));
        v.setOnClickPendingIntent(R.id.btn_cam, entry(c, "money", "out", true));
        return v;
    }

    /** "$1,240" (whole dollars, for labels). */
    static String whole(double x) { return (x < 0 ? "-$" : "$") + String.format(Locale.US, "%,.0f", Math.abs(x)); }

    /** A ▲/▼ chip: the dollars and percent a balance moved. Green when it's good for you. */
    private static void changeChip(RemoteViews r, int id, double chg, Double pct, boolean good, boolean withAmt, String vs, float k) {
        String t = Math.abs(chg) < 0.005 ? "– no change" : (chg > 0 ? "▲ " : "▼ ") + dollars(Math.abs(chg)).replace("-", "")
                + (pct == null ? "" : String.format(Locale.US, " (%s%.1f%%)", chg >= 0 ? "+" : "−", Math.abs(pct)));
        r.setTextViewText(id, t);
        if (Math.abs(chg) < 0.005) { r.setTextColor(id, MUTED); r.setInt(id, "setBackgroundResource", R.drawable.chip_gray); r.setViewVisibility(id, View.VISIBLE); ts(r, id, 10.5f, k); }
        else chipStyle(r, id, good, k);
    }

    private static void chipStyle(RemoteViews r, int id, boolean good, float k) {
        r.setTextColor(id, good ? 0xFF55B981 : 0xFFF07070);
        r.setInt(id, "setBackgroundResource", good ? R.drawable.chip_good : R.drawable.chip_bad);
        r.setViewVisibility(id, View.VISIBLE);
        ts(r, id, 10.5f, k);
    }

    /** Spending now vs the same day last month: "▼ $96 vs Nov (−14%)", or short "▼ 31%". Empty when both are 0. */
    private static String spendChange(double cur, double prev, boolean withAmt, String vs) {
        if (cur < 0.005 && prev < 0.005) return "";
        double diff = cur - prev;
        String arrow = Math.abs(diff) < 0.005 ? "–" : diff > 0 ? "▲" : "▼";
        String pct = prev > 0 ? String.format(Locale.US, "%s%.0f%%", diff >= 0 ? "+" : "−", Math.abs(diff / prev * 100)) : null;
        if (withAmt) return arrow + " " + whole(Math.abs(diff)) + (vs == null ? "" : " vs " + vs) + (pct == null ? "" : " (" + pct + ")");
        return arrow + " " + (pct != null ? pct.substring(1) : "new");
    }

    /** One card under Checking: name, a bar of its share of this month's spending, the amount and its change. */
    private static RemoteViews subRow(Context c, String name, double cur, double prev, double total, int barId, float k) {
        RemoteViews s = new RemoteViews(c.getPackageName(), R.layout.row_sub);
        s.setTextViewText(R.id.rs_name, name);
        s.setTextViewText(R.id.rs_val, whole(cur));
        for (int id : new int[]{R.id.rs_bar_p, R.id.rs_bar_b}) s.setViewVisibility(id, id == barId ? View.VISIBLE : View.GONE);
        s.setProgressBar(barId, 100, total > 0 ? (int) Math.round(Math.min(1, cur / total) * 100) : 0, false);
        String ch = spendChange(cur, prev, false, null);
        if (!ch.isEmpty()) { s.setTextViewText(R.id.rs_chg, ch); chipStyle(s, R.id.rs_chg, cur - prev <= 0, k); }
        ts(s, R.id.rs_name, 11, k);
        ts(s, R.id.rs_val, 11.5f, k);
        return s;
    }

    static int acctColor(String key) { return key.equals("savings") ? 0xFF6B9CEC : key.equals("cash") ? 0xFFE8BD34 : 0xFF55B981; }

    private static double pendingEffect(Context c, String key) {
        double sum = 0;
        for (JSONObject e : Phone.pendingOf(c, "money")) sum += ListService.Factory.effect(key, e.optString("dir"), e.optString("type"), e.optString("card"), e.optDouble("amount", 0));
        return sum;
    }

    // ---------- Schedule: Aarian and Miranda side by side ----------

    static RemoteViews schedule(Context c, Map<String, String> d, JSONObject w, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_schedule);
        common(c, v, d, "#schedule", ScheduleWidget.class);
        float k = scale(c, wid);
        title(v, k);
        JSONObject s = w.optJSONObject("s");
        LocalDate today = LocalDate.now();
        v.setTextViewText(R.id.title_text, s != null && !today.toString().equals(s.optString("date")) ? "SCHEDULE · OPEN THE TRACKER" : "SCHEDULE");
        // The day (‹ › for the rest of the week, tap the date for today), drawn on the time grid.
        JSONArray days = s != null ? s.optJSONArray("days") : null;
        int count = 1 + (days == null ? 0 : days.length()), off = Math.min(count - 1, dayOffset(c, wid));
        JSONObject day = off == 0 || days == null ? s : days.optJSONObject(off - 1);
        LocalDate date;
        try { date = LocalDate.parse(day.optString("date")); } catch (Exception e) { date = today.plusDays(off); }
        String dn = off == 0 ? "TODAY" : off == 1 ? "TOMORROW" : date.format(DateTimeFormatter.ofPattern("EEEE", Locale.US)).toUpperCase(Locale.US);
        v.setTextViewText(R.id.day_title, dn + " · " + date.format(DateTimeFormatter.ofPattern("EEE M/d", Locale.US)).toUpperCase(Locale.US));
        ts(v, R.id.day_title, 13.5f, k);
        String ws = String.valueOf(wid);
        Pages.click(c, v, R.id.day_prev, "op", "day", "wid", ws, "to", String.valueOf((off - 1 + count) % count));
        Pages.click(c, v, R.id.day_next, "op", "day", "wid", ws, "to", String.valueOf((off + 1) % count));
        Pages.click(c, v, R.id.day_title, "op", "day", "wid", ws, "to", "0");
        int nowMin = LocalTime.now().getHour() * 60 + LocalTime.now().getMinute();
        // Just the two days side by side, all 24 hours (the now cards and the sleep/study bar moved out, 4.2).
        int[] sz = sizeDp(c, wid);
        float h = Math.max(150, sz[1] - (26 + 28 + 18 + 12) * k - 30);
        if (day != null) Grid.build(c, v, day.optJSONArray("me"), day.optJSONArray("mi"), off == 0 ? nowMin : -1, Math.max(150, sz[0] - 26), h, k);
        return v;
    }

    // ---------- Sleep & Study ----------

    static final int SLEEP = 0xFFA78BF0, STUDY = 0xFF3EC2AC;

    /** Sleep (last night, 7 nights against 8 hours, Going to bed / Woke up) over study (today, this week by class,
     *  7 days, Start / Done studying). Made to stack with Schedule as a second page (4.2). */
    static RemoteViews sleepStudy(Context c, Map<String, String> d, JSONObject w, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_sleepstudy);
        common(c, v, d, "#schedule", SleepStudyWidget.class);
        float k = scale(c, wid);
        title(v, k);
        JSONObject s = w.optJSONObject("s"), sl = s != null ? s.optJSONObject("sl") : null, st = s != null ? s.optJSONObject("st") : null;
        int[] sz = sizeDp(c, wid);
        JSONArray cls = st != null ? st.optJSONArray("cls") : null;
        int nCls = cls == null ? 0 : Math.min(3, cls.length());
        // Room left for the two bar charts once the text and buttons are placed (kept a little short so nothing clips).
        float bars = Math.max(30, (sz[1] - (26 + 22 + 2 * (24 + 18 + 44 + 16 + 14) + nCls * 18 + 18) * k) * 0.85f);
        float slArea = bars * 0.55f - 22, stArea = bars * 0.45f - 22;

        // Sleep
        List<JSONObject> ps = Phone.pendingOf(c, "sleep");
        boolean inBed = !ps.isEmpty() ? "bed".equals(ps.get(ps.size() - 1).optString("do")) : sl != null && !sl.optString("open").isEmpty();
        JSONArray last = sl != null ? sl.optJSONArray("last") : null;
        if (inBed) {
            String since = !ps.isEmpty() ? hmLabel(ps.get(ps.size() - 1).optString("hm")) + " ⏳" : sl.optString("open");
            v.setTextViewText(R.id.sl_text, "😴 In bed since " + since);
            v.setTextViewText(R.id.sl_sub, "Tap Woke up when you get up");
        } else {
            v.setTextViewText(R.id.sl_text, last != null ? "😴 " + hm(last.optInt(0)) + " last night" : "😴 No sleep logged yet");
            v.setTextViewText(R.id.sl_sub, last != null ? "Asleep " + last.optString(1) + " · up " + last.optString(2) : "Log a night with Going to bed");
        }
        v.setTextViewText(R.id.sl_side, sl != null && !sl.isNull("avg") ? "avg " + hm(sl.optInt("avg")) : "");
        v.setTextViewText(R.id.btn_sleep, inBed ? "☀  Woke up" : "🌙  Going to bed");
        v.setOnClickPendingIntent(R.id.btn_sleep, act(c, "sleep", "do", inBed ? "wake" : "bed"));
        v.removeAllViews(R.id.sl_bars);
        JSONArray wk = sl != null ? sl.optJSONArray("wk") : null;
        if (android.os.Build.VERSION.SDK_INT >= 31 && wk != null && wk.length() > 0) {
            for (int i = 0; i < wk.length(); i++) {
                JSONArray n = wk.optJSONArray(i);
                int m = n == null ? 0 : n.optInt(1);
                int col = m >= 420 ? SLEEP : m >= 360 ? 0xFFE8A23E : 0xFFE77E66;   // 7 h+, 6–7 h, under 6 h
                v.addView(R.id.sl_bars, ssCol(c, m, 600, 480, slArea, col, i == wk.length() - 1, n == null ? "" : n.optString(0),
                        m > 0 ? String.format(Locale.US, "%.1f", m / 60.0) : "", k));
            }
        } else v.setViewVisibility(R.id.sl_bars, View.GONE);

        // Study
        List<JSONObject> pt = Phone.pendingOf(c, "study");
        boolean studying = !pt.isEmpty() ? "start".equals(pt.get(pt.size() - 1).optString("do")) : st != null && !st.optString("open").isEmpty();
        if (studying) {
            String what = st != null ? st.optString("what") : "";
            String since = !pt.isEmpty() ? hmLabel(pt.get(pt.size() - 1).optString("hm")) + " ⏳" : st.optString("open");
            v.setTextViewText(R.id.st_text, "📚 Studying" + (what.isEmpty() ? "" : " " + what));
            v.setTextViewText(R.id.st_sub, "since " + since);
            v.setViewVisibility(R.id.st_sub, View.VISIBLE);
        } else {
            v.setTextViewText(R.id.st_text, "📚 " + hm(st != null ? st.optInt("today") : 0) + " today");
            v.setViewVisibility(R.id.st_sub, View.GONE);
        }
        v.setTextViewText(R.id.st_side, hm(st != null ? st.optInt("week") : 0) + " this week");
        v.setTextViewText(R.id.btn_study, studying ? "■  Done studying" : "▶  Start studying");
        if (studying) v.setOnClickPendingIntent(R.id.btn_study, entry(c, "study", null, false));
        else v.setOnClickPendingIntent(R.id.btn_study, entry(c, "studystart", null, false));   // pick the class and assignment first
        v.removeAllViews(R.id.st_cls);
        int top = nCls > 0 ? Math.max(1, cls.optJSONArray(0).optInt(1)) : 1;
        for (int i = 0; i < nCls; i++) {
            JSONArray x = cls.optJSONArray(i);
            if (x == null) continue;
            RemoteViews r = new RemoteViews(c.getPackageName(), R.layout.row_cls);
            r.setTextViewText(R.id.rc_name, x.optString(0));
            r.setProgressBar(R.id.rc_bar, 100, Math.max(3, Math.round(x.optInt(1) * 100f / top)), false);
            r.setTextViewText(R.id.rc_val, hm(x.optInt(1)));
            r.setTextViewTextSize(R.id.rc_name, android.util.TypedValue.COMPLEX_UNIT_SP, 11.5f * k);
            r.setTextViewTextSize(R.id.rc_val, android.util.TypedValue.COMPLEX_UNIT_SP, 11 * k);
            v.addView(R.id.st_cls, r);
        }
        v.removeAllViews(R.id.st_bars);
        JSONArray days = st != null ? st.optJSONArray("days") : null;
        if (android.os.Build.VERSION.SDK_INT >= 31 && days != null && days.length() > 0) {
            int max = 60;
            for (int i = 0; i < days.length(); i++) { JSONArray x = days.optJSONArray(i); if (x != null) max = Math.max(max, x.optInt(1)); }
            for (int i = 0; i < days.length(); i++) {
                JSONArray x = days.optJSONArray(i);
                int m = x == null ? 0 : x.optInt(1);
                v.addView(R.id.st_bars, ssCol(c, m, max, -1, stArea, STUDY, i == days.length() - 1, x == null ? "" : x.optString(0),
                        m <= 0 ? "" : m < 60 ? m + "m" : String.format(Locale.US, "%.1fh", m / 60.0), k));
            }
        } else v.setViewVisibility(R.id.st_bars, View.GONE);

        for (int id : new int[]{R.id.sl_text, R.id.st_text}) ts(v, id, 15, k);
        for (int id : new int[]{R.id.sl_side, R.id.sl_sub, R.id.st_side, R.id.st_sub}) ts(v, id, 11.5f, k);
        for (int id : new int[]{R.id.btn_sleep, R.id.btn_study}) ts(v, id, 14, k);
        return v;
    }

    /** One day's bar for Sleep & Study: height against max (a line at target when there is one), the newest brighter. */
    @androidx.annotation.RequiresApi(31)
    static RemoteViews ssCol(Context c, int val, int max, int target, float area, int color, boolean newest, String date, String label, float k) {
        RemoteViews r = new RemoteViews(c.getPackageName(), R.layout.item_ss_col);
        area = Math.max(12, area);
        float bh = val > 0 ? Math.max(3, Math.min(1f, val / (float) max) * area) : 0;
        r.setViewLayoutHeight(R.id.ss_bar, bh, android.util.TypedValue.COMPLEX_UNIT_DIP);
        r.setInt(R.id.ss_bar, "setColorFilter", color);
        r.setInt(R.id.ss_bar, "setImageAlpha", newest ? 255 : 165);
        if (bh == 0) r.setViewVisibility(R.id.ss_bar, View.GONE);
        if (target > 0) {
            r.setViewVisibility(R.id.ss_target, View.VISIBLE);
            r.setViewLayoutMargin(R.id.ss_target, RemoteViews.MARGIN_BOTTOM, Math.min(1f, target / (float) max) * area, android.util.TypedValue.COMPLEX_UNIT_DIP);
        }
        r.setTextViewText(R.id.ss_val, label);
        r.setTextViewTextSize(R.id.ss_val, android.util.TypedValue.COMPLEX_UNIT_SP, 9 * Math.min(k, 1.2f));
        r.setViewLayoutMargin(R.id.ss_val, RemoteViews.MARGIN_BOTTOM, bh + 1, android.util.TypedValue.COMPLEX_UNIT_DIP);
        String day = "";
        try { day = LocalDate.parse(date).getDayOfWeek().getDisplayName(java.time.format.TextStyle.NARROW, Locale.US); } catch (Exception ignored) {}
        r.setTextViewText(R.id.ss_day, day);
        r.setTextColor(R.id.ss_day, newest ? INK_C : MUTED_C);
        r.setTextViewTextSize(R.id.ss_day, android.util.TypedValue.COMPLEX_UNIT_SP, 10 * Math.min(k, 1.2f));
        return r;
    }

    static final int INK_C = 0xFFE9EDF2, MUTED_C = 0xFF9AA4B1;

    private static String hmLabel(String hm) {
        try { String[] q = hm.split(":"); return clock(Integer.parseInt(q[0]) * 60 + Integer.parseInt(q[1])); } catch (Exception e) { return hm; }
    }

    static void nowNext(RemoteViews v, JSONArray evs, int now, int nowId, int nextId, String other, JSONArray studyNow) {
        JSONArray cur = null, nxt = null;
        int curEnd = 0;
        for (int i = 0; evs != null && i < evs.length(); i++) {
            JSONArray e = evs.optJSONArray(i);
            if (e == null || "sleep".equals(e.optString(3))) continue;
            int s = e.optInt(0), en = e.optInt(1);
            if (en <= s) en += 1440;
            if (s <= now && now < en) { cur = e; curEnd = en; }
            else if (s > now && nxt == null) nxt = e;
        }
        String with = " with " + other;
        if (studyNow != null) v.setTextViewText(nowId, studyNow.optString(0) + (studyNow.optString(1).isEmpty() ? "" : " · " + studyNow.optString(1)));
        else if (cur != null) v.setTextViewText(nowId, cur.optString(2) + (cur.optInt(4) == 1 ? with : "") + " · until " + clock(curEnd));
        else v.setTextViewText(nowId, evs == null ? "–" : "Free now");
        v.setTextViewText(nextId, nxt == null ? (evs == null ? "" : "Nothing else today") : "Next: " + nxt.optString(2) + (nxt.optInt(4) == 1 ? with : "") + " · " + clock(nxt.optInt(0)));
    }

    // ---------- School ----------

    static RemoteViews school(Context c, Map<String, String> d, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_deadlines);
        common(c, v, d, "#school", DeadlinesWidget.class);
        float k = scale(c, wid);
        title(v, k);
        JSONObject w = WidgetData.w(c), g = w.optJSONObject("g");
        // Your GPA and each class's letter, like the Grades tab.
        if (g != null) {
            v.setTextViewText(R.id.gpa, g.isNull("gpa") ? "–" : String.format(Locale.US, "%.2f", g.optDouble("gpa")));
            v.setTextViewText(R.id.gpa_sub, "est. GPA" + (g.isNull("cgpa") ? "" : String.format(Locale.US, " · cum %.2f", g.optDouble("cgpa"))));
            SpannableStringBuilder b = new SpannableStringBuilder();
            JSONArray cl = g.optJSONArray("cls");
            for (int i = 0; cl != null && i < cl.length(); i++) {
                JSONArray x = cl.optJSONArray(i);
                if (x == null) continue;
                if (b.length() > 0) b.append("\n");
                b.append(x.optString(0)).append("  ");
                int s0 = b.length();
                double pc = x.optDouble(2, Double.NaN);
                b.append(x.optString(1));
                int col = Double.isNaN(pc) ? MUTED : pc >= 90 ? 0xFF55B981 : pc >= 80 ? 0xFF6B9CEC : pc >= 70 ? 0xFFF0A040 : 0xFFF07070;
                b.setSpan(new ForegroundColorSpan(col), s0, b.length(), 0);
                b.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), s0, b.length(), 0);
                if (!Double.isNaN(pc)) { int s1 = b.length(); b.append(String.format(Locale.US, " %.1f%%", pc)); b.setSpan(new ForegroundColorSpan(MUTED), s1, b.length(), 0); }
            }
            v.setTextViewText(R.id.gpa_cls, b);
            v.setInt(R.id.gpa_cls, "setMaxLines", Math.max(2, Math.min(cl == null ? 2 : cl.length(), 8)));
        } else v.setTextViewText(R.id.gpa_cls, "Open School → Grades in the Tracker once so your grades show here.");
        ts(v, R.id.gpa, 28, k);
        ts(v, R.id.gpa_cls, 11.5f, k);
        ts(v, R.id.due_h, 12, k);
        // Everything still due, soonest first (up to 40 from the Tracker): a scrolling list of name, class, due day and
        // time left, with no status buttons (my choice, 2026-12-03; set status in the Tracker). ListService kind "assign".
        list(c, v, wid, R.id.due_list, R.id.due_empty, "assign");
        ts(v, R.id.due_empty, 12, k);
        return v;
    }

    // ---------- Inbox (email and texts) ----------

    static RemoteViews inbox(Context c, Map<String, String> d, int wid) {
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_inbox);
        common(c, v, d, "#inbox", InboxWidget.class);
        float k = scale(c, wid);
        title(v, k);
        list(c, v, wid, R.id.inbox_list, R.id.inbox_empty, "inbox");
        // How many are waiting, in the title ("INBOX · 6").
        JSONArray all = WidgetData.w(c).optJSONArray("i");
        java.util.Set<String> gone = Phone.pendingSugs(c);
        int n = 0;
        for (int i = 0; all != null && i < all.length(); i++) { JSONArray r = all.optJSONArray(i); if (r != null && !gone.contains(r.optString(0))) n++; }
        v.setTextViewText(R.id.title_text, n > 0 ? "INBOX · " + n : "INBOX");
        // Clear all (5.7, my request): every waiting item, after a second tap within ActionReceiver.ARM_MS.
        android.content.SharedPreferences p = WidgetData.prefs(c);
        boolean armed = "all".equals(p.getString("ib_arm_" + wid, "")) && System.currentTimeMillis() - p.getLong("ib_arm_at_" + wid, 0) < ActionReceiver.ARM_MS;
        v.setViewVisibility(R.id.ib_clear_all, n > 0 ? android.view.View.VISIBLE : android.view.View.GONE);
        v.setTextViewText(R.id.ib_clear_all, armed ? "Clear " + n + "?" : "Clear all");
        v.setTextColor(R.id.ib_clear_all, armed ? 0xFFE24B4A : MUTED);
        Pages.click(c, v, R.id.ib_clear_all, "op", "ibclear", "sec", "all", "wid", String.valueOf(wid));
        // Sync here also has the Tracker check your email and texts (the old Update button, merged in 4.3).
        // In the background since 5.6 (BgSyncWorker), nothing shows over the screen.
        Pages.click(c, v, R.id.refresh, "op", "sync", "check", "inbox");
        return v;
    }

    // ---------- shared parts ----------

    /** This widget's size in dp: its narrowest width and tallest height (what it has in portrait). */
    static int[] sizeDp(Context c, int wid) {
        android.os.Bundle o = AppWidgetManager.getInstance(c).getAppWidgetOptions(wid);
        int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 0), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0);
        return new int[]{w > 0 ? w : 300, h > 0 ? h : 260};
    }

    /** How much larger to draw than the standard 4×3 size: 1 normally, up to 1.35 when a widget gets the whole screen. */
    static float scale(Context c, int wid) {
        int[] s = sizeDp(c, wid);
        float k = Math.min(s[1] / 280f, s[0] / 290f);
        return Math.max(1f, Math.min(1.35f, k));
    }

    static void ts(RemoteViews v, int id, float sp, float k) {
        v.setTextViewTextSize(id, android.util.TypedValue.COMPLEX_UNIT_SP, sp * k);
    }

    private static void title(RemoteViews v, float k) {
        ts(v, R.id.title_text, 15, k);
        ts(v, R.id.updated_text, 10, Math.min(k, 1.15f));
    }

    /** Which day the Schedule widget shows: 0 today, 1 tomorrow… (back to today the next day). */
    static int dayOffset(Context c, int wid) {
        android.content.SharedPreferences p = WidgetData.prefs(c);
        return LocalDate.now().toString().equals(p.getString("sched_day_on_" + wid, "")) ? p.getInt("sched_day_" + wid, 0) : 0;
    }

    /** A tap that flips a widget to a page (Health) or a day (Schedule). */
    private static PendingIntent flip(Context c, Class<?> provider, int wid, String what, int to) {
        Intent i = new Intent(c, provider).setAction(BaseWidget.ACTION_FLIP + "." + what + "." + wid + "." + to)
                .putExtra("what", what).putExtra("to", to).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, wid);
        return PendingIntent.getBroadcast(c, (what + wid + "." + to).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** A section's tabs as a stack of pages (ListService kind "pages:<section>"); buttons on them go to ActionReceiver. */
    private static void pagesStack(Context c, RemoteViews v, int wid, int stackId, int emptyId, String section) {
        Intent svc = new Intent(c, ListService.class).putExtra("kind", "pages:" + section).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, wid);
        svc.setData(Uri.parse("tracker://pages/" + section + "/" + wid));
        v.setRemoteAdapter(stackId, svc);
        v.setEmptyView(stackId, emptyId);
        Intent t = new Intent(c, ActionReceiver.class).setAction(ActionReceiver.ACT_LIST);
        v.setPendingIntentTemplate(stackId, PendingIntent.getBroadcast(c, 7600 + Math.abs(section.hashCode() % 100), t,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE));
    }

    /** A scrolling list filled by ListService; its buttons all go to ActionReceiver. */
    static void list(Context c, RemoteViews v, int wid, int listId, int emptyId, String kind) {
        Intent svc = new Intent(c, ListService.class).putExtra("kind", kind).putExtra(AppWidgetManager.EXTRA_APPWIDGET_ID, wid);
        svc.setData(Uri.parse("tracker://list/" + kind + "/" + wid));
        v.setRemoteAdapter(listId, svc);
        v.setEmptyView(listId, emptyId);
        Intent t = new Intent(c, ActionReceiver.class).setAction(ActionReceiver.ACT_LIST);
        v.setPendingIntentTemplate(listId, PendingIntent.getBroadcast(c, 7000 + kind.hashCode() % 1000, t,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_MUTABLE));
    }

    /** Sync is running (the Sync button was tapped in the last 30 seconds and hasn't finished). */
    static boolean syncing(Context c) {
        long t = WidgetData.prefs(c).getLong("syncing_at", 0);
        return t > 0 && System.currentTimeMillis() - t < 60_000;   // the laptop answers within 45 s
    }

    /** ⟳ Sync: sends what's waiting, fetches the Tracker's latest and rereads the phone's data, in the background (BgSyncWorker, 5.6). */
    static void syncButton(Context c, RemoteViews v) {
        Pages.click(c, v, R.id.refresh, "op", "sync");
    }

    /** The "as of" line (plus what's waiting) and the Sync button. Tapping the widget itself opens nothing. */
    private static void common(Context c, RemoteViews v, Map<String, String> d, String section, Class<?> provider) {
        String wait = Phone.waitingNote(c), err = WidgetData.prefs(c).getString("send_error", "");
        String line = asOf(d.get("updated"), WidgetData.fetchedAt(c));
        if (!err.isEmpty() && Phone.unsent(c) > 0) line = err;
        else if (!wait.isEmpty()) line = wait + " · " + line;
        v.setTextViewText(R.id.updated_text, syncing(c) ? "Syncing…" : line);
        syncButton(c, v);
        // A tap anywhere that isn't a button does nothing (otherwise the launcher may open an app).
        Pages.click(c, v, R.id.root, "op", "none");
    }

    /** A button that sends one entry (water, supplements). */
    /** Vitamins or creatine on/off: {op:"supps", which, on}. */
    private static PendingIntent supp(Context c, String which, boolean on) {
        Intent i = new Intent(c, ActionReceiver.class).setAction(ActionReceiver.ACT + ".supps." + which + "." + on)
                .putExtra("op", "supps").putExtra("which", which).putExtra("on", String.valueOf(on));
        return PendingIntent.getBroadcast(c, ("supps" + which + on).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** 10 → "10", 7.5 → "7.5". */
    private static String fmt1(double v) { return v == Math.rint(v) ? String.valueOf((long) v) : String.valueOf(Math.round(v * 10) / 10.0); }

    private static PendingIntent act(Context c, String op, String key, String val) {
        Intent i = new Intent(c, ActionReceiver.class).setAction(ActionReceiver.ACT + "." + op + "." + val)
                .putExtra("op", op).putExtra(key, val);
        return PendingIntent.getBroadcast(c, (op + key + val).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** A button that opens a form (add food, a money entry, a quick add). */
    private static PendingIntent entry(Context c, String mode, String dir, boolean camera) {
        Intent i = new Intent(c, EntryActivity.class).putExtra("mode", mode).putExtra("dir", dir).putExtra("camera", camera)
                .setData(Uri.parse("tracker://entry/" + mode + "/" + dir + "/" + camera))
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        return PendingIntent.getActivity(c, (mode + dir + camera).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** One food bar: which color shows (blue, green or orange, like the Tracker's macrosHTML) and "1,820 / 3,330 kcal". */
    static void macro(RemoteViews v, int blue, int green, int orange, int val, Double a, Double t, String unit, String kind) {
        double pct = a != null && t != null && t > 0 ? a / t * 100 : 0;
        String cls = t == null || t <= 0 ? "" : kind.equals("kcal") ? (pct > 105 ? "over" : pct >= 90 ? "ok" : "") : kind.equals("p") ? (pct >= 100 ? "ok" : "") : (pct > 115 ? "over" : pct >= 90 ? "ok" : "");
        int show = cls.equals("ok") ? green : cls.equals("over") ? orange : blue;
        for (int id : new int[]{blue, green, orange}) v.setViewVisibility(id, id == show ? View.VISIBLE : View.GONE);
        v.setProgressBar(show, 100, (int) Math.round(Math.min(100, pct)), false);
        v.setTextViewText(val, amount(a, t, unit));
    }

    /** "1,820 / 3,330 kcal" with the amount in bold and the target in gray. */
    static CharSequence amount(Double a, Double t, String unit) {
        SpannableStringBuilder b = new SpannableStringBuilder();
        b.append(a == null ? "–" : fmt(a));
        b.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), 0, b.length(), 0);
        int s = b.length();
        b.append(t != null && t > 0 ? " / " + fmt(t) + " " + unit : " " + unit);
        b.setSpan(new ForegroundColorSpan(MUTED), s, b.length(), 0);
        return b;
    }

    /** One line of Money's recent list: name, the amount in red (out) or green (in), then the details in gray. */
    private static void line(SpannableStringBuilder b, String name, Double amt, String rest) {
        if (b.length() > 0) b.append('\n');
        int s0 = b.length();
        b.append(name);
        b.setSpan(new ForegroundColorSpan(INK), s0, b.length(), 0);
        if (amt != null) {
            b.append("  ");
            int s1 = b.length();
            b.append(signed(amt));
            b.setSpan(new ForegroundColorSpan(amt < 0 ? 0xFFF07070 : 0xFF55B981), s1, b.length(), 0);
            b.setSpan(new StyleSpan(android.graphics.Typeface.BOLD), s1, b.length(), 0);
        }
        if (rest != null && !rest.isEmpty()) b.append("  ").append(rest);
    }

    private static void bar(RemoteViews v, int text, int bar, String label, Double a, Double t, String unit) {
        if (a == null) { v.setTextViewText(text, label + ": –"); v.setProgressBar(bar, 100, 0, false); return; }
        v.setTextViewText(text, label + ": " + fmt(a) + (t != null ? " / " + fmt(t) : "") + unit);
        int pct = t != null && t > 0 ? (int) Math.round(Math.min(1.0, a / t) * 100) : 0;
        v.setProgressBar(bar, 100, pct, false);
    }

    /** "Tracker 5 min ago" (when the Tracker last wrote the numbers), with a nudge when it's old. */
    static String asOf(String updated, long fetched) {
        if (updated == null || updated.isEmpty()) return fetched == 0 ? "Open the app to set up" : "No data yet";
        try {
            long mins = Duration.between(Instant.parse(updated), Instant.now()).toMinutes();
            String ago = mins < 2 ? "just now" : mins < 60 ? mins + " min ago" : mins < 36 * 60 ? (mins / 60) + " h ago" : (mins / 1440) + " days ago";
            return "Tracker " + ago + (mins > 180 ? " · open it to update" : "");
        } catch (Exception e) {
            return "";
        }
    }

    // ---------- School's due chips and status colors (same scale as the Tracker) ----------

    private static final long MIN = 60000L, HR = 60 * MIN, DAY = 24 * HR;
    private static final long[][] BANDS = {{30 * MIN, 350}, {HR, 356}, {2 * HR, 2}, {4 * HR, 8}, {8 * HR, 14}, {DAY, 20}, {2 * DAY, 28},
            {3 * DAY, 36}, {5 * DAY, 46}, {7 * DAY, 58}, {14 * DAY, 95}, {30 * DAY, 145}};

    static int bandHue(long ms) {
        for (long[] b : BANDS) if (ms <= b[0]) return (int) b[1];
        return 200;
    }

    static String fmtSpan(long ms) {
        long total = Math.round(Math.abs(ms) / (double) MIN), d = total / 1440, h = (total % 1440) / 60, m = total % 60;
        if (d > 0) return d + (d == 1 ? " day" : " days") + (h > 0 ? " " + h + "h" : "");
        if (h > 0) return h + (h == 1 ? " hr" : " hrs") + (m > 0 ? " " + m + "m" : "");
        return m + " min";
    }

    static int chipBg(int h) { return hsl(h, 0.42f, 0.23f); }
    static int chipFg(int h) { return hsl(h, 0.62f, 0.84f); }

    static int hsl(float h, float s, float l) {
        float[] hsl = {((h % 360) + 360) % 360, s, l};
        return androidx.core.graphics.ColorUtils.HSLToColor(hsl);
    }

    /** Colors a pill (an ImageView background with a TextView on top) and sets its text. */
    static void pill(RemoteViews v, int frame, int bg, int text, String label, int bgColor, int fgColor) {
        v.setViewVisibility(frame, View.VISIBLE);
        v.setInt(bg, "setColorFilter", bgColor);
        v.setTextViewText(text, label);
        v.setTextColor(text, fgColor);
    }

    // ---------- small helpers ----------

    static String clock(int mins) {
        mins = ((mins % 1440) + 1440) % 1440;
        int h = mins / 60, m = mins % 60;
        return (h % 12 == 0 ? 12 : h % 12) + (m > 0 ? ":" + (m < 10 ? "0" : "") + m : "") + (h < 12 ? " AM" : " PM");
    }

    static String dayName(String iso) {
        try { return LocalDate.parse(iso).format(DateTimeFormatter.ofPattern("EEEE", Locale.US)); } catch (Exception e) { return "an earlier day"; }
    }

    static String dueLabel(String s) {
        try {
            LocalDateTime t = LocalDateTime.parse(s.trim().replace(' ', 'T'));
            LocalDate today = LocalDate.now();
            String day = t.toLocalDate().equals(today) ? "Today" : t.toLocalDate().equals(today.plusDays(1)) ? "Tomorrow"
                    : t.format(DateTimeFormatter.ofPattern("EEE M/d", Locale.US));
            return day + " " + clock(t.getHour() * 60 + t.getMinute());
        } catch (Exception e) {
            return s;
        }
    }

    /** "CHEMICAL ENGRNG THERMODYNAMICS" → "ChemE Thermo", shortened the same way the Tracker does. */
    static String shortClass(String n) {
        String s = n.trim().toLowerCase(Locale.US);
        StringBuilder b = new StringBuilder();
        for (String x : s.split("\\s+")) {
            if (x.isEmpty()) continue;
            if (b.length() > 0) b.append(' ');
            if (x.matches("i|ii|iii|iv")) b.append(x.toUpperCase(Locale.US));
            else if (x.matches("of|and|to|in|for")) b.append(x);
            else b.append(Character.toUpperCase(x.charAt(0))).append(x.substring(1));
        }
        return b.toString().replace("Chemical Engrng", "ChemE").replace("Chemical Engineering", "ChemE").replace("Chemistry", "Chem")
                .replace("Thermodynamics", "Thermo").replace("Intro to ", "").replace("Majors ", "");
    }

    static Double opt(JSONObject o, String k) {
        Object x = o.opt(k);
        if (x instanceof Number) return ((Number) x).doubleValue();
        return x == null ? null : num(String.valueOf(x));
    }

    static Double num(String s) {
        if (s == null || s.trim().isEmpty()) return null;
        try { return Double.parseDouble(s.trim()); } catch (NumberFormatException e) { return null; }
    }

    static String fmt(double x) {
        return Math.abs(x - Math.rint(x)) < 0.05 ? NumberFormat.getIntegerInstance(Locale.US).format(Math.round(x))
                : String.format(Locale.US, "%.1f", x);
    }

    static String dollars(double x) {
        return (x < 0 ? "-$" : "$") + String.format(Locale.US, "%,.2f", Math.abs(x));
    }

    static String signed(double x) {
        return (x < 0 ? "−$" : "+$") + String.format(Locale.US, "%,.2f", Math.abs(x));
    }

    static String hm(int mins) {
        return mins < 60 ? mins + " min" : (mins / 60) + "h " + (mins % 60) + "m";
    }

    static int parse(String hex) { return Color.parseColor(hex); }
}
