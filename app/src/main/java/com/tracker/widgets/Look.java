package com.tracker.widgets;

import android.content.Context;
import android.content.res.ColorStateList;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.ColorFilter;
import android.graphics.LinearGradient;
import android.graphics.Matrix;
import android.graphics.Outline;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.RadialGradient;
import android.graphics.Rect;
import android.graphics.RectF;
import android.graphics.Shader;
import android.graphics.Typeface;
import android.graphics.drawable.Drawable;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.RippleDrawable;
import android.graphics.drawable.StateListDrawable;
import android.util.TypedValue;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.Switch;
import android.widget.TextView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * How the app and its forms look (5.10, 5.11): every screen has the colors of the widget it belongs to (kit.js, TH), the
 * Tracker's panels, title tags and glow, and small drawings from assets/pics.json (made by art/pics.js). What belongs to no
 * widget (the app's home page, Settings, the Sync card) is APP: the dark room of the app icon, with its ring's colors.
 */
final class Look {
    static final Look HEALTH = new Look("health", 0xFFFF9F57, 0xFFFFC48F, 0xFF121114, 0xFF1C0F04, 0xFFB9B1AD, 0xFFE7C3A4);
    static final Look MONEY = new Look("money", 0xFFF2C14E, 0xFFFFE08A, 0xFF171206, 0xFF1C1404, 0xFFC9BFA2, 0xFFE6CF95);
    static final Look INBOX = new Look("inbox", 0xFFFF8FC4, 0xFFFFB9DB, 0xFF1C0A17, 0xFF2A0B1D, 0xFFD3B4C6, 0xFFF3BBD8);
    static final Look STUDY = new Look("schedule", 0xFFB9A5FF, 0xFFD6CAFF, 0xFF110D26, 0xFF160F30, 0xFFB6AED6, 0xFFCFC3FF);
    static final Look SCHOOL = new Look("school", 0xFF8FB8FF, 0xFFBDD5FF, 0xFF0A122A, 0xFF08142E, 0xFFAEBEDD, 0xFFC4D6FA);
    static final Look SCREEN = new Look("screen", 0xFFB9A5FF, 0xFFD6CAFF, 0xFF141220, 0xFF160F30, 0xFFB5B0C9, 0xFFCFC3FF);
    static final Look WEATHER = new Look("weather", 0xFF8FD0FF, 0xFFC2E6FF, 0xFF0C1A2D, 0xFF06182B, 0xFFABC4DA, 0xFFC5E3F8);
    static final Look APP = new Look("app", 0xFFC9D3E6, 0xFFF1F5FC, 0xFF12121C, 0xFF12121C, 0xFFABB3C4, 0xFFD8DFEC);
    /** The app icon's ring: Health, Money, School and Schedule. */
    static final int[] RING = {0xFFFF9F57, 0xFFF2C14E, 0xFF8FB8FF, 0xFFB9A5FF};

    final String kind;
    /** accent: the section's color; light: its gradient's other end; bg: the panel; on: text on the accent; muted and label: quieter text. */
    final int accent, light, bg, on, muted, label;

    private Look(String kind, int accent, int light, int bg, int on, int muted, int label) {
        this.kind = kind; this.accent = accent; this.light = light; this.bg = bg; this.on = on; this.muted = muted; this.label = label;
    }

    /** The look of one form (EntryActivity's mode). */
    static Look of(String mode) {
        return mode.equals("money") ? MONEY : mode.equals("quick") ? INBOX : mode.startsWith("study") ? STUDY : HEALTH;
    }

    /** The look of one of the app's tiles and its page. */
    static Look tile(String key) {
        switch (key) {
            case "health": return HEALTH;
            case "money": return MONEY;
            case "school": return SCHOOL;
            case "inbox": return INBOX;
            case "screen": return SCREEN;
            case "weather": return WEATHER;
            default: return STUDY;   // Schedule and Calendar
        }
    }

    int tint(int a) { return alpha(accent, a); }

    static int alpha(int c, int a) { return Color.argb(a, Color.red(c), Color.green(c), Color.blue(c)); }

    // ---------- drawings ----------

    private static JSONObject pics;
    private static final Map<String, Bitmap> DRAWN = new HashMap<>();
    private static final Pattern VIEW = Pattern.compile("viewBox=\"[-\\d.]+ [-\\d.]+ ([\\d.]+) ([\\d.]+)\"");

    /** One drawing at this height in pixels, or null if there's none by that name. */
    static synchronized Bitmap pic(Context c, String name, int h) {
        String key = name + "@" + h;
        Bitmap b = DRAWN.get(key);
        if (b != null) return b;
        try {
            if (pics == null) {
                try (InputStream in = c.getAssets().open("pics.json")) {
                    ByteArrayOutputStream out = new ByteArrayOutputStream();
                    byte[] buf = new byte[16384];
                    for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
                    pics = new JSONObject(out.toString("UTF-8"));
                }
            }
            String svg = pics.optString(name);
            Matcher m = VIEW.matcher(svg);
            if (!m.find()) return null;
            DRAWN.put(key, b = Art.bitmap(svg, Math.round(h * Float.parseFloat(m.group(1)) / Float.parseFloat(m.group(2))), h));
            return b;
        } catch (Exception e) { return null; }
    }

    // ---------- backgrounds ----------

    private abstract static class Back extends Drawable {
        final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
        final float d;

        Back(Context c) { d = c.getResources().getDisplayMetrics().density; }

        @Override public void setAlpha(int a) {}
        @Override public void setColorFilter(ColorFilter f) {}
        @Override public int getOpacity() { return PixelFormat.TRANSLUCENT; }

        Paint fill(int c) { p.reset(); p.setAntiAlias(true); p.setColor(c); return p; }
        Paint fill(Shader s) { fill(0xFFFFFFFF).setShader(s); return p; }
        Paint line(int c, float w) { fill(c).setStyle(Paint.Style.STROKE); p.setStrokeWidth(w * d); return p; }
    }

    /** The section's dark ground with its glow. Money has the Tracker's band of light, the others its grid. */
    private void ground(Back b, Canvas cv, RectF r) {
        float w = r.width(), d = b.d;
        cv.drawRect(r, b.fill(bg));
        if (kind.equals("money")) {
            float x = r.left + w * .28f, h = Math.min(r.height(), 640 * d), lean = h * .3f;
            Path band = new Path();
            band.moveTo(x + lean, r.top); band.lineTo(x + lean + w * .36f, r.top); band.lineTo(x + w * .36f, r.top + h); band.lineTo(x, r.top + h); band.close();
            cv.drawPath(band, b.fill(new LinearGradient(0, r.top, 0, r.top + h, tint(0x1E), tint(0), Shader.TileMode.CLAMP)));
        } else {
            b.line(tint(0x10), 1);
            for (float x = r.left + 20 * d; x < r.right; x += 20 * d) cv.drawLine(x, r.top, x, r.bottom, b.p);
            for (float y = r.top + 20 * d; y < r.bottom; y += 20 * d) cv.drawLine(r.left, y, r.right, y, b.p);
        }
        boolean app = kind.equals("app");
        glow(b, cv, r, r.left, r.top, w * 1.15f, Math.min(r.height() * .7f, 300 * d), alpha(app ? RING[0] : accent, app ? 0x4D : 0x40));
        glow(b, cv, r, r.right, r.bottom, w * .9f, Math.min(r.height() * .5f, 220 * d), alpha(app ? 0xFFB08CFF : accent, app ? 0x40 : 0x1A));
    }

    private static void glow(Back b, Canvas cv, RectF all, float x, float y, float rx, float ry, int c) {
        RadialGradient g = new RadialGradient(0, 0, 1, c, alpha(c, 0), Shader.TileMode.CLAMP);
        Matrix m = new Matrix();
        m.setScale(Math.max(1, rx), Math.max(1, ry));
        m.postTranslate(x, y);
        g.setLocalMatrix(m);
        cv.drawRect(all, b.fill(g));
    }

    /** Behind a whole page. */
    Drawable room(Context c) {
        return new Back(c) {
            @Override
            public void draw(Canvas cv) { ground(this, cv, new RectF(getBounds())); }
        };
    }

    /** A form, a tile or the Sync card: the same ground with round corners (radius in dp) and a lit border. */
    Drawable panel(Context c, float radius) {
        return new Back(c) {
            private final Path shape = new Path();

            @Override
            public void draw(Canvas cv) {
                RectF r = new RectF(getBounds());
                float rad = radius * d, in = (radius + 2) * d;
                shape.reset();
                shape.addRoundRect(r, rad, rad, Path.Direction.CW);
                cv.save();
                cv.clipPath(shape);
                ground(this, cv, r);
                if (kind.equals("health")) {   // the lit edge the Tracker's Health panels have
                    fill(accent).setShadowLayer(9 * d, 0, 0, tint(0xC0));
                    cv.drawRoundRect(new RectF(r.left - 3 * d, r.top + in, r.left + 3.4f * d, r.bottom - in), 3 * d, 3 * d, p);
                }
                cv.restore();
                r.inset(.75f * d, .75f * d);
                cv.drawRoundRect(r, rad, rad, kind.equals("app") ? edge(r) : line(tint(0x80), 1.5f));
            }

            /** The Sync card's border has the ring's colors. */
            private Paint edge(RectF r) {
                line(0xFFFFFFFF, 1.5f).setShader(new LinearGradient(r.left, 0, r.right, 0, RING, null, Shader.TileMode.CLAMP));
                p.setAlpha(0xB0);
                return p;
            }

            @Override
            public void getOutline(Outline o) { o.setRoundRect(getBounds(), radius * d); }
        };
    }

    /** The slanted tag behind a Health title. */
    Drawable tag(Context c) {
        return new Back(c) {
            @Override
            public void draw(Canvas cv) {
                Rect b = getBounds();
                float cut = b.height() * .34f;
                Path t = new Path();
                t.moveTo(b.left, b.top); t.lineTo(b.right, b.top); t.lineTo(b.right - cut, b.bottom); t.lineTo(b.left, b.bottom); t.close();
                cv.drawPath(t, fill(new LinearGradient(b.left, 0, b.right, 0, accent, light, Shader.TileMode.CLAMP)));
            }
        };
    }

    static final int GLOW = 9;   // dp around the main button

    /** The main button, with room around it for its glow. */
    Drawable button(Context c) {
        return new Back(c) {
            @Override
            public void draw(Canvas cv) {
                RectF r = new RectF(getBounds());
                r.inset(GLOW * d, GLOW * d);
                fill(accent).setShadowLayer(8 * d, 0, 1.5f * d, tint(kind.equals("app") ? 0x66 : 0x99));
                cv.drawRoundRect(r, 12 * d, 12 * d, p);
                cv.drawRoundRect(r, 12 * d, 12 * d, fill(kind.equals("app") ? new LinearGradient(r.left, 0, r.right, 0, RING, null, Shader.TileMode.CLAMP)
                        : new LinearGradient(r.left, r.top, r.right, r.bottom, accent, light, Shader.TileMode.CLAMP)));
            }
        };
    }

    /** Money's amount: a receipt with a torn edge. */
    Drawable receipt(Context c) {
        return new Back(c) {
            @Override
            public void draw(Canvas cv) {
                RectF r = new RectF(getBounds());
                r.inset(.5f * d, .5f * d);
                float rad = 10 * d, th = 6 * d, y = r.bottom - th;
                int n = Math.max(4, Math.round(r.width() / (12 * d)));
                float q = r.width() / n / 2;
                Path t = new Path();
                t.moveTo(r.left, y); t.lineTo(r.left, r.top + rad); t.quadTo(r.left, r.top, r.left + rad, r.top);
                t.lineTo(r.right - rad, r.top); t.quadTo(r.right, r.top, r.right, r.top + rad); t.lineTo(r.right, y);
                for (int i = 0; i < n; i++) { t.rLineTo(-q, th); t.rLineTo(-q, -th); }
                t.close();
                cv.drawPath(t, fill(new LinearGradient(0, r.top, 0, r.bottom, tint(0x2E), tint(0x18), Shader.TileMode.CLAMP)));
                cv.drawPath(t, line(tint(0x66), 1));
            }
        };
    }

    // ---------- text and buttons ----------

    /** A round-cornered box with a thin border. */
    static GradientDrawable round(Context c, int fill, int stroke, float radius) {
        float d = c.getResources().getDisplayMetrics().density;
        GradientDrawable g = new GradientDrawable();
        g.setColor(fill);
        g.setCornerRadius(radius * d);
        g.setStroke(Math.round(d), stroke);
        return g;
    }

    /** Lights up while it's being typed in. */
    Drawable field(Context c) {
        StateListDrawable bg = new StateListDrawable();
        GradientDrawable on = round(c, 0x66000000, accent, 11);
        on.setStroke(Math.round(2 * c.getResources().getDisplayMetrics().density), accent);
        bg.addState(new int[]{android.R.attr.state_focused}, on);
        bg.addState(new int[]{}, round(c, 0x66000000, tint(0x55), 11));
        return bg;
    }

    /** The press effect over a tile or a button. */
    Drawable press(Context c, float radius) { return new RippleDrawable(ColorStateList.valueOf(tint(0x55)), null, round(c, 0xFFFFFFFF, 0xFFFFFFFF, radius)); }

    /** A title the way its section writes it: Health's slanted tag, Money's typed gold, the app's own in the ring's colors. Shrinks to fit width. */
    void title(TextView t, float px, int width) {
        boolean tag = kind.equals("health"), typed = kind.equals("money");
        t.setMaxLines(1);
        t.setTextSize(TypedValue.COMPLEX_UNIT_PX, typed ? px * .91f : px);
        t.setTypeface(Typeface.create(typed ? "monospace" : "sans-serif-condensed", Typeface.BOLD));
        t.setLetterSpacing(typed ? .1f : .06f);
        t.setTextColor(tag ? on : accent);
        t.setBackground(tag ? tag(t.getContext()) : null);
        // The tag's edges shrink with its text, so a small one still looks like a tag and the word stays as big as it can.
        float wide = t.getPaint().measureText(t.getText().toString()) + (tag ? px * 1.47f : 0);
        if (tag && wide > width) t.setTextSize(TypedValue.COMPLEX_UNIT_PX, px *= width / wide * .98f);
        if (tag) t.setPadding(Math.round(px * .52f), Math.round(px * .17f), Math.round(px * .95f), Math.round(px * .22f));
        else t.setPadding(0, 0, 0, 0);
        fit(t, width - t.getPaddingLeft() - t.getPaddingRight());
        String s = t.getText().toString();
        t.getPaint().setShader(tag ? null : kind.equals("app") ? new LinearGradient(0, 0, t.getPaint().measureText(s), 0, RING, null, Shader.TileMode.CLAMP)
                : new LinearGradient(0, 0, 0, t.getTextSize() * 1.2f, light, accent, Shader.TileMode.CLAMP));
        t.invalidate();
    }

    /** Makes a one-line text smaller until it fits (a narrow phone, or a big font setting). */
    static void fit(TextView t, int width) {
        float px = t.getTextSize();
        while (px > 10 && t.getPaint().measureText(t.getText().toString()) > width) t.setTextSize(TypedValue.COMPLEX_UNIT_PX, px -= 1);
    }

    /** Colors a page made in XML. What each part is comes from its android:tag (set by the styles in styles.xml). */
    void dress(View v) {
        Context c = v.getContext();
        Object tag = v.getTag();
        String k = tag instanceof String ? (String) tag : "";
        TextView t = v instanceof TextView ? (TextView) v : null;
        switch (k) {
            case "panel": v.setBackground(round(c, tint(0x17), tint(0x40), 16)); break;
            case "label": t.setTextColor(label); break;
            case "help": t.setTextColor(muted); break;
            case "link": t.setTextColor(light); break;
            case "num": t.setTextColor(light); break;
            case "btn": t.setTextColor(light); v.setBackground(round(c, tint(0x2E), tint(0x66), 11)); v.setForeground(press(c, 11)); break;
            case "main": t.setTextColor(on); v.setBackground(button(c)); break;
            case "field": t.setHintTextColor(alpha(muted, 0xA6)); v.setBackground(field(c)); break;
            case "round": v.setBackground(round(c, tint(0x1A), tint(0x40), 22)); v.setForeground(press(c, 22));
                if (v instanceof ImageView) ((ImageView) v).setColorFilter(label); else if (t != null) t.setTextColor(label);
                break;
            default: break;
        }
        if (v instanceof Switch) {
            int[][] when = {{android.R.attr.state_checked}, {}};
            ((Switch) v).setThumbTintList(new ColorStateList(when, new int[]{accent, 0xFFB7BFCA}));
            ((Switch) v).setTrackTintList(new ColorStateList(when, new int[]{tint(0x88), 0x44FFFFFF}));
        }
        if (v instanceof ViewGroup) for (int i = 0; i < ((ViewGroup) v).getChildCount(); i++) dress(((ViewGroup) v).getChildAt(i));
    }
}
