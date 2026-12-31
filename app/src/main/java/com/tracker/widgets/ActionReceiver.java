package com.tracker.widgets;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Handler;
import android.os.Looper;
import android.widget.Toast;

import org.json.JSONArray;
import org.json.JSONObject;

/** Widget buttons: water, supplements, answers to Health's questions, Add/Skip/Split on an Inbox suggestion, and what a widget shows. */
public class ActionReceiver extends BroadcastReceiver {
    static final String ACT = "com.tracker.widgets.ACT";
    static final String ACT_LIST = "com.tracker.widgets.ACT_LIST";
    /** How long an armed Inbox "Clear N?" waits for its second tap (5.3). */
    static final long ARM_MS = 4000;

    private static int num(String s) {
        try { return Integer.parseInt(s); } catch (Exception e) { return -1; }
    }

    /** What a supplement entry checks off, in words. */
    static String suppName(String which) {
        switch (which) {
            case "mv": return "Centrum Men";
            case "vd": return "Vitamin D";
            case "fb": return "Fiber gummies";
            case "vit": return "Vitamins";
            case "cr": return "Night creatine and brushing";
            case "crm":
            case "cr5": return "Morning creatine and brushing";
            case "cr15": return "Creatine 15 g (makes up last night)";
            default: return "Supplements";
        }
    }

    private static void say(Context c, String msg) {
        new Handler(Looper.getMainLooper()).post(() -> Toast.makeText(c, msg, msg.length() > 40 ? Toast.LENGTH_LONG : Toast.LENGTH_SHORT).show());
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String op = i.getStringExtra("op");
        if (op == null || op.equals("none")) return;
        // On the drawing thread, one tap after another; the app stays awake until the widget is drawn again.
        final PendingResult pr = goAsync();
        final Context a = c.getApplicationContext() == null ? c : c.getApplicationContext();
        Widgets.DRAW.execute(() -> {
            boolean later = false;
            try { later = handle(a, i, op, pr); } catch (Throwable t) { android.util.Log.w("TrackerWidgets", op, t); }
            if (!later && pr != null) pr.finish();
        });
    }

