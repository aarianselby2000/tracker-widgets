package com.tracker.widgets;

import android.content.ContentProviderClient;
import android.content.Context;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicReference;
import java.util.function.BooleanSupplier;

/**
 * Gets the Tracker to take in what waits in the sheet (only the Tracker can write its data). 6.0, my request: my laptop does
 * it, asked through the Claude Infinite app, so this phone doesn't load the page. When the laptop can't (off, asleep, signed
 * out), this phone opens the Tracker out of sight itself, as it always did. Never both at once.
 */
final class TrackerRun {
    private TrackerRun() {}

    static final String PC = "com.claudepc.sync";
    static final String DONE = "Synced ✓", LATE = "The Tracker didn't finish in time. It'll catch up the next time it's open.",
            PAUSED = "Sync was paused by Android. It'll catch up the next time the Tracker is open.",
            SIGN_IN = "Sign in to Claude in Tracker Widgets so Sync can open the Tracker.";
    static long PAUSE_MS = 4000;

    interface Here { String run(Context c, long start, long most, BooleanSupplier stop, Runnable tick); }
    static Here here = TrackerRun::phone;

    /** Is Claude Infinite on this phone, and new enough? */
    static boolean pcApp(Context c) { return c.getPackageManager().resolveContentProvider(PC, 0) != null; }

    /** Can anything open the Tracker? */
    static boolean can(Context c) { return pcApp(c) || TrackerWeb.signedIn(); }

    /** Why the laptop didn't do it last time; empty when it did. */
    static String last(Context c) { return WidgetData.prefs(c).getString("pc_no", ""); }

    /** Waits until everything is taken in and the numbers here are new. Says how it went, in a sentence. */
    static String go(Context c, long most, boolean inbox, BooleanSupplier stop, Runnable tick) {
        long start = System.currentTimeMillis();
        String no = pcApp(c) ? "" : null;
        for (int done = 0; no != null && System.currentTimeMillis() - start < most; ) {
            if (stop.getAsBoolean()) return PAUSED;
            tick.run();
            Bundle b = ask(c, inbox);
            String state = b.getString("state", "no");
            if (state.equals("no")) { no = b.getString("why", ""); break; }
            if (state.equals("done")) {
                WidgetData.prefs(c).edit().putString("pc_no", "").apply();
                if (WidgetData.refresh(c) == null && WidgetData.waiting(c).isEmpty()) return DONE;
                if (++done == 3) return LATE;   // something came in between, three times over
            }
            nap();
        }
        if (no != null && no.isEmpty()) return LATE;   // the laptop is still at it
        if (no != null) WidgetData.prefs(c).edit().putString("pc_no", no).apply();
        return here.run(c, System.currentTimeMillis(), most, stop, tick);
    }

    /** Asks the laptop. If the other app breaks or ends meanwhile, this one goes on. */
    private static Bundle ask(Context c, boolean inbox) {
        Bundle no = new Bundle();
        no.putString("state", "no");
        no.putString("why", "Claude Infinite didn't answer.");
        try (ContentProviderClient p = c.getContentResolver().acquireUnstableContentProviderClient(Uri.parse("content://" + PC))) {
            Bundle b = p == null ? null : p.call("sync", inbox ? "inbox" : null, null);
            return b == null ? no : b;
        } catch (Exception e) { return no; }
    }

    private static void nap() { try { Thread.sleep(PAUSE_MS); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } }

    /** On this phone: the Tracker with no window until it has taken everything in, the time runs out, or it needs a sign-in. */
    static String phone(Context c, long start, long most, BooleanSupplier stop, Runnable tick) {
        if (!TrackerWeb.signedIn()) return SIGN_IN;
        Handler h = new Handler(Looper.getMainLooper());
        AtomicReference<WebView> web = new AtomicReference<>();
        AtomicBoolean login = new AtomicBoolean(false);
        CountDownLatch made = new CountDownLatch(1);
        h.post(() -> {
            try {
                WebView w = TrackerWeb.make(c);
                w.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView view, String url) { if (TrackerWeb.isLogin(url)) login.set(true); }
                });
                // Not on screen: give it a phone-sized page so it lays out as it would on screen.
                w.measure(View.MeasureSpec.makeMeasureSpec(1080, View.MeasureSpec.EXACTLY), View.MeasureSpec.makeMeasureSpec(1400, View.MeasureSpec.EXACTLY));
                w.layout(0, 0, 1080, 1400);
                w.onResume();
                w.resumeTimers();
                w.loadUrl(WidgetData.TRACKER_URL);
                web.set(w);
            } catch (Throwable ignored) {}
            made.countDown();
        });
        try {
            made.await(15, TimeUnit.SECONDS);
            if (web.get() == null) return "Couldn't open the Tracker here.";
            while (!stop.getAsBoolean() && System.currentTimeMillis() - start < most) {
                Thread.sleep(PAUSE_MS);
                tick.run();
                if (login.get()) return SIGN_IN;
                if (WidgetData.refresh(c) == null && WidgetData.waiting(c).isEmpty() && Phone.updatedAt(c) >= start - 5000) return DONE;
            }
            return stop.getAsBoolean() ? PAUSED : LATE;
        } catch (InterruptedException e) {
            return PAUSED;
        } finally {
            h.post(() -> { WebView w = web.getAndSet(null); if (w != null) { w.stopLoading(); w.destroy(); } });
        }
    }
}
