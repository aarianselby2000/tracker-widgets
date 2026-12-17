package com.tracker.widgets;

import android.content.Context;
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
import android.graphics.drawable.Drawable;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * How the forms look (5.10): each one has the colors of the widget it opens from (kit.js, TH), the Tracker's panels, title tags
 * and glow, and small drawings from assets/pics.json (made by art/pics.js).
 */
final class Look {
    static final Look HEALTH = new Look("health", 0xFFFF9F57, 0xFFFFC48F, 0xFF121114, 0xFF1C0F04, 0xFFB9B1AD, 0xFFE7C3A4);
    static final Look MONEY = new Look("money", 0xFFF2C14E, 0xFFFFE08A, 0xFF171206, 0xFF1C1404, 0xFFC9BFA2, 0xFFE6CF95);
    static final Look INBOX = new Look("inbox", 0xFFFF8FC4, 0xFFFFB9DB, 0xFF1C0A17, 0xFF2A0B1D, 0xFFD3B4C6, 0xFFF3BBD8);
    static final Look STUDY = new Look("schedule", 0xFFB9A5FF, 0xFFD6CAFF, 0xFF110D26, 0xFF160F30, 0xFFB6AED6, 0xFFCFC3FF);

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

    /** The form itself: the section's dark panel with its glow. Money has the Tracker's band of light, the others its grid. */
    Drawable panel(Context c) {
        return new Back(c) {
            private final Path shape = new Path();

            @Override
            public void draw(Canvas cv) {
                RectF r = new RectF(getBounds());
                float w = r.width(), rad = 22 * d;
                shape.reset();
                shape.addRoundRect(r, rad, rad, Path.Direction.CW);
                cv.save();
                cv.clipPath(shape);
                cv.drawRect(r, fill(bg));
                if (kind.equals("money")) {
                    float x = r.left + w * .28f, h = Math.min(r.height(), 640 * d), lean = h * .3f;
                    Path band = new Path();
                    band.moveTo(x + lean, r.top); band.lineTo(x + lean + w * .36f, r.top); band.lineTo(x + w * .36f, r.top + h); band.lineTo(x, r.top + h); band.close();
                    cv.drawPath(band, fill(new LinearGradient(0, r.top, 0, r.top + h, tint(0x1E), tint(0), Shader.TileMode.CLAMP)));
                } else {
                    line(tint(0x10), 1);
                    for (float x = r.left + 20 * d; x < r.right; x += 20 * d) cv.drawLine(x, r.top, x, r.bottom, p);
                    for (float y = r.top + 20 * d; y < r.bottom; y += 20 * d) cv.drawLine(r.left, y, r.right, y, p);
                }
                glow(cv, r, r.left, r.top, w * 1.15f, Math.min(r.height() * .7f, 300 * d), 0x40);
                glow(cv, r, r.right, r.bottom, w * .9f, Math.min(r.height() * .5f, 220 * d), 0x1A);
                if (kind.equals("health")) {   // the lit edge the Tracker's Health panels have
                    fill(accent).setShadowLayer(9 * d, 0, 0, tint(0xC0));
                    cv.drawRoundRect(new RectF(r.left - 3 * d, r.top + 24 * d, r.left + 3.4f * d, r.bottom - 24 * d), 3 * d, 3 * d, p);
                }
                cv.restore();
                r.inset(.75f * d, .75f * d);
                cv.drawRoundRect(r, rad, rad, line(tint(0x80), 1.5f));
            }

            private void glow(Canvas cv, RectF all, float x, float y, float rx, float ry, int a) {
                RadialGradient g = new RadialGradient(0, 0, 1, tint(a), tint(0), Shader.TileMode.CLAMP);
                Matrix m = new Matrix();
                m.setScale(Math.max(1, rx), Math.max(1, ry));
                m.postTranslate(x, y);
                g.setLocalMatrix(m);
                cv.drawRect(all, fill(g));
            }

            @Override
            public void getOutline(Outline o) { o.setRoundRect(getBounds(), 22 * d); }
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
                fill(accent).setShadowLayer(8 * d, 0, 1.5f * d, tint(0x99));
                cv.drawRoundRect(r, 12 * d, 12 * d, p);
                cv.drawRoundRect(r, 12 * d, 12 * d, fill(new LinearGradient(r.left, r.top, r.right, r.bottom, accent, light, Shader.TileMode.CLAMP)));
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
}
