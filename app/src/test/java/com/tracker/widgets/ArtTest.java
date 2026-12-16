package com.tracker.widgets;

import static org.junit.Assert.assertTrue;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;

import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Assume;
import org.junit.Test;
import org.junit.runner.RunWith;
import org.robolectric.RobolectricTestRunner;
import org.robolectric.RuntimeEnvironment;
import org.robolectric.annotation.Config;
import org.robolectric.annotation.GraphicsMode;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;

/** Draws the widgets from example files (-PartData=folder of {kind, data} files) into PNGs (-PartOut=folder) to look at. */
@RunWith(RobolectricTestRunner.class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = 35)
public class ArtTest {
    @Test
    public void pictures() throws Exception {
        String in = System.getProperty("art.data", ""), out = System.getProperty("art.out", "");
        Assume.assumeFalse(in.isEmpty() || out.isEmpty());
        Context c = RuntimeEnvironment.getApplication();
        float k = 2.5f;
        StringBuilder log = new StringBuilder();
        boolean bad = false;
        for (File f : new File(in).listFiles()) {
            if (!f.getName().endsWith(".json")) continue;
            String name = f.getName().replace(".json", "");
            try {
                JSONObject o = new JSONObject(new String(Files.readAllBytes(f.toPath()), "UTF-8"));
                long t0 = System.nanoTime();
                JSONObject r = Art.layout(c, o.getString("kind"), o.getJSONObject("data"));
                long t1 = System.nanoTime();
                int w = Math.round(360 * k), h = (int) Math.round(r.getDouble("h") * k);
                Bitmap b = Art.bitmap(r.getString("svg"), w, h);
                long t2 = System.nanoTime();
                JSONObject l = r.optJSONObject("list");
                int rows = 0, shown = 0;
                if (l != null) {
                    Bitmap box = Bitmap.createBitmap((int) Math.round(l.getDouble("w") * k), (int) Math.round(l.getDouble("h") * k), Bitmap.Config.ARGB_8888);
                    Canvas cv = new Canvas(box);
                    JSONArray a = l.getJSONArray("rows");
                    float y = 0;
                    rows = a.length();
                    for (int i = 0; i < a.length() && y < box.getHeight(); i++, shown++) {
                        JSONObject q = a.getJSONObject(i);
                        Bitmap rb = Art.bitmap(q.getString("svg"), box.getWidth(), (int) Math.round(q.getDouble("h") * k));
                        cv.drawBitmap(rb, 0, y, null);
                        y += rb.getHeight();
                    }
                    new Canvas(b).drawBitmap(box, (float) l.getDouble("x") * k, (float) l.getDouble("y") * k, null);
                }
                // on a wallpaper-like colour, so the see-through background shows as it will on the phone
                Bitmap all = Bitmap.createBitmap(w + 40, h + 40, Bitmap.Config.ARGB_8888);
                Canvas cv = new Canvas(all);
                cv.drawColor(0xFF3A4658);
                cv.drawBitmap(b, 20, 20, null);
                try (FileOutputStream os = new FileOutputStream(new File(out, name + ".png"))) { all.compress(Bitmap.CompressFormat.PNG, 100, os); }
                log.append(String.format("%s: layout %d ms, picture %d ms, svg %d, taps %d, rows %d/%d%n", name, (t1 - t0) / 1000000, (t2 - t1) / 1000000, r.getString("svg").length(), r.getJSONArray("hits").length(), shown, rows));
            } catch (Throwable e) {
                bad = true;
                log.append(name).append(": FAILED ").append(e).append("\n");
                for (int i = 0; i < Math.min(8, e.getStackTrace().length); i++) log.append("    ").append(e.getStackTrace()[i]).append("\n");
            }
        }
        Files.write(new File(out, "log.txt").toPath(), log.toString().getBytes("UTF-8"));
        assertTrue(log.toString(), !bad);
    }
}
