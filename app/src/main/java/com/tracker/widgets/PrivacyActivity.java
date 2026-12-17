package com.tracker.widgets;

import android.app.Activity;
import android.os.Bundle;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/** Shown by Health Connect when you ask why Tracker Widgets wants your steps. What it says must match ActivitySend. */
public class PrivacyActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        float d = getResources().getDisplayMetrics().density;
        int pad = Math.round(20 * d), in = Math.round(16 * d);
        Look look = Look.HEALTH;
        LinearLayout box = new LinearLayout(this);
        box.setOrientation(LinearLayout.VERTICAL);
        box.setPadding(pad, pad, pad, pad);
        TextView title = new TextView(this), t = new TextView(this);
        title.setText("YOUR STEPS");
        look.title(title, 24 * d, getResources().getDisplayMetrics().widthPixels - 2 * pad);
        box.addView(title, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        t.setText("Tracker Widgets reads your steps, active time and active calories from Health Connect to show them in your Tracker's Health section.\n\n"
                + "They go from this phone to your Google Sheet, and the Tracker picks them up from there. They aren't sent anywhere else.\n\n"
                + "To stop it, turn off access for Tracker Widgets in Health Connect under App permissions.");
        t.setTextColor(0xFFE9EDF2);
        t.setTextSize(16);
        t.setLineSpacing(0, 1.15f);
        t.setPadding(in, in, in, in);
        t.setBackground(Look.round(this, look.tint(0x17), look.tint(0x40), 16));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.topMargin = in;
        box.addView(t, lp);
        ScrollView page = new ScrollView(this);
        page.addView(box);
        FrameLayout root = new FrameLayout(this);
        root.setBackground(look.room(this));
        root.addView(page);
        setContentView(root);
        getWindow().setStatusBarColor(look.bg);
        getWindow().setNavigationBarColor(look.bg);
        Bars.pad(root, true, true);
    }
}
