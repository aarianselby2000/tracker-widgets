package com.tracker.widgets;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;

import com.caverock.androidsvg.SVG;
import com.caverock.androidsvg.SVGExternalFileResolver;

import org.json.JSONObject;
import org.mozilla.javascript.BaseFunction;
import org.mozilla.javascript.Function;
import org.mozilla.javascript.Scriptable;
import org.mozilla.javascript.ScriptableObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * The widgets' pictures (5.8). assets/art.js holds the Tracker's own drawing code (food bars, fires, icons, the study plant)
 * and each widget's layout; it runs here in Rhino, which only gets text in and gives text out (no access to Java), and returns
 * SVG plus the places that can be tapped. AndroidSVG turns that into a picture. The layouts are 360 units wide; everything
 * scales to the widget's real size. See art/README.md for how art.js is made.
 */
final class Art {
    private Art() {}

    static final float VW = 360f;

    private static ScriptableObject scope;
    private static boolean fonts;
    private static final Map<String, Typeface> FACES = new HashMap<>();

    /** The typeface AndroidSVG will use for this family and weight (the phone's own fonts). */
    static synchronized Typeface face(String family, int weight) {
        String key = family + (weight > 500 ? "b" : "");
        Typeface t = FACES.get(key);
        if (t == null) FACES.put(key, t = Typeface.create(family, weight > 500 ? Typeface.BOLD : Typeface.NORMAL));
        return t;
    }

    /** tw(text, size, weight, family): how wide a text is. */
    private static final class Width extends BaseFunction {
        private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);

        @Override
        public Object call(org.mozilla.javascript.Context cx, Scriptable s, Scriptable me, Object[] a) {
            String t = org.mozilla.javascript.Context.toString(a[0]);
            p.setTextSize((float) org.mozilla.javascript.Context.toNumber(a[1]) * 4);   // measured large, so rounding doesn't add up
            p.setTypeface(face(a.length > 3 ? org.mozilla.javascript.Context.toString(a[3]) : "sans-serif", a.length > 2 ? (int) org.mozilla.javascript.Context.toNumber(a[2]) : 400));
            return (double) p.measureText(t) / 4;
        }
    }

    private static String asset(Context c, String name) throws Exception {
        try (InputStream in = c.getAssets().open(name)) {
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
            return out.toString("UTF-8");
        }
    }

    /** Lays out one widget: {h, svg, hits: [[x, y, w, h, act, says], …], list: {x, y, w, h, rows: [{h, svg, hits}]}}. */
    static synchronized JSONObject layout(Context c, String kind, JSONObject data) throws Exception {
        org.mozilla.javascript.Context cx = org.mozilla.javascript.Context.enter();
        try {
            cx.setOptimizationLevel(-1);   // Android can't load classes made while running
            cx.setLanguageVersion(org.mozilla.javascript.Context.VERSION_ES6);
            if (scope == null) {
                ScriptableObject s = cx.initSafeStandardObjects();
                ScriptableObject.putProperty(s, "tw", new Width());
                cx.evaluateString(s, asset(c, "art.js"), "art.js", 1, null);
                scope = s;
            }
            Object r = ((Function) scope.get("draw", scope)).call(cx, scope, scope, new Object[]{kind, data.toString()});
            return new JSONObject(org.mozilla.javascript.Context.toString(r));
        } finally {
            org.mozilla.javascript.Context.exit();
        }
    }

    /** Draws an SVG at this size in pixels. */
    static Bitmap bitmap(String svg, int w, int h) throws Exception {
        if (!fonts) {
            SVG.registerExternalFileResolver(new SVGExternalFileResolver() {
                @Override
                public Typeface resolveFont(String family, int weight, String style) { return face(family, weight); }
            });
            fonts = true;
        }
        SVG s = SVG.getFromInputStream(new java.io.ByteArrayInputStream(svg.getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        Bitmap b = Bitmap.createBitmap(Math.max(1, w), Math.max(1, h), Bitmap.Config.ARGB_8888);
        s.setDocumentWidth(b.getWidth());
        s.setDocumentHeight(b.getHeight());
        s.renderToCanvas(new Canvas(b), new RectF(0, 0, b.getWidth(), b.getHeight()));
        return b;
    }
}
