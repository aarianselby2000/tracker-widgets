package com.tracker.widgets;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.Settings;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

import java.util.Map;

/**
 * The app (4.9, dashboard): Home shows the connection, what's waiting, Sync now and a tile per widget with a live number;
 * a tile opens that widget's page (what it shows + its settings), and the gear opens Settings (link, Claude, updates).
 */
public class MainActivity extends Activity {
    private EditText url;
    private TextView status, textsNote, connText;
    private ImageView connDot;
    private Switch texts;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        setContentView(R.layout.activity_main);
        Bars.pad(findViewById(R.id.app_root), true, true);
        url = findViewById(R.id.url);
        status = findViewById(R.id.status);
        texts = findViewById(R.id.texts);
        textsNote = findViewById(R.id.texts_note);
        connText = findViewById(R.id.conn_text);
        connDot = findViewById(R.id.conn_dot);
        url.setText(WidgetData.url(this));
        findViewById(R.id.gear).setOnClickListener(v -> page(R.id.settings_page));
        findViewById(R.id.det_back).setOnClickListener(v -> page(R.id.home_page));
        findViewById(R.id.set_back).setOnClickListener(v -> page(R.id.home_page));
        ((TextView) findViewById(R.id.h_ver)).setText(Updater.installedName(this));
        findViewById(R.id.save).setOnClickListener(v -> saveAndTest());
        findViewById(R.id.open).setOnClickListener(v ->
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(WidgetData.TRACKER_URL))));
        TextView upd = findViewById(R.id.update_status);
        upd.setText("Version " + Updater.installedName(this) + " (build " + Updater.installedVersion(this) + ")");
        tiles();
        TextView ht = findViewById(R.id.home_title), st = findViewById(R.id.set_title);
        Look.APP.title(ht, big(30), width() - dp(56 + 54));
        Look.APP.title(st, big(25), width() - dp(58));
        Look.APP.dress(findViewById(R.id.home_page));
        Look.APP.dress(findViewById(R.id.settings_page));
        page(R.id.home_page);
        findViewById(R.id.update).setOnClickListener(v -> Updater.check(this, upd));
        TextView show = findViewById(R.id.show_data);
        show.setOnClickListener(v -> {
            boolean open = status.getVisibility() != View.VISIBLE;
            status.setVisibility(open ? View.VISIBLE : View.GONE);
            show.setText(open ? "What the widgets see  ▴" : "What the widgets see  ▾");
        });
        showValues(null);
        // The phone's own widgets: each asks for its access only when you tap it.
        findViewById(R.id.perm_weather_b).setOnClickListener(v -> requestPermissions(new String[]{android.Manifest.permission.ACCESS_COARSE_LOCATION}, 11));
        findViewById(R.id.perm_calendar_b).setOnClickListener(v -> requestPermissions(new String[]{android.Manifest.permission.READ_CALENDAR}, 12));
        findViewById(R.id.perm_screen_b).setOnClickListener(v -> startActivity(new Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)));
        findViewById(R.id.perm_steps_b).setOnClickListener(v -> connectSteps());
        findViewById(R.id.steps_hc).setOnClickListener(v -> openHcHome());
        findViewById(R.id.sync_now).setOnClickListener(v -> {
            if (!Widgets.syncing(this)) BgSyncWorker.start(getApplicationContext(), false);
            syncState();
        });
        findViewById(R.id.sync_signin).setOnClickListener(v -> startActivity(new Intent(this, TrackerWebActivity.class)));
        goalField(R.id.step_goal, "steps_goal", Extras.goal(this), 500);
        goalField(R.id.goal_min, "steps_goal_min", Extras.goalMin(this), 5);
        goalField(R.id.goal_kcal, "steps_goal_kcal", Extras.goalKcal(this), 50);
        goalField(R.id.screen_limit, "screen_limit", Extras.screenLimit(this), 15);
    }

    /** A goal box: saved as you type, once it's at least the minimum. */
    private void goalField(int id, String key, int now, int min) {
        EditText f = findViewById(id);
        f.setText(String.valueOf(now));
        f.addTextChangedListener(new android.text.TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int a, int b, int n) {}
            @Override public void onTextChanged(CharSequence s, int a, int b, int n) {}
            @Override public void afterTextChanged(android.text.Editable s) {
                try {
                    int g = Integer.parseInt(s.toString().trim());
                    if (g >= min) { WidgetData.prefs(MainActivity.this).edit().putInt(key, g).apply(); Widgets.updateAll(MainActivity.this); }
                } catch (NumberFormatException ignored) {}
            }
        });
    }

    private static final String HC_PKG = "com.google.android.apps.healthdata";
    private long hcAsked;

    /** A message under Steps that stays put when you come back to the app (for 15 minutes), plus a quick note at the bottom of the screen. */
    private void stepsMsg(String m, boolean toast) {
        WidgetData.prefs(this).edit().putString("steps_msg", m).putLong("steps_msg_at", System.currentTimeMillis()).apply();
        showExtras();
        if (toast) Toast.makeText(this, m, Toast.LENGTH_LONG).show();
    }

    /** Ask Health Connect for steps; if it isn't on the phone, get it from the Play Store; if it closes without asking, open its permission page. */
    private void connectSteps() {
        int st;
        try { st = StepsHC.status(this); } catch (Throwable e) { st = -1; }
        if (st != androidx.health.connect.client.HealthConnectClient.SDK_AVAILABLE) {
            // Android 13 and older: Health Connect is an app from the Play Store (Android 14+ has it built in).
            stepsMsg("Health Connect isn't ready on this phone, so the Play Store is opening it. Install or update it, then in Samsung Health: "
                    + "⋮ → Settings → Health Connect → allow it to share Steps. Then tap Connect here again.", true);
            openPlayStore(HC_PKG);
            return;
        }
        if (StepsHC.grantedAll(this)) { pickImport(); return; }
        Intent ask;
        try { ask = StepsHC.permissionIntent(this); } catch (Throwable e) { openHealthConnect("Couldn't build Health Connect's request (" + e.getClass().getSimpleName() + ")"); return; }
        hcAsked = android.os.SystemClock.elapsedRealtime();
        Toast.makeText(this, "Opening Health Connect…", Toast.LENGTH_SHORT).show();
        try { startActivityForResult(ask, 13); }
        catch (Throwable e) { openHealthConnect("Health Connect's permission screen wouldn't open (" + e.getClass().getSimpleName() + ")"); }
    }

    /** Pick the Samsung Health export's day summary file (Samsung Health → Settings → Download personal data). */
    private void pickImport() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
        try {
            startActivityForResult(i, 15);
            Toast.makeText(this, "Pick the file that starts with com.samsung.shealth.activity.day_summary", Toast.LENGTH_LONG).show();
        } catch (Throwable e) { stepsMsg("Couldn't open the file picker on this phone.", true); }
    }

    private void openPlayStore(String pkg) {
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + pkg)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; } catch (Throwable ignored) {}
        try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + pkg)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); }
        catch (Throwable e) { Toast.makeText(this, "Search the Play Store for Health Connect.", Toast.LENGTH_LONG).show(); }
    }

    private void askBackground() {
        try {
            if (android.os.Build.VERSION.SDK_INT >= 34 && !StepsHC.grantedBackground(this)) { startActivityForResult(StepsHC.backgroundIntent(this), 14); return; }
        } catch (Throwable ignored) {}
        afterExtras(false);
    }

    /** Health Connect's page for this app, else its home, else its app, else Settings: whichever this phone has. */
    private void openHealthConnect(String why) {
        java.util.List<Intent> tries = new java.util.ArrayList<>();
        if (android.os.Build.VERSION.SDK_INT >= 34) {
            tries.add(new Intent("android.health.connect.action.MANAGE_HEALTH_PERMISSIONS").putExtra(Intent.EXTRA_PACKAGE_NAME, getPackageName()));
            tries.add(new Intent("android.health.connect.action.HEALTH_HOME_SETTINGS"));
        }
        tries.add(new Intent("androidx.health.ACTION_HEALTH_CONNECT_SETTINGS"));
        Intent app = getPackageManager().getLaunchIntentForPackage(HC_PKG);
        if (app != null) tries.add(app);
        for (Intent i : tries) {
            try {
                startActivity(i);
                stepsMsg(why + ", so Health Connect's own page is open. Find App permissions → Tracker Widgets (or Steps) and allow it, then come back.", false);
                return;
            } catch (Throwable ignored) {}
        }
        stepsMsg(why + ", and Health Connect's settings wouldn't open either. Open Settings, search \"Health Connect\", then App permissions → Tracker Widgets → allow Steps.", true);
        try { startActivity(new Intent(Settings.ACTION_SETTINGS)); } catch (Throwable ignored) {}
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] perms, int[] res) {
        super.onRequestPermissionsResult(req, perms, res);
        afterExtras(req == 11);
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        // Steps allowed: then (optionally) reading in the background, so the widget updates on its own.
        if (req == 13) {
            long took = android.os.SystemClock.elapsedRealtime() - hcAsked;
            if (StepsHC.granted(this)) { stepsMsg("✓ Steps allowed", false); askBackground(); }
            // Back in under 1.5 s means Health Connect didn't show anything (it stops asking after "Don't allow" twice).
            else if (took < 1500) openHealthConnect("Health Connect closed without asking (after " + took + " ms)");
            else stepsMsg("Steps weren't allowed. Tap Connect to try again, or allow Steps for Tracker Widgets in Health Connect → App permissions.", false);
        }
        if (req == 14) afterExtras(false);
        if (req == 15 && res == RESULT_OK && data != null && data.getData() != null) {
            android.net.Uri uri = data.getData();
            stepsMsg("Reading the Samsung Health export…", false);
            new Thread(() -> {
                String msg = SamsungImport.run(getApplicationContext(), uri);
                new Handler(Looper.getMainLooper()).post(() -> { stepsMsg(msg, true); Widgets.updateAll(this); showExtras(); });
            }).start();
        }
    }

    /** Refresh the phone's widgets right away (steps read fine while this screen is open), then redraw. */
    private void afterExtras(boolean weather) {
        showExtras();
        new Thread(() -> {
            if (weather) Extras.refreshWeather(getApplicationContext(), true);
            try { if (StepsHC.granted(getApplicationContext())) StepsHC.refresh(getApplicationContext()); } catch (Throwable ignored) {}
            new Handler(Looper.getMainLooper()).post(() -> { Widgets.updateAll(this); showExtras(); });
        }).start();
    }

    private void showExtras() {
        boolean loc = Extras.granted(this, android.Manifest.permission.ACCESS_COARSE_LOCATION);
        ((TextView) findViewById(R.id.perm_weather_t)).setText(loc ? "✓ Using your location" : "Newark, DE until you allow your location");
        ((TextView) findViewById(R.id.perm_weather_b)).setText(loc ? "✓" : "Use location");
        boolean us = Extras.usageAllowed(this);
        ((TextView) findViewById(R.id.perm_screen_t)).setText(us ? "✓ Usage access on (stays on your phone)" : "Needs usage access: find Tracker Widgets in the list and turn it on");
        ((TextView) findViewById(R.id.perm_screen_b)).setText(us ? "✓" : "Allow");
        boolean cal = Extras.granted(this, android.Manifest.permission.READ_CALENDAR);
        ((TextView) findViewById(R.id.perm_calendar_t)).setText(cal ? "✓ Reading your phone's calendars" : "Needs calendar access");
        ((TextView) findViewById(R.id.perm_calendar_b)).setText(cal ? "✓" : "Allow");
        boolean hc = false, all = false;
        String hs;
        try {
            int st = StepsHC.status(this);
            hc = StepsHC.granted(this);
            all = hc && StepsHC.grantedAll(this);
            int primed = WidgetData.prefs(this).getInt("steps_import_n", 0);
            hs = all ? (primed > 0 ? "✓ Connected, with " + primed + " past days from your Samsung Health export. Tap ✓ to import a newer one."
                    : "✓ Connected. Tap Import to fill in past days: in Samsung Health, Settings → Download personal data, then pick the file that starts with "
                    + "com.samsung.shealth.activity.day_summary") : hc ? "✓ Steps connected. Tap More to add calories and active time" : st == androidx.health.connect.client.HealthConnectClient.SDK_AVAILABLE
                    ? "Tap Connect and allow Steps (Samsung Health needs to share Steps with Health Connect too)"
                    : "Needs the Health Connect app from the Play Store (Android " + android.os.Build.VERSION.RELEASE + "): tap Get it";
        } catch (Throwable t) { hs = "Health Connect isn't available here"; }
        String err = WidgetData.prefs(this).getString("steps_err", "");
        if (err.equals("BG")) err = "";
        if (hc && !err.isEmpty()) hs += '\n' + err;

        // The last thing Connect did, kept for 15 minutes so coming back to the app doesn't wipe it.
        String msg = WidgetData.prefs(this).getString("steps_msg", "");
        if (!hc && !msg.isEmpty() && System.currentTimeMillis() - WidgetData.prefs(this).getLong("steps_msg_at", 0) < 15 * 60_000L) hs = msg;
        if (!hc) hs += "\n(Android " + android.os.Build.VERSION.RELEASE + " · Health Connect " + hcState() + ")";
        ((TextView) findViewById(R.id.perm_steps_t)).setText(hs);
        boolean avail = false;
        try { avail = StepsHC.available(this); } catch (Throwable ignored) {}
        ((TextView) findViewById(R.id.perm_steps_b)).setText(all ? (WidgetData.prefs(this).getInt("steps_import_n", 0) > 0 ? "✓" : "Import") : hc ? "More" : avail ? "Connect" : "Get it");
        android.content.SharedPreferences bp = WidgetData.prefs(this);
        ((TextView) findViewById(R.id.det_batt)).setText(bp.getBoolean("bt_ok", false)
                ? "✓ On. Tap 🔋 Battery on the widget to see battery use by app. It counts from " + Battery.EVERY / 60_000 + "-minute readings, so the first numbers show up a little after you start."
                : "Needs a one-time permission from a computer (Developer options → wireless debugging):\nadb shell pm grant com.tracker.widgets android.permission.DUMP\nadb shell pm grant com.tracker.widgets android.permission.PACKAGE_USAGE_STATS");
        refreshTiles();
    }

    /** Health Connect's own screen, where Samsung Health's access (App permissions → Samsung Health) can be checked. */
    private void openHcHome() {
        java.util.List<Intent> tries = new java.util.ArrayList<>();
        if (android.os.Build.VERSION.SDK_INT >= 34) tries.add(new Intent("android.health.connect.action.HEALTH_HOME_SETTINGS"));
        tries.add(new Intent("androidx.health.ACTION_HEALTH_CONNECT_SETTINGS"));
        Intent app = getPackageManager().getLaunchIntentForPackage(HC_PKG);
        if (app != null) tries.add(app);
        for (Intent i : tries) {
            try { startActivity(i); Toast.makeText(this, "App permissions → Samsung Health: allow Steps and Active calories", Toast.LENGTH_LONG).show(); return; }
            catch (Throwable ignored) {}
        }
        Toast.makeText(this, "Open Settings and search for Health Connect.", Toast.LENGTH_LONG).show();
    }

    /** The big button says "Syncing…" until it's done. */
    private void syncState() {
        boolean on = Widgets.syncing(this);
        TextView b = findViewById(R.id.sync_now);
        b.setText(on ? "Syncing…" : "Sync now");
        b.removeCallbacks(syncLook);
        if (on) b.postDelayed(syncLook, 1000);
    }

    private final Runnable syncLook = this::syncState;

    private void showSync() {
        syncState();
        boolean in = TrackerWeb.signedIn(), pc = TrackerRun.pcApp(this);
        String no = TrackerRun.last(this);
        ((TextView) findViewById(R.id.sync_t)).setText(pc
                ? "Your laptop takes in what the widgets send, through Claude Infinite, about 20 seconds after your last tap. When it can't, this phone does it itself"
                        + (in ? "." : ", once you sign in to Claude here.") + (no.isEmpty() ? "" : "\n\nWhy the laptop didn't last time: " + no)
                : in ? "✓ Signed in to Claude here. Sync opens the Tracker out of sight for a few seconds so it adds what the widgets sent. It also runs by itself 20 seconds after your last tap."
                : "Widgets send to the sheet; only the Tracker can add it to your data, so Sync needs to open the Tracker here. Sign in to Claude once to let it.");
        ((TextView) findViewById(R.id.sync_signin)).setText(in ? "Open the Tracker here" : "Sign in to Claude");
        TextView note = findViewById(R.id.h_note);
        note.setText("Sign in to Claude in Settings so Sync can reach the Tracker.");
        note.setVisibility(in || pc && no.isEmpty() ? View.GONE : View.VISIBLE);
    }

    /** What the app sees of Health Connect, in words, for the line under Steps. */
    private String hcState() {
        int st;
        try { st = StepsHC.status(this); } catch (Throwable e) { return "unreadable"; }
        String v = "";
        try { v = " " + getPackageManager().getPackageInfo(HC_PKG, 0).versionName; } catch (Throwable ignored) {}
        if (st == androidx.health.connect.client.HealthConnectClient.SDK_AVAILABLE) return (android.os.Build.VERSION.SDK_INT >= 34 ? "built in" : "app" + v) + ", ready";
        if (st == androidx.health.connect.client.HealthConnectClient.SDK_UNAVAILABLE_PROVIDER_UPDATE_REQUIRED) return "app" + v + ", needs an update";
        return "not installed";
    }

    // ---------- Pages and tiles (4.9) ----------

    private int shown = R.id.home_page;

    private void page(int id) {
        for (int p : new int[]{R.id.home_page, R.id.detail_page, R.id.settings_page}) findViewById(p).setVisibility(p == id ? View.VISIBLE : View.GONE);
        ((android.widget.ScrollView) findViewById(id)).scrollTo(0, 0);
        shown = id;
        Look l = id == R.id.detail_page ? (Look) TILES[curTile][2] : Look.APP;
        findViewById(R.id.app_root).setBackground(l.room(this));
        getWindow().setStatusBarColor(l.bg);
        getWindow().setNavigationBarColor(l.bg);
    }

    /** A title size: grows with the font setting, up to a point. */
    private float big(float sp) { return Math.min(android.util.TypedValue.applyDimension(android.util.TypedValue.COMPLEX_UNIT_SP, sp, getResources().getDisplayMetrics()), dp(sp * 1.3f)); }

    /** How wide a page is inside its edges. */
    private int width() { return getResources().getDisplayMetrics().widthPixels - dp(32); }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (shown != R.id.home_page) { page(R.id.home_page); refreshTiles(); return; }
        super.onBackPressed();
    }

    /** One tile: key, name, look, drawing, settings section on its page (0 = none), what the widget shows, its widget, and a second widget (or null). */
    private static final Object[][] TILES = {
            {"health", "Health", Look.tile("health"), "t_health", R.id.sec_health,
                    "Today's bars for calories, protein, carbs, fat, sodium and caffeine, your water level (what you drank minus what was taken away, with your survival, functional and goal lines), what you ate with a score for each food, and your common foods to add again. Buttons for water, vitamins, creatine with brushing (morning 5 g, night 10 g), Add food and 📷. It also asks about photos Claude is not sure of, and splits shared receipts.\n\nSteps and active time aren't a widget: they go to the Tracker's Health section.", FoodWidget.class, null},
            {"money", "Money", Look.tile("money"), "t_money", 0,
                    "Checking, savings and cash with their change since the 1st, your Mom and Dad cards, this month's spending against last month, and recent entries. Buttons for − Spent, ＋ Got and 📷.", MoneyWidget.class, null},
            {"school", "School", Look.tile("school"), "t_school", 0,
                    "Your estimated GPA and each class's grade, then everything still due, soonest first.", DeadlinesWidget.class, null},
            {"schedule", "Schedule", Look.tile("schedule"), "t_schedule", 0,
                    "You and Miranda's whole day side by side, 12a to 12a, with ‹ › for the rest of the week.\n\nSleep & Study is its own widget: last night and the week, study time by class, and the bed, wake and study buttons.", ScheduleWidget.class, SleepStudyWidget.class},
            {"inbox", "Inbox", Look.tile("inbox"), "t_inbox", R.id.sec_inbox,
                    "What the Tracker found in your email and texts, grouped by section, to add, split or skip with one tap. Sync on this widget also has the Tracker check for new ones.", InboxWidget.class, null},
            {"screen", "Screen time", Look.tile("screen"), "t_screen", R.id.sec_screen,
                    "Today's screen time against your limit, compared with yesterday, the last 7 days, and every app. 🔋 Battery flips it to battery use by app.", ScreenTimeWidget.class, null},
            {"weather", "Weather", Look.tile("weather"), "t_weather", R.id.sec_weather,
                    "Now and feels-like, rain alerts, what to wear, sunrise and sunset, the next hours and the coming days (from Open-Meteo).", WeatherWidget.class, null},
            {"calendar", "Calendar", Look.tile("calendar"), "t_calendar", R.id.sec_calendar,
                    "The month with colored dots from your phone's calendars, and what's coming up beside Miranda's schedule. Tap a day to see just that day.", CalendarWidget.class, null},
    };
    private final java.util.Map<String, TextView> tileVals = new java.util.HashMap<>();
    private String screenToday = "–";

    private int dp(float v) { return Math.round(v * getResources().getDisplayMetrics().density); }

    private void tiles() {
        android.widget.LinearLayout box = findViewById(R.id.tiles);
        box.removeAllViews();
        android.widget.LinearLayout row = null;
        for (int i = 0; i < TILES.length; i++) {
            Object[] t = TILES[i];
            if (i % 2 == 0) {
                row = new android.widget.LinearLayout(this);
                row.setOrientation(android.widget.LinearLayout.HORIZONTAL);
                android.widget.LinearLayout.LayoutParams rp = new android.widget.LinearLayout.LayoutParams(-1, -2);
                if (i > 0) rp.topMargin = dp(10);
                box.addView(row, rp);
            }
            Look look = (Look) t[2];
            android.widget.LinearLayout tile = new android.widget.LinearLayout(this), top = new android.widget.LinearLayout(this);
            tile.setOrientation(android.widget.LinearLayout.VERTICAL);
            tile.setPadding(dp(13), dp(11), dp(11), dp(12));
            tile.setBackground(look.panel(this, 18));
            tile.setForeground(look.press(this, 18));
            top.setGravity(android.view.Gravity.CENTER_VERTICAL);
            TextView name = new TextView(this);
            name.setText(((String) t[1]).toUpperCase(java.util.Locale.US));
            android.graphics.Bitmap pic = Look.pic(this, (String) t[3], dp(42));
            look.title(name, big(17), (width() - dp(10)) / 2 - dp(24 + 6) - (pic == null ? 0 : pic.getWidth()));
            android.widget.FrameLayout left = new android.widget.FrameLayout(this);
            left.addView(name, new android.widget.FrameLayout.LayoutParams(-2, -2));
            top.addView(left, new android.widget.LinearLayout.LayoutParams(0, -2, 1));
            ImageView ic = new ImageView(this);
            ic.setImageBitmap(pic);
            top.addView(ic, new android.widget.LinearLayout.LayoutParams(-2, dp(42)));
            tile.addView(top);
            TextView val = new TextView(this);
            val.setTextColor(0xFFE9EDF2);
            val.setTextSize(14);
            val.setMaxLines(2);
            val.setMinLines(1);
            val.setEllipsize(android.text.TextUtils.TruncateAt.END);
            android.widget.LinearLayout.LayoutParams vp = new android.widget.LinearLayout.LayoutParams(-1, -2);
            vp.topMargin = dp(8);
            tile.addView(val, vp);
            tileVals.put((String) t[0], val);
            final int idx = i;
            tile.setOnClickListener(v -> openTile(idx));
            android.widget.LinearLayout.LayoutParams tp = new android.widget.LinearLayout.LayoutParams(0, -1, 1);
            if (i % 2 == 1) tp.leftMargin = dp(10);
            row.addView(tile, tp);
        }
        refreshTiles();
    }

    private int curTile;

    private void openTile(int i) {
        curTile = i;
        Object[] t = TILES[i];
        Look look = (Look) t[2];
        android.graphics.Bitmap pic = Look.pic(this, (String) t[3], dp(48));
        TextView title = findViewById(R.id.det_title);
        title.setText(((String) t[1]).toUpperCase(java.util.Locale.US));
        look.title(title, big(25), width() - dp(58 + 8) - (pic == null ? 0 : pic.getWidth()));
        ((ImageView) findViewById(R.id.det_icon)).setImageBitmap(pic);
        look.dress(findViewById(R.id.detail_page));
        ((TextView) findViewById(R.id.det_desc)).setText((String) t[5]);
        for (int s : new int[]{R.id.sec_health, R.id.sec_inbox, R.id.sec_screen, R.id.sec_weather, R.id.sec_calendar})
            findViewById(s).setVisibility(s == (int) t[4] ? View.VISIBLE : View.GONE);
        pinRow(t);
        page(R.id.detail_page);
    }

    /** How many of this widget are placed, and buttons that ask the launcher to add one more (on its own, out of any stack). */
    private void pinRow(Object[] t) {
        Class<?> one = (Class<?>) t[6], two = (Class<?>) t[7];
        android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(this);
        int n = m.getAppWidgetIds(new ComponentName(this, one)).length;
        String s = n == 0 ? "Not on your home screen yet." : n == 1 ? "On your home screen once." : "On your home screen " + n + " times.";
        if (two != null) {
            int n2 = m.getAppWidgetIds(new ComponentName(this, two)).length;
            s += n2 == 0 ? " Sleep & Study isn't yet." : " Sleep & Study is" + (n2 > 1 ? " " + n2 + " times." : " too.");
        }
        s += "\n\nTo give it a page of its own: tap Add, then long-press the new widget and drag it to the right edge of the screen to make a new page. "
                + "If it's also in a stack, long-press the stack and remove it from there.";
        ((TextView) findViewById(R.id.det_pin_t)).setText(s);
        findViewById(R.id.det_pin).setOnClickListener(v -> pin(one));
        TextView b2 = findViewById(R.id.det_pin2);
        b2.setVisibility(two == null ? View.GONE : View.VISIBLE);
        if (two != null) b2.setOnClickListener(v -> pin(two));
    }

    private void pin(Class<?> cls) {
        android.appwidget.AppWidgetManager m = android.appwidget.AppWidgetManager.getInstance(this);
        if (!m.isRequestPinAppWidgetSupported()) {
            Toast.makeText(this, "Your launcher doesn't let apps add widgets. Long-press the home screen → Widgets → Tracker Widgets.", Toast.LENGTH_LONG).show();
            return;
        }
        m.requestPinAppWidget(new ComponentName(this, cls), null, null);
    }

    /** The live line on each tile, from what the widgets already have (nothing is downloaded for it). */
    private void refreshTiles() {
        if (tileVals.isEmpty()) return;
        org.json.JSONObject w = WidgetData.w(this);
        set("health", () -> {
            org.json.JSONObject h = w.optJSONObject("h");
            if (h == null || !h.has("kcal")) return "Food, water, supplements";
            double k = h.optDouble("kcal", 0), kt = h.optDouble("kcalT", 0);
            for (org.json.JSONObject e : Phone.pendingOf(this, "food")) k += e.optDouble("kcal", 0);
            return String.format(java.util.Locale.US, "%,d", Math.round(k)) + (kt > 0 ? String.format(java.util.Locale.US, " / %,d", Math.round(kt)) : "") + " kcal";
        });
        set("money", () -> {
            org.json.JSONObject m = w.optJSONObject("m");
            org.json.JSONArray acc = m != null ? m.optJSONArray("acc") : null;
            org.json.JSONObject pick = null;
            for (int i = 0; acc != null && i < acc.length(); i++) {
                org.json.JSONObject a = acc.optJSONObject(i);
                if (a != null && (pick == null || a.optString("name").toLowerCase(java.util.Locale.US).contains("check"))) { if (pick == null || !pick.optString("name").toLowerCase(java.util.Locale.US).contains("check")) pick = a; }
            }
            if (pick == null || pick.isNull("bal")) return "Accounts and spending";
            return Widgets.dollars(pick.optDouble("bal")) + " " + pick.optString("name").toLowerCase(java.util.Locale.US);
        });
        set("school", () -> {
            org.json.JSONArray a = w.optJSONArray("a");
            org.json.JSONObject g = w.optJSONObject("g");
            String due = a == null ? "" : a.length() == 0 ? "Nothing due" : a.length() + " due";
            String gpa = g == null || g.isNull("gpa") ? "" : String.format(java.util.Locale.US, "GPA %.2f", g.optDouble("gpa"));
            return due.isEmpty() && gpa.isEmpty() ? "Grades and what's due" : due + (due.isEmpty() || gpa.isEmpty() ? "" : " · ") + gpa;
        });
        set("schedule", () -> {
            org.json.JSONObject s = w.optJSONObject("s");
            if (s == null || !java.time.LocalDate.now().toString().equals(s.optString("date"))) return "You and Miranda's day";
            org.json.JSONArray me = s.optJSONArray("me");
            java.time.LocalTime t = java.time.LocalTime.now();
            int now = t.getHour() * 60 + t.getMinute();
            for (int i = 0; me != null && i < me.length(); i++) {
                org.json.JSONArray e = me.optJSONArray(i);
                if (e == null || e.optInt(1) <= now) continue;
                return (e.optInt(0) <= now ? "Now: " : Widgets.clock(e.optInt(0)).replace(":00", "").replace(" AM", "a").replace(" PM", "p") + " ") + e.optString(2);
            }
            return "Nothing else today";
        });
        set("inbox", () -> {
            org.json.JSONArray all = w.optJSONArray("i");
            if (all == null) return "Email and texts";
            java.util.Set<String> gone = Phone.pendingSugs(this);
            int n = 0;
            for (int i = 0; i < all.length(); i++) { org.json.JSONArray r = all.optJSONArray(i); if (r != null && !gone.contains(r.optString(0))) n++; }
            return n == 0 ? "All clear" : n + " to add";
        });
        set("screen", () -> Extras.usageAllowed(this) ? screenToday + " today" : "Needs usage access");
        set("weather", () -> {
            org.json.JSONObject cur = new org.json.JSONObject(WidgetData.prefs(this).getString("wx", "{}")).optJSONObject("current");
            if (cur == null) return "Now and the week";
            return Math.round(cur.optDouble("temperature_2m")) + "° · " + Extras.wmo(cur.optInt("weather_code"), cur.optInt("is_day", 1) == 1)[1];
        });
        set("calendar", () -> Extras.granted(this, android.Manifest.permission.READ_CALENDAR) ? "Month and coming up" : "Needs calendar access");
        // Today's screen time is a scan of the day's app use, so it's read off the main thread.
        if (Extras.usageAllowed(this)) new Thread(() -> {
            long midnight = java.time.LocalDate.now().atStartOfDay(java.time.ZoneId.systemDefault()).toInstant().toEpochMilli(), total = 0;
            try { for (long ms : Extras.usage(getApplicationContext(), midnight, System.currentTimeMillis()).values()) total += ms; } catch (Throwable ignored) {}
            String v = Extras.dur(total);
            new Handler(Looper.getMainLooper()).post(() -> { screenToday = v; set("screen", () -> screenToday + " today"); });
        }).start();
    }

    private interface Val { String get() throws Exception; }

    private void set(String key, Val f) {
        TextView t = tileVals.get(key);
        if (t == null) return;
        try { t.setText(f.get()); } catch (Exception e) { t.setText(""); }
    }

    /** 3 min ago → "3m", 2 hours → "2h", 3 days → "3d"; never → "–". */
    private static String shortAgo(long at) {
        if (at <= 0) return "–";
        long m = Math.max(0, (System.currentTimeMillis() - at) / 60_000);
        return m < 1 ? "now" : m < 60 ? m + "m" : m < 48 * 60 ? (m / 60) + "h" : (m / 1440) + "d";
    }

    @Override
    protected void onResume() {
        super.onResume();
        afterExtras(false);
        showSync();
        // Show the saved state without treating it as a tap.
        texts.setOnCheckedChangeListener(null);
        texts.setChecked(WidgetData.prefs(this).getBoolean(TextListener.PREF_ON, false));
        texts.setOnCheckedChangeListener((s, on) -> {
            WidgetData.prefs(this).edit().putBoolean(TextListener.PREF_ON, on).apply();
            if (on && !hasAccess()) startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS));
            showTexts();
        });
        showTexts();
        showValues(null);
        if (shown == R.id.detail_page) pinRow(TILES[curTile]);   // back from Android's "Add to home screen" box
    }

    private boolean hasAccess() {
        String flat = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        return flat != null && flat.contains(new ComponentName(this, TextListener.class).flattenToString());
    }

    private void showTexts() {
        boolean on = WidgetData.prefs(this).getBoolean(TextListener.PREF_ON, false);
        int n = WidgetData.prefs(this).getInt("texts_sent", 0);
        String s;
        if (!on) s = "Off. Nothing from your texts leaves the phone.";
        else if (!hasAccess()) s = "Almost: allow notification access for Tracker Widgets on the screen that opened (or Settings → Notifications → Device & app notifications), then come back.";
        else s = "On. New texts go to the Tracker's Inbox" + (n > 0 ? " (" + n + " so far)" : "") + ". Sign-in codes are skipped.";
        if (on && !WidgetData.canSend(this)) s += " Paste the phone link above first.";
        textsNote.setText(s);
    }

    private void saveAndTest() {
        String u = url.getText().toString().trim();
        WidgetData.prefs(this).edit().putString(WidgetData.KEY_URL, u).apply();
        connText.setText("Checking the link…");
        new Thread(() -> {
            String err = WidgetData.refresh(getApplicationContext());
            if (err == null && Phone.unsent(getApplicationContext()) > 0) Phone.flush(getApplicationContext());
            new Handler(Looper.getMainLooper()).post(() -> {
                BaseWidget.schedule(this);
                Widgets.updateAll(this);
                showValues(err);
                showTexts();
            });
        }).start();
    }

    private void showValues(String err) {
        Map<String, String> d = WidgetData.load(this);
        int dot;
        String conn;
        if (err != null) { dot = 0xFFF07070; conn = err; }
        else if (d.isEmpty()) { dot = 0xFF9AA4B1; conn = WidgetData.url(this).isEmpty() ? "Not set up yet: paste your phone link below." : "Tap Save and test to connect."; }
        else {
            dot = WidgetData.canSend(this) ? 0xFF55B981 : 0xFFF0A040;
            conn = "Connected · " + Widgets.asOf(d.get("updated"), WidgetData.fetchedAt(this))
                    + (WidgetData.canSend(this) ? "" : "\nThis link can only read: paste the phone link to add things from widgets.");
        }
        String wait = Phone.waitingNote(this);
        if (!wait.isEmpty()) conn += "\n" + wait;
        String art = WidgetData.prefs(this).getString("art_err", "");   // why a widget shows its older look (5.8)
        if (!art.isEmpty()) conn += "\nThe new look didn't draw (" + (art.length() > 160 ? art.substring(0, 160) + "…" : art) + ")";
        connText.setText(conn);
        connDot.setColorFilter(dot);
        // Home: one word for the connection, and three numbers.
        ((ImageView) findViewById(R.id.h_dot)).setColorFilter(dot);
        ((TextView) findViewById(R.id.h_conn)).setText(err != null ? "Can't reach the sheet" : d.isEmpty() ? (WidgetData.url(this).isEmpty() ? "Not set up: open Settings" : "Not connected")
                : WidgetData.canSend(this) ? "Connected" : "Read-only link");
        ((TextView) findViewById(R.id.st_wait)).setText(String.valueOf(Phone.pending(this).size()));
        ((TextView) findViewById(R.id.st_sync)).setText(shortAgo(WidgetData.fetchedAt(this)));
        ((TextView) findViewById(R.id.st_tracker)).setText(shortAgo(Phone.updatedAt(this)));
        StringBuilder s = new StringBuilder();
        String dg = WidgetData.prefs(this).getString("steps_diag", "");
        if (!dg.isEmpty()) s.append("steps: ").append(dg).append("\n\n");
        if (d.isEmpty()) s.append("No values yet.");
        else for (Map.Entry<String, String> e : d.entrySet()) {
            if (e.getKey().startsWith("json")) continue;
            s.append(e.getKey()).append(": ").append(e.getValue()).append('\n');
        }
        status.setText(s.toString());
    }
}
