package com.tracker.widgets;

import android.app.Activity;
import android.app.DatePickerDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.BitmapDrawable;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.text.InputType;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;

/**
 * The forms the widgets open, each in its section's look (see Look): Add food (or a photo of food, a label or a receipt, shared or not),
 * an answer typed to a question about a photo, Add entry (Money's own fields, or a receipt photo) and Quick add (Inbox).
 */
public class EntryActivity extends Activity {
    static final int INK = 0xFFE9EDF2, SUNK = 0x66000000;

    static final List<String> CATS = Arrays.asList("Food", "Supplies", "Gifts", "Fun", "Bill");
    static final List<String> INCOME = Arrays.asList("Paycheck", "From family", "Paid back", "Financial aid", "Refund", "Gift received", "Other income");
    static final List<String> MOVES = Arrays.asList("To savings", "From savings", "ATM withdrawal", "Cash deposit");
    static final String[] CARD_VALUES = {"Self", "Mom", "Dad", "Cash"};
    static final String[] CARD_LABELS = {"My card", "Mom", "Dad", "Cash"};
    static final int REQ_CAMERA = 1, REQ_PICK = 2;

    private LinearLayout box;
    private String mode;
    private Look look;                      // the section's colors
    private Typeface cond, mono;

    // photo state
    private String photoB64;
    private File camFile;
    private LinearLayout photoBox, payRow;
    private ImageView preview;
    private TextView photoMsg;
    private String pay = "Self";
    private boolean shared;                 // "Shared meal": a receipt is asked about before anything is logged (5.8)
    private final List<View> textOnly = new ArrayList<>(), photoOnly = new ArrayList<>();   // Add food: what shows without a photo, and with one
    private final List<View> manualOnly = new ArrayList<>();
    private EditText mainText;

