package com.tracker.widgets;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Binder;
import android.os.Bundle;
import android.os.Process;

/**
 * My PC logged something for the Tracker, and my Claude Infinite app says so here (5.14): sync now, out of sight.
 * It checks the caller's signature itself, so it doesn't matter which of the two apps was installed first. No data goes through it.
 */
public class SyncDoor extends ContentProvider {
    @Override
    public Bundle call(String what, String arg, Bundle more) {
        Context c = getContext();
        if (c == null || !mine(c, Binder.getCallingUid())) throw new SecurityException("Not for this app");
        Bundle b = new Bundle();
        boolean ok = "sync".equals(what) && WidgetData.canSend(c);
        if (ok) {
            long me = Binder.clearCallingIdentity();
            try {
                AutoSyncWorker.now(c);
            } finally {
                Binder.restoreCallingIdentity(me);
            }
        }
        b.putBoolean("ok", ok);
        return b;
    }

    static boolean mine(Context c, int uid) {
        if (uid == Process.myUid()) return true;
        PackageManager pm = c.getPackageManager();
        String[] names = pm.getPackagesForUid(uid);
        if (names == null || names.length == 0) return false;
        for (String n : names) if (pm.checkSignatures(n, c.getPackageName()) != PackageManager.SIGNATURE_MATCH) return false;
        return true;
    }

    @Override public boolean onCreate() { return true; }
    @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) { return null; }
    @Override public String getType(Uri u) { return null; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