    /** Does what a button says. True when it finishes pr itself, later. */
    private static boolean handle(Context c, Intent i, String op, PendingResult pr) {
        if (op.equals("sync")) {   // ⟳ Sync, in the background (5.6)
            boolean inbox = "inbox".equals(i.getStringExtra("check"));
            if (Widgets.syncing(c)) { say(c, "Already syncing"); if (!inbox) return false; }
            say(c, inbox ? "Syncing and checking your email…" : "Syncing…");
            BgSyncWorker.start(c, inbox);
            return false;
        }
        if (op.equals("acct")) {   // Money: bring an account's card to the front
            int wid = num(i.getStringExtra("wid"));
            if (wid != -1) WidgetData.prefs(c).edit().putInt("money_front_" + wid, num(i.getStringExtra("to"))).apply();
            Widgets.update(c, MoneyWidget.class);
            return false;
        }
        if (op.equals("stepday") || op.equals("steppage")) {   // Steps: which day shows big, which week the strip shows
            int wid = num(i.getStringExtra("wid"));
            String to = i.getStringExtra("to");
            if (wid != -1) {
                android.content.SharedPreferences.Editor ed = WidgetData.prefs(c).edit().putString("steps_sel_on_" + wid, java.time.LocalDate.now().toString());
                if (op.equals("stepday")) ed.putString("steps_sel_" + wid, to == null ? "" : to);
                else ed.putInt("steps_page_" + wid, Math.max(0, num(to)));
                ed.apply();
            }
            Widgets.update(c, StepsWidget.class);
            return false;
        }
        if (op.equals("ibmore")) {   // Inbox: open or close the rest of a section (5.3)
            int wid = num(i.getStringExtra("wid"));
            String sec = i.getStringExtra("sec");
            if (wid != -1 && sec != null) {
                java.util.Set<String> open = new java.util.HashSet<>(WidgetData.prefs(c).getStringSet("ib_open_" + wid, new java.util.HashSet<>()));
                if (!open.remove(sec)) open.add(sec);
                WidgetData.prefs(c).edit().putStringSet("ib_open_" + wid, open).apply();
            }
            Widgets.update(c, InboxWidget.class);
            return false;
        }
        if (op.equals("ibclear")) {   // Inbox: Clear all in a section, after a second tap (5.3)
            int wid = num(i.getStringExtra("wid"));
            String sec = i.getStringExtra("sec");
            if (wid == -1 || sec == null) return false;
            android.content.SharedPreferences p = WidgetData.prefs(c);
            boolean armed = sec.equals(p.getString("ib_arm_" + wid, "")) && System.currentTimeMillis() - p.getLong("ib_arm_at_" + wid, 0) < ARM_MS;
            if (!armed) {
                p.edit().putString("ib_arm_" + wid, sec).putLong("ib_arm_at_" + wid, System.currentTimeMillis()).apply();
                Widgets.update(c, InboxWidget.class);
                // Back to "Clear all" if there's no second tap.
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    Widgets.update(c, InboxWidget.class);
                    if (pr != null) Widgets.DRAW.execute(pr::finish);
                }, ARM_MS + 200);
                return true;
            }
            p.edit().remove("ib_arm_" + wid).remove("ib_arm_at_" + wid).apply();
            if (!WidgetData.canSend(c)) {
                say(c, "Open Tracker Widgets and paste the phone link first.");
                Widgets.update(c, InboxWidget.class);
                return false;
            }
            int n = 0;
            try {
                org.json.JSONArray keys = new org.json.JSONArray();
                if ("all".equals(sec)) {   // the header's Clear all (5.7): everything still waiting
                    org.json.JSONArray all = WidgetData.w(c).optJSONArray("i");
                    java.util.Set<String> gone = Phone.pendingSugs(c);
                    for (int j = 0; all != null && j < all.length(); j++) {
                        org.json.JSONArray r = all.optJSONArray(j);
                        if (r != null && !gone.contains(r.optString(0))) keys.put(r.optString(0));
                    }
                } else keys = new org.json.JSONArray(i.getStringExtra("keys"));
                for (int j = 0; j < keys.length(); j++) {
                    String key = keys.optString(j);
                    if (key.isEmpty()) continue;
                    Phone.send(c, new JSONObject().put("op", "sug").put("key", key).put("do", "skip"));
                    n++;
                }
            } catch (Exception ignored) {}
            Widgets.update(c, InboxWidget.class, MoneyWidget.class, FoodWidget.class);
            say(c, "Cleared " + n);
            return false;
        }
        if (op.equals("askset")) {   // Health: whose an item on a shared receipt was, or which of two foods it was (5.8). Nothing is sent yet.
            String ask = i.getStringExtra("ask");
            int line = num(i.getStringExtra("i")), lines = num(i.getStringExtra("n"));
            if (ask == null || line < 0 || lines <= line) return false;
            try {
                JSONObject all = ArtData.json(WidgetData.prefs(c), "ask_ui"), mine = all.optJSONObject(ask);
                if (mine == null) mine = new JSONObject();
                if (i.hasExtra("v")) mine.put("sh", shares(mine.optJSONArray("sh"), lines).put(line, Double.parseDouble(i.getStringExtra("v"))));
                if (i.hasExtra("pk")) mine.put("pk", (mine.optJSONObject("pk") == null ? new JSONObject() : mine.optJSONObject("pk")).put(String.valueOf(line), num(i.getStringExtra("pk"))));
                JSONObject keep = new JSONObject();   // only the questions still there
                for (java.util.Iterator<String> it = all.keys(); it.hasNext(); ) { String k = it.next(); if (find(c, k) != null) keep.put(k, all.opt(k)); }
                WidgetData.prefs(c).edit().putString("ask_ui", keep.put(ask, mine).toString()).apply();
            } catch (Exception ignored) {}
            Widgets.update(c, FoodWidget.class);
            return false;
        }
        if (op.equals("ibsplit")) {   // Inbox: open or close a receipt's lines, or say whose one was (5.8). Nothing is sent yet.
            int wid = num(i.getStringExtra("wid"));
            String key = i.getStringExtra("key");
            if (wid == -1 || key == null) return false;
            try {
                JSONObject all = ArtData.json(WidgetData.prefs(c), "ib_split_" + wid);
                if ("0".equals(i.getStringExtra("on"))) all.remove(key);
                else {
                    JSONObject one = all.optJSONObject(key) == null ? new JSONObject() : all.optJSONObject(key);
                    if (i.hasExtra("v")) one.put(String.valueOf(num(i.getStringExtra("i"))), Double.parseDouble(i.getStringExtra("v")));
                    all.put(key, one);
                }
                WidgetData.prefs(c).edit().putString("ib_split_" + wid, all.toString()).apply();
            } catch (Exception ignored) {}
            Widgets.update(c, InboxWidget.class);
            return false;
        }
        if (op.equals("scmode")) {   // Screen time ⇄ Battery
            int wid = num(i.getStringExtra("wid"));
            if (wid != -1) WidgetData.prefs(c).edit().putString("sc_mode_" + wid, i.getStringExtra("to")).apply();
            Widgets.update(c, ScreenTimeWidget.class);
            return false;
        }
        if (op.equals("calday") || op.equals("calmon")) {   // Calendar: a day's events (empty = back to coming up), or ‹ › months
            int wid = num(i.getStringExtra("wid"));
            String to = i.getStringExtra("to");
            if (wid != -1) {
                android.content.SharedPreferences.Editor e = WidgetData.prefs(c).edit().putLong("cal_touch_" + wid, System.currentTimeMillis());
                if (op.equals("calday")) e.putString("cal_day_" + wid, to == null ? "" : to);
                else e.putInt("cal_mon_" + wid, num(to)).remove("cal_day_" + wid);
                e.apply();
                // A minute after the last tap, back to this month and the coming-up list.
                androidx.work.WorkManager.getInstance(c).enqueueUniqueWork("cal-reset-" + wid, androidx.work.ExistingWorkPolicy.REPLACE,
                        new androidx.work.OneTimeWorkRequest.Builder(CalResetWorker.class).setInitialDelay(Extras.CAL_IDLE + 2000, java.util.concurrent.TimeUnit.MILLISECONDS).build());
            }
            Widgets.update(c, CalendarWidget.class);
            return false;
        }
        if (op.equals("day") || op.equals("page")) {   // which day or tab a widget shows: nothing to send
            int wid = num(i.getStringExtra("wid")), to = num(i.getStringExtra("to"));
            if (wid == -1) return false;
            if (op.equals("day")) WidgetData.prefs(c).edit().putInt("sched_day_" + wid, to)
                    .putString("sched_day_on_" + wid, java.time.LocalDate.now().toString()).apply();
            else WidgetData.prefs(c).edit().putInt("page_" + i.getStringExtra("section") + "_" + wid, to).apply();
            Widgets.updateOf(c, wid);
            return false;
        }
        if (!WidgetData.canSend(c)) {
            say(c, "Open Tracker Widgets and paste the phone link first.");
            return false;
        }
        try {
            JSONObject e = new JSONObject().put("op", op);
            String msg;
            switch (op) {
                case "water": {
                    double oz = Double.parseDouble(i.getStringExtra("oz"));
                    e.put("oz", oz);
                    msg = "+" + Widgets.fmt(oz) + " oz water";
                    break;
                }
                case "supps": {   // which: "mv" (Centrum Men), "vd" (vitamin D), "fb" (fiber gummies), "vit" (the first two), "cr" (the night creatine) or "crm" (the morning one; "cr5" before 5.15); none = all but the fiber
                    boolean on = !"false".equals(i.getStringExtra("on"));
                    String which = i.getStringExtra("which");
                    e.put("on", on);
                    String what = which == null ? "Supplements" : suppName(which);
                    if (which != null && !"Supplements".equals(what)) e.put("which", which);
                    msg = what + (on ? " checked" : " unchecked");
                    break;
                }
                case "sleep": {
                    String what = i.getStringExtra("do");
                    e.put("do", what);
                    msg = "bed".equals(what) ? "Good night 🌙" : "Good morning ☀";
                    break;
                }
                case "study":
                    e.put("do", i.getStringExtra("do"));
                    msg = "Study timer started";
                    break;
                case "food": {   // ＋ on a food in the Health widget: the Tracker logs the same food again with the numbers it was logged with
                    String name = i.getStringExtra("again");
                    if (name == null || name.isEmpty()) return false;
                    e.put("text", name).put("again", name);
                    for (String key : new String[]{"kcal", "p", "c", "f"}) {
                        try { e.put(key, Double.parseDouble(i.getStringExtra(key))); } catch (Exception ignored) {}
                    }
                    msg = "Adding " + name + " again";
                    break;
                }
                case "prog":
                    e.put("aid", i.getStringExtra("id")).put("v", i.getStringExtra("v"));
                    msg = null;
                    break;
                case "sug": {
                    String what = i.getStringExtra("do"), card = i.getStringExtra("card");
                    e.put("key", i.getStringExtra("key")).put("do", what);
                    if (card != null && !card.isEmpty()) e.put("card", card);
                    if (i.hasExtra("shares")) e.put("shares", new JSONArray(i.getStringExtra("shares")));   // a receipt split on the widget (5.8)
                    int wid = num(i.getStringExtra("wid"));
                    JSONObject sp = ArtData.json(WidgetData.prefs(c), "ib_split_" + wid);
                    if (sp.remove(i.getStringExtra("key")) != null) WidgetData.prefs(c).edit().putString("ib_split_" + wid, sp.toString()).apply();
                    msg = "skip".equals(what) ? "Skipped" : "Adding: " + i.getStringExtra("label");
                    break;
                }
                case "ask": {   // a food question, or whose each item on a shared receipt was (5.8)
                    String ask = i.getStringExtra("ask");
                    if (ask == null || ask.isEmpty()) return false;
                    JSONObject all = ArtData.json(WidgetData.prefs(c), "ask_ui"), mine = all.optJSONObject(ask);
                    e.put("ask", ask);
                    if (i.hasExtra("drop")) { e.put("drop", true); msg = "Not logging it"; }
                    else if (i.hasExtra("guess")) { e.put("guess", true); msg = "Using the best guess"; }
                    else if (i.hasExtra("pick")) { e.put("pick", num(i.getStringExtra("pick"))); msg = "Saved. It's logged when the Tracker syncs"; }
                    else if (i.hasExtra("send")) {
                        JSONObject q = find(c, ask);
                        int lines = q == null || q.optJSONArray("i") == null ? 0 : q.optJSONArray("i").length();
                        if (lines > 0) e.put("shares", shares(mine == null ? null : mine.optJSONArray("sh"), lines));
                        if (mine != null && mine.optJSONObject("pk") != null) e.put("picks", mine.optJSONObject("pk"));
                        if (q != null && !q.optString("w").isEmpty()) e.put("who", q.optString("w"));
                        e.put("pay", i.getStringExtra("pay") == null ? "skip" : i.getStringExtra("pay"));
                        msg = "Saved. Your part is logged when the Tracker syncs";
                    } else return false;
                    all.remove(ask);
                    WidgetData.prefs(c).edit().putString("ask_ui", all.toString()).apply();
                    break;
                }
                default:
                    return false;
            }
            Phone.send(c, e);
            // Redraw only the widget the entry shows up in (a full redraw also rescans screen time and the calendar).
            switch (op) {
                case "water": case "supps": case "food": case "ask": Widgets.update(c, FoodWidget.class); break;
                case "sleep": case "study": Widgets.update(c, ScheduleWidget.class, SleepStudyWidget.class); break;
                case "prog": Widgets.update(c, DeadlinesWidget.class); break;
                case "sug": Widgets.update(c, InboxWidget.class, MoneyWidget.class, FoodWidget.class); break;
                default: Widgets.update(c);
            }
            if (msg != null) say(c, msg);
        } catch (Exception ignored) {}
        return false;
    }

    /** A question or shared receipt from the Tracker's widget data. */
    private static JSONObject find(Context c, String ask) {
        JSONObject h = WidgetData.w(c).optJSONObject("h");
        JSONArray a = h == null ? null : h.optJSONArray("asks");
        for (int n = 0; a != null && n < a.length(); n++) if (a.optJSONObject(n) != null && ask.equals(a.optJSONObject(n).optString("id"))) return a.optJSONObject(n);
        return null;
    }

    /** How much of each line is mine: what was tapped, and all of it for the rest. */
    static JSONArray shares(JSONArray set, int lines) throws org.json.JSONException {
        JSONArray o = new JSONArray();
        for (int n = 0; n < lines; n++) o.put(set == null || set.isNull(n) ? 1 : set.optDouble(n, 1));
        return o;
    }
}
