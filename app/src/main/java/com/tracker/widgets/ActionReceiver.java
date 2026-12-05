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

    private static int num(String s) {
        try { return Integer.parseInt(s); } catch (Exception e) { return -1; }
    }

    @Override
    public void onReceive(Context c, Intent i) {
        String op = i.getStringExtra("op");
        if (op == null || op.equals("none")) return;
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