    @Override
    protected void onCreate(Bundle b) {
        mode = getIntent().getStringExtra("mode");
        if (mode == null) mode = "food";
        look = Look.of(mode);
        setTheme(look == Look.MONEY ? R.style.EntryTheme_Money : look == Look.INBOX ? R.style.EntryTheme_Inbox : look == Look.STUDY ? R.style.EntryTheme_Study : R.style.EntryTheme);   // the cursor and the date and time pickers
        super.onCreate(b);
        cond = Typeface.create("sans-serif-condensed", Typeface.BOLD);
        mono = Typeface.create("monospace", Typeface.BOLD);
        ScrollView scroll = new ScrollView(this);
        box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(dp(20), dp(18), dp(20), dp(12));
        box.setClipToPadding(false);   // the main button's glow
        scroll.addView(box);
        scroll.setBackground(look.panel(this));
        scroll.setClipToOutline(true);
        setContentView(scroll, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        getWindow().setLayout(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        if (b != null) {
            photoB64 = b.getString("photo");
            String cf = b.getString("camFile");
            if (cf != null) camFile = new File(cf);
            pay = b.getString("pay", "Self");
            shared = b.getBoolean("shared");
        }
        if (!WidgetData.canSend(this)) {
            header("SET UP FIRST", null);
            note("Open the Tracker Widgets app and paste your phone link, then try again.");
            primary("OK", this::finish);
            return;
        }
        if (mode.equals("money")) money(getIntent().getStringExtra("dir"));
        else if (mode.equals("quick")) quick();
        else if (mode.equals("study")) studyDone();
        else if (mode.equals("studystart")) studyStart();
        else if (mode.equals("ask")) ask();
        else food();
        if (b == null && getIntent().getBooleanExtra("camera", false)) takePhoto();
        else if (photoB64 != null) showPhoto(null);
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (photoB64 != null && photoB64.length() < 400000) out.putString("photo", photoB64);
        if (camFile != null) out.putString("camFile", camFile.getAbsolutePath());
        out.putString("pay", pay);
        out.putBoolean("shared", shared);
    }

    // ---------- Health: Add food ----------

    private void food() {
        header("ADD FOOD", "food");
        mainText = field(FOOD_HINT, true);
        textOnly.add(hint("Logged at this time. The Tracker estimates calories and nutrients the next time it's open."));
        photoSection("Or a photo of the food, a nutrition label or a receipt");
        foodGo = primary("Add", () -> {
            String s = mainText.getText().toString().trim();
            if (photoB64 != null) { sendPhoto(s); return; }
            if (s.isEmpty()) { mainText.setError("Type what you ate, or add a photo"); return; }
            send(new JSONObject().put("op", "food").put("text", cut(s, 300)), "Added. The Tracker estimates it when it next opens.");
        });
    }

    private static final String FOOD_HINT = "What did you eat or drink? e.g. 2 eggs, toast, OJ";
    private TextView foodGo;

    /** With a photo, Add food is: the photo, Shared meal, a note, and how it was paid. Without one, just what you ate. */
    private void foodLayout() {
        if (!mode.equals("food") || photoBox == null) return;
        boolean photo = photoB64 != null;
        for (View v : textOnly) v.setVisibility(photo ? View.GONE : View.VISIBLE);
        photoBox.setVisibility(photo ? View.VISIBLE : View.GONE);
        ViewGroup to = photo ? photoBox : box;
        if (mainText.getParent() != to) {
            ((ViewGroup) mainText.getParent()).removeView(mainText);
            to.addView(mainText, photo ? photoBox.indexOfChild(sharedRow) + 1 : 1);   // under the switch, or under the title
        }
        mainText.setHint(photo ? "Add a note (optional), e.g. ate half" : FOOD_HINT);
        mainText.setMinLines(photo ? 1 : 2);
        foodGo.setText(photo ? "Send photo" : "Add");
    }

    // ---------- Health: an answer typed to a question about a photo ----------

    private void ask() {
        header("YOUR ANSWER", "ask");
        String id = getIntent().getStringExtra("ask"), q = getIntent().getStringExtra("q");
        note(q == null || q.isEmpty() ? "What was it?" : q);
        mainText = field("e.g. chicken, with extra sauce", true);
        hint("The Tracker estimates it with your answer and logs it the next time it's open.");
        primary("Save answer", () -> {
            String s = mainText.getText().toString().trim();
            if (s.isEmpty()) { mainText.setError("Type an answer first"); return; }
            if (id == null || id.isEmpty()) { finish(); return; }
            send(new JSONObject().put("op", "ask").put("ask", id).put("text", cut(s, 200)), "Saved. It's logged when the Tracker next opens.");
        });
        mainText.requestFocus();
    }

    // ---------- Schedule: studying (what you're working on, and the times when you stop) ----------

    private String studyKind = "hw";
    private int studyFocus = 4;
    private final List<String[]> parts = new ArrayList<>();   // [class, working on] already picked ("Add another")
    private String stCls = "", stWhat = "";
    private final String[] times = new String[2];               // "HH:MM" started, stopped

    /**
     * What you're working on: what's already picked (tap to remove), class chips from School, that class's open assignments,
     * a box to type it, and "＋ Add another" for when one session covers more than one class or assignment.
     */
    private EditText pairPicker() {
        JSONObject w = WidgetData.w(this);
        JSONArray a = w.optJSONArray("a");   // School's open items: [id, name, class, due, "e"|"h", status]
        List<String> classes = new ArrayList<>();
        JSONArray cl = w.optJSONArray("cl");   // all of School's classes (Tracker v79+)
        for (int i = 0; cl != null && i < cl.length(); i++) { String x = cl.optString(i).trim(); if (!x.isEmpty() && !classes.contains(x)) classes.add(x); }
        for (int i = 0; a != null && i < a.length(); i++) {
            JSONArray r = a.optJSONArray(i);
            String x = r == null ? "" : r.optString(2).trim();
            if (!x.isEmpty() && !classes.contains(x)) classes.add(x);
        }
        Flow added = new Flow(this);
        box.addView(added, full());
        label("CLASS");
        Flow cf = new Flow(this);
        box.addView(cf, full());
        label("WORKING ON");
        Flow af = new Flow(this);
        box.addView(af, full());
        EditText other = field("Or type it, e.g. chapter 5 reading", false);
        TextView more = chip("＋ Add another class or assignment", false);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(10);
        box.addView(more, lp);
        Runnable[] draw = new Runnable[1];
        draw[0] = () -> {
            added.removeAllViews();
            for (String[] p : parts) {
                TextView t = chip((p[0].isEmpty() ? "" : p[0]) + (p[0].isEmpty() || p[1].isEmpty() ? "" : " · ") + p[1] + "   ✕", true);
                t.setOnClickListener(v -> { parts.remove(p); draw[0].run(); });
                added.addView(t);
            }
            cf.removeAllViews();
            for (String x : classes) {
                TextView t = chip(x, x.equals(stCls));
                t.setOnClickListener(v -> { stCls = x.equals(stCls) ? "" : x; stWhat = ""; draw[0].run(); });
                cf.addView(t);
            }
            if (classes.isEmpty()) cf.addView(chip("No classes in School yet", false));
            af.removeAllViews();
            int shown = 0;
            for (int i = 0; a != null && i < a.length(); i++) {
                JSONArray r = a.optJSONArray(i);
                if (r == null) continue;
                String name = r.optString(1), cls = r.optString(2);
                if (!stCls.isEmpty() && !stCls.equals(cls)) continue;
                TextView t = chip(("e".equals(r.optString(4)) ? "Exam: " : "") + name, name.equals(stWhat));
                t.setOnClickListener(v -> { stWhat = name.equals(stWhat) ? "" : name; if (stCls.isEmpty()) stCls = cls; draw[0].run(); });
                af.addView(t);
                shown++;
            }
            if (shown == 0) af.addView(chip(stCls.isEmpty() ? "Nothing open in School" : "Nothing open for this class", false));
        };
        more.setOnClickListener(v -> {
            String[] cur = current(other);
            if (cur[0].isEmpty() && cur[1].isEmpty()) { other.setError("Pick a class or assignment (or type one) first"); return; }
            if (parts.size() >= 6) return;
            parts.add(cur);
            stCls = "";
            stWhat = "";
            other.setText("");
            draw[0].run();
            Toast.makeText(this, "Added. Pick the next one.", Toast.LENGTH_SHORT).show();
        });
        draw[0].run();
        return other;
    }

    private String[] current(EditText other) {
        String typed = other.getText().toString().trim();
        return new String[]{stCls, typed.isEmpty() ? stWhat : typed};
    }

    /** Everything picked: the ones added, plus what's selected now. */
    private List<String[]> allParts(EditText other) {
        List<String[]> out = new ArrayList<>(parts);
        String[] cur = current(other);
        if (!cur[0].isEmpty() || !cur[1].isEmpty()) out.add(cur);
        return out;
    }

    /** The first pair is the session's class / working on; the rest go in "more". */
    private void putParts(JSONObject e, List<String[]> ps) throws Exception {
        JSONArray m = new JSONArray();
        for (int i = 1; i < ps.size(); i++) m.put(new JSONObject().put("cls", cut(ps.get(i)[0], 60)).put("what", cut(ps.get(i)[1], 100)));
        e.put("cls", ps.isEmpty() ? "" : cut(ps.get(0)[0], 60)).put("what", ps.isEmpty() ? "" : cut(ps.get(0)[1], 100)).put("more", m);
    }

    private void studyStart() {
        header("START STUDYING", "study");
        hint("What are you working on? Pick the class and assignment, or type it. Working on more than one? Add another.");
        EditText other = pairPicker();
        hint("Starts now. The Tracker saves it the next time it's open (or on ⟳ Sync).");
        primary("Start studying", () -> {
            List<String[]> ps = allParts(other);
            JSONObject e = new JSONObject().put("op", "study").put("do", "start");
            putParts(e, ps);
            send(e, "Timer started" + (ps.isEmpty() || ps.get(0)[0].isEmpty() ? "" : " for " + ps.get(0)[0]) + ".");
        });
    }

    private static String hhmm(int min) { min = ((min % 1440) + 1440) % 1440; return String.format(java.util.Locale.US, "%02d:%02d", min / 60, min % 60); }
    private static int mins(String hm) { String[] q = hm.split(":"); return Integer.parseInt(q[0]) * 60 + Integer.parseInt(q[1]); }
    private static String clock12(String hm) { int m = mins(hm), h = m / 60 % 12; return (h == 0 ? 12 : h) + ":" + String.format(java.util.Locale.US, "%02d", m % 60) + (m >= 720 ? " PM" : " AM"); }

    private void studyDone() {
        header("DONE STUDYING", "study");
        // When it started (the Tracker's, or a start sent from this phone it hasn't saved yet) and what it was for; stopped: now.
        JSONObject s = WidgetData.w(this).optJSONObject("s"), st = s != null ? s.optJSONObject("st") : null;
        String start = st != null ? st.optString("start") : "";
        JSONArray sp = st != null ? st.optJSONArray("parts") : null;
        parts.clear();
        for (int i = 0; sp != null && i < sp.length(); i++) { JSONObject p = sp.optJSONObject(i); if (p != null) parts.add(new String[]{p.optString("cls"), p.optString("what")}); }
        for (JSONObject e : Phone.pendingOf(this, "study")) {
            if (!"start".equals(e.optString("do"))) continue;
            start = e.optString("hm", start);
            parts.clear();
            if (!e.optString("cls").isEmpty() || !e.optString("what").isEmpty()) parts.add(new String[]{e.optString("cls"), e.optString("what")});
            JSONArray m = e.optJSONArray("more");
            for (int i = 0; m != null && i < m.length(); i++) { JSONObject p = m.optJSONObject(i); if (p != null) parts.add(new String[]{p.optString("cls"), p.optString("what")}); }
        }
        java.time.LocalTime now = java.time.LocalTime.now();
        int nowMin = now.getHour() * 60 + now.getMinute();
        times[0] = start.matches("\\d{1,2}:\\d{2}") ? hhmm(mins(start)) : hhmm(nowMin - 60);
        times[1] = hhmm(nowMin);
        label("WHEN · TAP A TIME TO CHANGE IT");
        Flow row = new Flow(this);
        box.addView(row, full());
        TextView sb = tinted("", 0), eb = tinted("", 0), len = new TextView(this);
        len.setTextColor(look.label);
        len.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        len.setPadding(dp(4), dp(8), 0, dp(8));
        row.addView(sb);
        row.addView(eb);
        row.addView(len);
        Runnable show = () -> {
            sb.setText("Started " + clock12(times[0]));
            eb.setText("Stopped " + clock12(times[1]));
            int d = ((mins(times[1]) - mins(times[0])) % 1440 + 1440) % 1440;
            len.setText(d / 60 > 0 ? (d / 60) + "h " + (d % 60) + "m" : (d % 60) + " min");
        };
        show.run();
        for (int k = 0; k < 2; k++) {
            final int which = k;
            (k == 0 ? sb : eb).setOnClickListener(v -> {
                int m = mins(times[which]);
                new android.app.TimePickerDialog(this, (tp, h, mi) -> { times[which] = hhmm(h * 60 + mi); show.run(); }, m / 60, m % 60, false).show();
            });
        }
        label("WORKED ON");
        EditText other = pairPicker();
        label("WHAT WAS IT");
        Flow kinds = new Flow(this);
        box.addView(kinds, full());
        label("HOW LOCKED IN WERE YOU");
        Flow focus = new Flow(this);
        box.addView(focus, full());
        String[][] ks = {{"hw", "Homework"}, {"study", "Studying"}, {"both", "Both"}};
        String[] fl = {"1 Not really", "2 Distracted", "3 On and off", "4 Focused", "5 Locked in"};
        Runnable[] draw = new Runnable[1];
        draw[0] = () -> {
            kinds.removeAllViews();
            for (String[] x : ks) { TextView t = chip(x[1], x[0].equals(studyKind)); t.setOnClickListener(v -> { studyKind = x[0]; draw[0].run(); }); kinds.addView(t); }
            focus.removeAllViews();
            for (int i = 0; i < fl.length; i++) { final int f = i + 1; TextView t = chip(fl[i], f == studyFocus); t.setOnClickListener(v -> { studyFocus = f; draw[0].run(); }); focus.addView(t); }
        };
        draw[0].run();
        hint("The Tracker saves the session with these times the next time it's open (or on ⟳ Sync).");
        primary("Done studying", () -> {
            int d = ((mins(times[1]) - mins(times[0])) % 1440 + 1440) % 1440;
            if (d < 5) { Toast.makeText(this, "That's under 5 minutes. Check the times.", Toast.LENGTH_LONG).show(); return; }
            JSONObject e = new JSONObject().put("op", "study").put("do", "stop").put("kind", studyKind).put("focus", studyFocus)
                    .put("start", times[0]).put("end", times[1]);
            putParts(e, allParts(other));
            send(e, "Stopped: " + (d / 60 > 0 ? (d / 60) + "h " : "") + (d % 60) + "m. The Tracker logs it when it next opens.");
        });
    }

    // ---------- Inbox: Quick add ----------

    private void quick() {
        header("QUICK ADD", "quick");
        mainText = field("A plan, a purchase, an assignment, food… e.g. dinner with Sam Fri 7pm", true);
        hint("Claude sorts it into the right section the next time the Tracker checks, and it shows up in the Inbox widget to add with one tap.");
        primary("Send to the Inbox", () -> {
            String s = mainText.getText().toString().trim();
            if (s.isEmpty()) { mainText.setError("Type something first"); return; }
            send(new JSONObject().put("op", "quick").put("text", cut(s, 300)), "Sent to the Inbox.");
        });
    }

    // ---------- Money: Add entry (the same fields as the Tracker's form) ----------

    private LocalDate date = LocalDate.now();
    private String dir = "out", type = "Food", card = "Self";

    private void money(String dir0) {
        ImageView scene = header("ADD ENTRY", dir0 == null ? "out" : dir0);
        JSONObject m = WidgetData.w(this).optJSONObject("m");
        List<String> cats = list(m, "cats", CATS), income = list(m, "income", INCOME), moves = list(m, "moves", MOVES);
        dir = dir0 == null ? "out" : dir0;

        LinearLayout seg = new LinearLayout(this);   // Spent | Received | Moved, like the Tracker's form
        seg.setBackground(round(SUNK, look.tint(0x55), 11));
        seg.setPadding(dp(3), dp(3), dp(3), dp(3));
        String[][] dirs = {{"out", "− Spent"}, {"in", "＋ Received"}, {"move", "⇄ Moved"}};
        LinearLayout.LayoutParams sl = full();
        sl.topMargin = dp(14);
        box.addView(seg, sl);
        manualOnly.add(seg);

        // the amount, on a receipt, with the day it was
        LinearLayout slip = new LinearLayout(this), top = new LinearLayout(this), sum = new LinearLayout(this);
        slip.setOrientation(LinearLayout.VERTICAL);
        slip.setBackground(look.receipt(this));
        slip.setPadding(dp(14), dp(10), dp(10), dp(12));
        top.setGravity(Gravity.CENTER_VERTICAL);
        TextView al = small("AMOUNT"), dateChip = tinted("", R.drawable.ic_calendar);
        Runnable showDate = () -> dateChip.setText((date.equals(LocalDate.now()) ? "Today, " : "") + date.format(DateTimeFormatter.ofPattern("EEE MMM d", Locale.US)));
        showDate.run();
        dateChip.setOnClickListener(v -> new DatePickerDialog(this, (dp, y, mo, d) -> { date = LocalDate.of(y, mo + 1, d); showDate.run(); },
                date.getYear(), date.getMonthValue() - 1, date.getDayOfMonth()).show());
        al.measure(0, 0);
        dateChip.measure(0, 0);
        if (al.getMeasuredWidth() + dateChip.getMeasuredWidth() > formWidth() - dp(40 + 24 + 12)) { top.setOrientation(LinearLayout.VERTICAL); top.setGravity(Gravity.START); top.addView(al); top.addView(dateChip, wrap()); }   // no room side by side
        else { top.addView(al, weight(1, dp(8))); top.addView(dateChip); }
        slip.addView(top, full());
        sum.setGravity(Gravity.CENTER_VERTICAL);
        TextView dollar = new TextView(this);
        dollar.setText("$");
        dollar.setTypeface(mono);
        dollar.setTextColor(look.accent);
        dollar.setTextSize(TypedValue.COMPLEX_UNIT_SP, 32);
        sum.addView(dollar);
        EditText amount = new EditText(this);
        amount.setHint("0.00");
        amount.setContentDescription("Amount in dollars");
        amount.setHintTextColor(look.tint(0x66));
        amount.setTextColor(0xFFFFF3CF);
        amount.setSingleLine(true);
        amount.setInputType(InputType.TYPE_CLASS_NUMBER | InputType.TYPE_NUMBER_FLAG_DECIMAL);
        amount.setTypeface(mono);
        amount.setTextSize(TypedValue.COMPLEX_UNIT_SP, 32);
        amount.setBackground(null);
        amount.setPadding(dp(8), dp(2), dp(4), dp(2));
        sum.addView(amount, weight(1, 0));
        slip.addView(sum, full());
        LinearLayout.LayoutParams pl = full();
        pl.topMargin = dp(12);
        box.addView(slip, pl);
        manualOnly.add(slip);
        EditText source = field("Description, e.g. Chick Fil A", false);
        source.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_WORDS);
        manualOnly.add(source);

        TextView typeLabel = label("CATEGORY");
        manualOnly.add(typeLabel);
        Flow types = new Flow(this);
        box.addView(types, full());
        manualOnly.add(types);
        TextView cardLabel = label("CARD");
        Flow cards = new Flow(this);
        box.addView(cards, full());

        Runnable[] redraw = new Runnable[1];
        redraw[0] = () -> {
            seg.removeAllViews();
            for (String[] d : dirs) {
                boolean on = d[0].equals(dir);
                TextView t = new TextView(this);
                t.setText(d[1]);
                t.setGravity(Gravity.CENTER);
                t.setMaxLines(1);
                t.setTypeface(Typeface.DEFAULT_BOLD);
                t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
                t.setTextColor(on ? look.on : look.label);
                t.setPadding(dp(2), dp(10), dp(2), dp(10));
                fit(t, (formWidth() - dp(40 + 6)) / 3 - dp(6));
                if (on) t.setBackground(lit(9));
                t.setSelected(on);
                t.setOnClickListener(v -> { dir = d[0]; type = null; redraw[0].run(); });
                seg.addView(t, weight(1, 0));
            }
            scene.setImageBitmap(Look.pic(this, photoB64 != null ? "out" : dir, dp(SCENE)));
            List<String> opts = dir.equals("in") ? income : dir.equals("move") ? moves : cats;
            if (type == null || !opts.contains(type)) type = dir.equals("in") ? opts.get(opts.size() - 1) : opts.get(0);
            typeLabel.setText(dir.equals("in") ? "TYPE" : dir.equals("move") ? "MOVE" : "CATEGORY");
            types.removeAllViews();
            for (String o : opts) {
                TextView t = chip(o, o.equals(type), Look.pic(this, "MI_" + o, dp(20)) != null ? "MI_" + o : dir.equals("in") ? "MI_Other income" : "MI_Supplies");
                t.setOnClickListener(v -> { type = o; redraw[0].run(); });
                types.addView(t);
            }
            boolean photo = photoB64 != null;
            for (View v : manualOnly) v.setVisibility(photo ? View.GONE : View.VISIBLE);
            int cv = dir.equals("move") && !photo ? View.GONE : View.VISIBLE;
            cardLabel.setVisibility(cv);
            cards.setVisibility(cv);
            cardLabel.setText(photo ? "PAID WITH" : "CARD");
            cards.removeAllViews();
            for (int i = 0; i < CARD_VALUES.length; i++) {
                String val = CARD_VALUES[i];
                TextView t = chip(CARD_LABELS[i], val.equals(card), "card_" + val);
                t.setOnClickListener(v -> { card = val; pay = val; redraw[0].run(); });
                cards.addView(t);
            }
        };
        redraw[0].run();
        moneyRedraw = redraw[0];
        if (!getIntent().getBooleanExtra("camera", false)) amount.requestFocus();

        photoSection("Or snap the receipt: Claude reads the total (and logs any food on it)");
        primary("Add entry", () -> {
            if (photoB64 != null) { pay = card; sendPhoto(""); return; }
            double a;
            try { a = Double.parseDouble(amount.getText().toString().replace("$", "").replace(",", "").trim()); } catch (Exception e) { a = 0; }
            if (!(a > 0)) { amount.setError("Enter an amount above $0"); return; }
            String s = source.getText().toString().trim();
            if (s.isEmpty()) { source.setError(dir.equals("out") ? "Add a short description, like where you bought it" : "Add a short description, like where it came from"); return; }
            send(new JSONObject().put("op", "money").put("dir", dir).put("date", date.toString()).put("amount", Math.round(a * 100) / 100.0)
                    .put("type", type).put("source", cut(s, 80)).put("card", dir.equals("move") ? "Self" : card), "Added " + s + ". It goes into Money when the Tracker next opens.");
        });
    }

    private Runnable moneyRedraw;

    // ---------- photos ----------

    private void photoSection(String title) {
        TextView l = label(title.toUpperCase(Locale.US));
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.addView(iconButton("Take photo", R.drawable.ic_camera, v -> takePhoto()), weight(1, dp(6)));
        row.addView(iconButton("Choose photo", R.drawable.ic_photos, v -> pickPhoto()), weight(1, 0));
        LinearLayout.LayoutParams rl = full();
        rl.topMargin = dp(6);
        box.addView(row, rl);
        textOnly.add(l);
        textOnly.add(row);

        photoBox = new LinearLayout(this);
        photoBox.setOrientation(LinearLayout.VERTICAL);
        photoBox.setVisibility(View.GONE);
        FrameLayout frame = new FrameLayout(this);
        preview = new ImageView(this);
        preview.setScaleType(ImageView.ScaleType.CENTER_CROP);
        preview.setBackground(round(SUNK, look.tint(0x55), 12));
        preview.setClipToOutline(true);
        frame.addView(preview, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(170)));
        TextView remove = chip("✕  Remove", false);
        remove.setBackground(round(Look.alpha(look.bg, 0xE6), look.tint(0x88), 18));
        remove.setOnClickListener(v -> { photoB64 = null; photoBox.setVisibility(View.GONE); if (moneyRedraw != null) moneyRedraw.run(); foodLayout(); });
        FrameLayout.LayoutParams rp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.TOP | Gravity.END);
        rp.setMargins(0, dp(8), dp(8), 0);
        frame.addView(remove, rp);
        LinearLayout.LayoutParams fl = full();
        fl.topMargin = dp(10);
        photoBox.addView(frame, fl);
        photoMsg = new TextView(this);
        photoMsg.setTextColor(look.muted);
        photoMsg.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        LinearLayout.LayoutParams ml = full();
        ml.topMargin = dp(6);
        photoBox.addView(photoMsg, ml);
        if (mode.equals("food")) {
            photoBox.addView(sharedRow = sharedRow());
            TextView pl = small("PAID WITH (FOR A RECEIPT)");
            LinearLayout.LayoutParams pll = full();
            pll.topMargin = dp(12);
            photoBox.addView(pl, pll);
            payRow = new Flow(this);
            photoBox.addView(payRow, full());
            drawPay();
        }
        box.addView(photoBox, full());
    }

    private View sharedRow;

    /** The "Shared meal" switch: a receipt is then split on the Health widget before anything is logged. */
    private View sharedRow() {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setBackground(round(look.tint(0x1A), look.tint(0x40), 12));
        row.setPadding(dp(14), dp(10), dp(12), dp(10));
        LinearLayout words = new LinearLayout(this);
        words.setOrientation(LinearLayout.VERTICAL);
        TextView a = new TextView(this), b = new TextView(this);
        a.setText("Shared meal");
        a.setTextColor(INK);
        a.setTypeface(Typeface.DEFAULT_BOLD);
        a.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        b.setText("Asks what was yours on the receipt before anything is logged");
        b.setTextColor(look.muted);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        words.addView(a);
        words.addView(b);
        row.addView(words, weight(1, dp(10)));
        android.widget.Switch s = new android.widget.Switch(this);
        s.setChecked(shared);
        s.setThumbTintList(new android.content.res.ColorStateList(new int[][]{{android.R.attr.state_checked}, {}}, new int[]{look.accent, 0xFFB7BFCA}));
        s.setTrackTintList(new android.content.res.ColorStateList(new int[][]{{android.R.attr.state_checked}, {}}, new int[]{look.tint(0x88), 0x44FFFFFF}));
        s.setContentDescription("Shared meal");
        s.setOnCheckedChangeListener((v, on) -> shared = on);
        row.addView(s);
        row.setOnClickListener(v -> s.toggle());
        LinearLayout.LayoutParams lp = full();
        lp.topMargin = dp(10);
        row.setLayoutParams(lp);
        return row;
    }

    private void drawPay() {
        if (payRow == null) return;
        payRow.removeAllViews();
        String[] vals = {"Self", "Mom", "Dad", "Cash", "skip"}, labels = {"My card", "Mom", "Dad", "Cash", "Not in Money"};
        for (int i = 0; i < vals.length; i++) {
            String val = vals[i];
            TextView t = chip(labels[i], val.equals(pay), "card_" + val);
            t.setOnClickListener(v -> { pay = val; drawPay(); });
            payRow.addView(t);
        }
    }

    private void takePhoto() {
        try {
            File dir = new File(getCacheDir(), "photos");
            dir.mkdirs();
            camFile = new File(dir, "photo-" + System.currentTimeMillis() + ".jpg");
            Uri uri = FileProvider.getUriForFile(this, getPackageName() + ".files", camFile);
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, uri)
                    .addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(i, REQ_CAMERA);
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "No camera app found. Choose a photo instead.", Toast.LENGTH_LONG).show();
        } catch (Exception e) {
            Toast.makeText(this, "Couldn't open the camera (" + e.getClass().getSimpleName() + ").", Toast.LENGTH_LONG).show();
        }
    }

    private void pickPhoto() {
        try {
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
            startActivityForResult(Intent.createChooser(i, "Choose a photo"), REQ_PICK);
        } catch (Exception e) {
            Toast.makeText(this, "Couldn't open your photos.", Toast.LENGTH_LONG).show();
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (res != RESULT_OK) return;
        Uri src = req == REQ_CAMERA ? (camFile != null ? Uri.fromFile(camFile) : null) : data != null ? data.getData() : null;
        if (src == null) return;
        if (photoBox != null) { photoBox.setVisibility(View.VISIBLE); photoMsg.setText("Getting the photo ready…"); }
        new Thread(() -> {
            String b64 = null;
            Bitmap shown = null;
            try {
                Bitmap bm = load(src);
                shown = bm;
                b64 = encode(bm);
            } catch (Exception ignored) {}
            final String out = b64;
            final Bitmap view = shown;
            new Handler(Looper.getMainLooper()).post(() -> {
                if (out == null) { Toast.makeText(this, "Couldn't read that photo.", Toast.LENGTH_LONG).show(); if (photoB64 == null && photoBox != null) photoBox.setVisibility(View.GONE); return; }
                photoB64 = out;
                showPhoto(view);
            });
        }).start();
    }

    private void showPhoto(Bitmap bm) {
        if (photoBox == null) return;
        photoBox.setVisibility(View.VISIBLE);
        if (bm == null && photoB64 != null) {
            byte[] raw = Base64.decode(photoB64, Base64.NO_WRAP);
            bm = BitmapFactory.decodeByteArray(raw, 0, raw.length);
        }
        if (bm != null) preview.setImageBitmap(bm);
        photoMsg.setText(mode.equals("money") ? "Claude reads the total when the Tracker next opens, and adds it to Money with the card below."
                : "Claude reads it when the Tracker next opens: food is estimated from the picture, a label's numbers are read, and a receipt's total goes to Money.");
        foodLayout();
        if (moneyRedraw != null) moneyRedraw.run();
    }

    /** Reads a photo at a size close to what's sent, turned the right way up. */
    private Bitmap load(Uri uri) throws Exception {
        BitmapFactory.Options o = new BitmapFactory.Options();
        o.inJustDecodeBounds = true;
        try (InputStream in = getContentResolver().openInputStream(uri)) { BitmapFactory.decodeStream(in, null, o); }
        int sample = 1;
        while (Math.max(o.outWidth, o.outHeight) / (sample * 2) >= 1400) sample *= 2;
        BitmapFactory.Options o2 = new BitmapFactory.Options();
        o2.inSampleSize = sample;
        Bitmap bm;
        try (InputStream in = getContentResolver().openInputStream(uri)) { bm = BitmapFactory.decodeStream(in, null, o2); }
        if (bm == null) throw new Exception("not an image");
        int rot = 0;
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            int ori = new ExifInterface(in).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL);
            rot = ori == ExifInterface.ORIENTATION_ROTATE_90 ? 90 : ori == ExifInterface.ORIENTATION_ROTATE_180 ? 180 : ori == ExifInterface.ORIENTATION_ROTATE_270 ? 270 : 0;
        } catch (Exception ignored) {}
        float scale = Math.min(1f, 1280f / Math.max(bm.getWidth(), bm.getHeight()));
        if (rot != 0 || scale < 1f) {
            Matrix mx = new Matrix();
            mx.postScale(scale, scale);
            mx.postRotate(rot);
            bm = Bitmap.createBitmap(bm, 0, 0, bm.getWidth(), bm.getHeight(), mx, true);
        }
        return bm;
    }

    /** JPEG, small enough for the sheet (about 220 KB at most), as base64. */
    private static String encode(Bitmap bm) {
        int q = 82;
        Bitmap cur = bm;
        for (int tries = 0; tries < 12; tries++) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            cur.compress(Bitmap.CompressFormat.JPEG, q, out);
            String b64 = Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
            if (b64.length() <= 290000) return b64;
            if (q > 55) q -= 9;
            else cur = Bitmap.createScaledBitmap(cur, Math.round(cur.getWidth() * 0.8f), Math.round(cur.getHeight() * 0.8f), true);
        }
        return null;
    }

    private void sendPhoto(String note) {
        try {
            JSONObject e = new JSONObject().put("op", "photo").put("note", cut(note, 200)).put("pay", pay).put("img", photoB64);
            if (shared && mode.equals("food")) e.put("shared", true);
            send(e, shared && mode.equals("food") ? "Photo added. Once Claude reads it, say what was yours on the Health widget." : "Photo added. Claude reads it when the Tracker next opens.");
        } catch (Exception ignored) {}
    }

    // ---------- sending ----------

    interface Go { void run() throws Exception; }

    private void send(JSONObject e, String msg) {
        Phone.send(this, e);
        Widgets.updateAll(this);
        Toast.makeText(this, msg, Toast.LENGTH_SHORT).show();
        finish();
    }

    // ---------- the Tracker's look ----------

    private static final int SCENE = 44;   // dp: how tall the drawing beside a title is

    /** The title the way its section writes it (Health's slanted tag, Money's typed gold), a drawing, and close. Returns the drawing. */
    private ImageView header(String title, String pic) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER_VERTICAL);
        row.setMinimumHeight(dp(SCENE));
        TextView t = new TextView(this);
        t.setText(title);
        t.setMaxLines(1);
        boolean tag = look == Look.HEALTH, typed = look == Look.MONEY;
        float px = Math.min(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, typed ? 21 : 23, getResources().getDisplayMetrics()), dp(28));   // a big font setting still leaves room for close
        t.setTextSize(TypedValue.COMPLEX_UNIT_PX, px);
        t.setTypeface(typed ? mono : cond);
        t.setLetterSpacing(typed ? .1f : .06f);
        t.setTextColor(tag ? look.on : look.accent);
        if (tag) {
            t.setBackground(look.tag(this));
            t.setPadding(dp(12), dp(4), dp(22), dp(5));
        } else {
            t.getPaint().setShader(new LinearGradient(0, 0, 0, px * 1.2f, look.light, look.accent, Shader.TileMode.CLAMP));
        }
        Bitmap drawn = pic == null ? null : Look.pic(this, pic, dp(SCENE));
        fit(t, formWidth() - dp(40 + 6 + 44) - (drawn == null ? 0 : drawn.getWidth()) - t.getPaddingLeft() - t.getPaddingRight());
        FrameLayout left = new FrameLayout(this);
        left.addView(t, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT, Gravity.CENTER_VERTICAL | Gravity.START));
        row.addView(left, weight(1, dp(6)));
        ImageView scene = new ImageView(this);
        if (drawn != null) scene.setImageBitmap(drawn);
        row.addView(scene, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(SCENE)));
        TextView x = new TextView(this);
        x.setText("✕");
        x.setContentDescription("Close");
        x.setGravity(Gravity.CENTER);
        x.setTextColor(look.label);
        x.setTextSize(TypedValue.COMPLEX_UNIT_DIP, 16);
        x.setBackground(round(look.tint(0x1A), look.tint(0x40), 17));
        x.setOnClickListener(v -> finish());
        LinearLayout.LayoutParams xl = new LinearLayout.LayoutParams(dp(34), dp(34));
        xl.leftMargin = dp(10);
        row.addView(x, xl);
        box.addView(row, full());
        return scene;
    }

    /** How wide the form is (EntryTheme: 92% of the screen). */
    private int formWidth() { return Math.round(getResources().getDisplayMetrics().widthPixels * .92f); }

    /** Makes a one-line text smaller until it fits (a narrow phone, or a big font setting). */
    private static void fit(TextView t, int width) {
        float px = t.getTextSize();
        while (px > 10 && t.getPaint().measureText(t.getText().toString()) > width) t.setTextSize(TypedValue.COMPLEX_UNIT_PX, px -= 1);
    }

    private EditText field(String hint, boolean multi) {
        EditText t = new EditText(this);
        t.setHint(hint);
        t.setHintTextColor(Look.alpha(look.muted, 0xA6));
        t.setTextColor(INK);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16);
        StateListDrawable bg = new StateListDrawable();   // lights up while it's being typed in
        GradientDrawable on = round(SUNK, look.accent, 11);
        on.setStroke(dp(2), look.accent);
        bg.addState(new int[]{android.R.attr.state_focused}, on);
        bg.addState(new int[]{}, round(SUNK, look.tint(0x55), 11));
        t.setBackground(bg);
        t.setPadding(dp(14), dp(12), dp(14), dp(12));
        if (multi) {
            t.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES | InputType.TYPE_TEXT_FLAG_MULTI_LINE);
            t.setMinLines(2);
            t.setGravity(Gravity.TOP | Gravity.START);
        }
        LinearLayout.LayoutParams lp = full();
        lp.topMargin = dp(12);
        box.addView(t, lp);
        return t;
    }

    /** A small heading. */
    private TextView small(String s) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTypeface(cond);
        t.setTextColor(look.label);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        t.setLetterSpacing(0.07f);
        return t;
    }

    private TextView label(String s) {
        TextView t = small(s);
        LinearLayout.LayoutParams lp = full();
        lp.topMargin = dp(14);
        box.addView(t, lp);
        return t;
    }

    private TextView hint(String s) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextColor(look.muted);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12.5f);
        LinearLayout.LayoutParams lp = full();
        lp.topMargin = dp(7);
        box.addView(t, lp);
        return t;
    }

    private void note(String s) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextColor(INK);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        LinearLayout.LayoutParams lp = full();
        lp.topMargin = dp(12);
        box.addView(t, lp);
    }

    private TextView chip(String text, boolean on) { return chip(text, on, null); }

    /** A pill to pick: lit when it's the one picked, with a small drawing if it has one. */
    private TextView chip(String text, boolean on, String pic) {
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 13.5f);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setTextColor(on ? look.on : INK);
        t.setBackground(on ? lit(18) : round(look.tint(0x17), look.tint(0x3D), 18));
        t.setGravity(Gravity.CENTER_VERTICAL);
        t.setSelected(on);
        Bitmap b = pic == null ? null : Look.pic(this, pic, dp(pic.startsWith("card_") && !pic.endsWith("Cash") ? 15 : 20));
        if (b != null) {
            BitmapDrawable d = new BitmapDrawable(getResources(), b);
            d.setBounds(0, 0, b.getWidth(), b.getHeight());
            t.setCompoundDrawables(d, null, null, null);
            t.setCompoundDrawablePadding(dp(7));
            t.setMinHeight(dp(36));
        }
        t.setPadding(dp(b != null ? 10 : 13), dp(b != null ? 6 : 8), dp(13), dp(b != null ? 6 : 8));
        return t;
    }

    /** A pill that opens something (a date or a time). */
    private TextView tinted(String text, int icon) {
        TextView t = chip(text, false);
        t.setTextColor(look.light);
        t.setBackground(round(look.tint(0x2E), look.tint(0x77), 18));
        if (icon != 0) {
            Drawable d = getDrawable(icon).mutate();
            d.setTint(look.light);
            d.setBounds(0, 0, dp(16), dp(16));
            t.setCompoundDrawables(d, null, null, null);
            t.setCompoundDrawablePadding(dp(6));
        }
        return t;
    }

    private View iconButton(String text, int icon, View.OnClickListener go) {
        LinearLayout b = new LinearLayout(this);
        b.setOrientation(LinearLayout.HORIZONTAL);
        b.setGravity(Gravity.CENTER);
        b.setBackground(round(look.tint(0x2E), look.tint(0x66), 11));
        b.setPadding(dp(8), dp(12), dp(8), dp(12));
        ImageView iv = new ImageView(this);
        iv.setImageResource(icon);
        iv.setColorFilter(look.accent);
        b.addView(iv, new LinearLayout.LayoutParams(dp(20), dp(20)));
        TextView t = new TextView(this);
        t.setText(text);
        t.setTextColor(look.light);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, 14);
        LinearLayout.LayoutParams tl = wrap();
        tl.leftMargin = dp(8);
        b.addView(t, tl);
        b.setOnClickListener(go);
        return b;
    }

    private TextView primary(String text, Go go) {
        boolean caps = look == Look.HEALTH;
        TextView b = new TextView(this);
        b.setText(text);
        b.setGravity(Gravity.CENTER);
        b.setTextColor(look.on);
        b.setTypeface(caps ? cond : Typeface.DEFAULT_BOLD);
        b.setAllCaps(caps);
        b.setTextSize(TypedValue.COMPLEX_UNIT_SP, caps ? 19 : 17);
        if (caps) b.setLetterSpacing(0.08f);
        int g = dp(Look.GLOW);
        b.setBackground(look.button(this));
        b.setPadding(g, g + dp(12), g, g + dp(12));
        b.setOnClickListener(v -> { try { go.run(); } catch (Exception ignored) {} });
        LinearLayout.LayoutParams lp = full();
        lp.setMargins(-g, dp(16) - g, -g, 0);
        box.addView(b, lp);
        return b;
    }

    private GradientDrawable round(int fill, int stroke, int radius) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(fill);
        g.setCornerRadius(dp(radius));
        g.setStroke(dp(1), stroke);
        return g;
    }

    /** What's picked: the section's color, lighter to the right. */
    private GradientDrawable lit(int radius) {
        GradientDrawable g = new GradientDrawable(GradientDrawable.Orientation.LEFT_RIGHT, new int[]{look.accent, look.light});
        g.setCornerRadius(dp(radius));
        return g;
    }

    private static String cut(String s, int n) { return s.length() > n ? s.substring(0, n) : s; }

    private static List<String> list(JSONObject m, String key, List<String> fallback) {
        JSONArray a = m != null ? m.optJSONArray(key) : null;
        if (a == null || a.length() == 0) return fallback;
        List<String> out = new ArrayList<>();
        for (int i = 0; i < a.length(); i++) out.add(a.optString(i));
        return out;
    }

    private LinearLayout.LayoutParams full() { return new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT); }
    private LinearLayout.LayoutParams wrap() { return new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT); }
    private LinearLayout.LayoutParams weight(float w, int right) {
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, w);
        lp.rightMargin = right;
        return lp;
    }

    private int dp(float x) { return Math.round(x * getResources().getDisplayMetrics().density); }

    /** Chips that wrap onto new lines, like the Tracker's pill rows. */
    static class Flow extends LinearLayout {
        Flow(android.content.Context c) { super(c); }

        @Override
        protected void onMeasure(int wSpec, int hSpec) {
            int maxW = MeasureSpec.getSize(wSpec), gap = Math.round(7 * getResources().getDisplayMetrics().density);
            int x = 0, y = 0, rowH = 0;
            for (int i = 0; i < getChildCount(); i++) {
                View ch = getChildAt(i);
                if (ch.getVisibility() == GONE) continue;
                ch.measure(MeasureSpec.makeMeasureSpec(maxW, MeasureSpec.AT_MOST), MeasureSpec.makeMeasureSpec(0, MeasureSpec.UNSPECIFIED));
                if (x > 0 && x + ch.getMeasuredWidth() > maxW) { x = 0; y += rowH + gap; rowH = 0; }
                x += ch.getMeasuredWidth() + gap;
                rowH = Math.max(rowH, ch.getMeasuredHeight());
            }
            setMeasuredDimension(maxW, y + rowH + gap);
        }

        @Override
        protected void onLayout(boolean changed, int l, int t, int r, int b) {
            int maxW = r - l, gap = Math.round(7 * getResources().getDisplayMetrics().density);
            int x = 0, y = gap, rowH = 0;
            for (int i = 0; i < getChildCount(); i++) {
                View ch = getChildAt(i);
                if (ch.getVisibility() == GONE) continue;
                if (x > 0 && x + ch.getMeasuredWidth() > maxW) { x = 0; y += rowH + gap; rowH = 0; }
                ch.layout(x, y, x + ch.getMeasuredWidth(), y + ch.getMeasuredHeight());
                x += ch.getMeasuredWidth() + gap;
                rowH = Math.max(rowH, ch.getMeasuredHeight());
            }
        }
    }
}
