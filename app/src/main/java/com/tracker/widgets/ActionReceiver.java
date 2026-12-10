package com.tracker.widgets;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.widget.Toast;

import org.json.JSONObject;

/** Widget buttons: water, supplements, an assignment's status, and Add/Skip on an Inbox suggestion. */
public class ActionReceiver extends BroadcastReceiver {
    static final String ACT = "com.tracker.widgets.ACT";
    static final String ACT_LIST = "com.tracker.widgets.ACT_LIST";
    /** How long an armed Inbox "Clear N?" waits for its second tap (5.3). */
    static final long ARM_MS = 4000;

    private static int num(String s) {
        try { return Integer.parseInt(s); } catch (Exception e) { return -1; }
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String op = i.getStringExtra("op");
        if (op == null || op.equals("none")) return;
        if (op.equals("sync")) {   // ⟳ Sync, in the background (5.6)
            boolean inbox = "inbox".equals(i.getStringExtra("check"));
            if (Widgets.syncing(c)) { Toast.makeText(c, "Already syncing", Toast.LENGTH_SHORT).show(); if (!inbox) return; }
            BgSyncWorker.start(c, inbox);
            Toast.makeText(c, inbox ? "Syncing and checking your email…" : "Syncing…", Toast.LENGTH_SHORT).show();
            return;
        }
        if (op.equals("acct")) {   // Money: bring an account's card to the front
            int wid = num(i.getStringExtra("wid"));
            if (wid != -1) WidgetData.prefs(c).edit().putInt("money_front_" + wid, num(i.getStringExtra("to"))).apply();
            Widgets.update(c, MoneyWidget.class);
            return;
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
            return;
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
            return;
        }
        if (op.equals("ibclear")) {   // Inbox: Clear all in a section, after a second tap (5.3)
            int wid = num(i.getStringExtra("wid"));
            String sec = i.getStringExtra("sec");
            if (wid == -1 || sec == null) return;
            android.content.SharedPreferences p = WidgetData.prefs(c);
            boolean armed = sec.equals(p.getString("ib_arm_" + wid, "")) && System.currentTimeMillis() - p.getLong("ib_arm_at_" + wid, 0) < ARM_MS;
            if (!armed) {
                p.edit().putString("ib_arm_" + wid, sec).putLong("ib_arm_at_" + wid, System.currentTimeMillis()).apply();
                Widgets.update(c, InboxWidget.class);
                // Back to "Clear all" if there's no second tap.
                final PendingResult pr = goAsync();
                new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                    try { Widgets.update(c, InboxWidget.class); } finally { pr.finish(); }
                }, ARM_MS + 200);
                return;
            }
            p.edit().remove("ib_arm_" + wid).remove("ib_arm_at_" + wid).apply();
            if (!WidgetData.canSend(c)) {
                Toast.makeText(c, "Open Tracker Widgets and paste the phone link first.", Toast.LENGTH_LONG).show();
                Widgets.update(c, InboxWidget.class);
                return;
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
            Toast.makeText(c, "Cleared " + n, Toast.LENGTH_SHORT).show();
            return;
        }
        if (op.equals("scmode")) {   // Screen time ⇄ Battery
            int wid = num(i.getStringExtra("wid"));
            if (wid != -1) WidgetData.prefs(c).edit().putString("sc_mode_" + wid, i.getStringExtra("to")).apply();
            Widgets.update(c, ScreenTimeWidget.class);
            return;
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
            return;
        }
        if (op.equals("day") || op.equals("page")) {   // which day or tab a widget shows: nothing to send
            int wid = num(i.getStringExtra("wid")), to = num(i.getStringExtra("to"));
            if (wid == -1) return;
            if (op.equals("day")) WidgetData.prefs(c).edit().putInt("sched_day_" + wid, to)
                    .putString("sched_day_on_" + wid, java.time.LocalDate.now().toString()).apply();
            else WidgetData.prefs(c).edit().putInt("page_" + i.getStringExtra("section") + "_" + wid, to).apply();
            Widgets.updateOf(c, wid);
            return;
        }
        if (!WidgetData.canSend(c)) {
            Toast.makeText(c, "Open Tracker Widgets and paste the phone link first.", Toast.LENGTH_LONG).show();
            return;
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
                case "supps": {   // which: "vit" (morning vitamins) or "cr" (creatine at night); none = both
                    boolean on = !"false".equals(i.getStringExtra("on"));
                    String which = i.getStringExtra("which");
                    e.put("on", on);
                    if ("vit".equals(which) || "cr".equals(which) || "cr15".equals(which)) e.put("which", which);
                    String what = "vit".equals(which) ? "Vitamins" : "cr".equals(which) ? "Creatine" : "cr15".equals(which) ? "Creatine 15 g (makes up last night)" : "Supplements";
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
                    if (name == null || name.isEmpty()) return;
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
                    msg = "skip".equals(what) ? "Skipped" : "Adding: " + i.getStringExtra("label");
                    break;
                }
                default:
                    return;
            }
            Phone.send(c, e);
            // Redraw only the widget the entry shows up in (a full redraw also rescans screen time and the calendar).
            switch (op) {
                case "water": case "supps": case "food": Widgets.update(c, FoodWidget.class); break;
                case "sleep": case "study": Widgets.update(c, ScheduleWidget.class, SleepStudyWidget.class); break;
                case "prog": Widgets.update(c, DeadlinesWidget.class); break;
                case "sug": Widgets.update(c, InboxWidget.class, MoneyWidget.class, FoodWidget.class); break;
                default: Widgets.update(c);
            }
            if (msg != null) Toast.makeText(c, msg, Toast.LENGTH_SHORT).show();
        } catch (Exception ignored) {}
    }
}
