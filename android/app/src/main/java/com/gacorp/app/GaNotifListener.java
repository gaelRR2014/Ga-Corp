package com.gacorp.app;

import android.app.Notification;
import android.app.PendingIntent;
import android.content.Context;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.os.Bundle;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;
import android.util.Base64;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.HashMap;
import java.util.Map;

/** Lee las notificaciones de Android (si el usuario da acceso) y las pasa al sistema (Graphical OS, Futurepad u OpenG). */
public class GaNotifListener extends NotificationListenerService {
    static volatile GaNotifListener inst;
    private static final Map<String, String> ICONS = new HashMap<>();

    @Override public void onListenerConnected() { inst = this; }
    @Override public void onListenerDisconnected() { inst = null; }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        JSONObject o = toJson(this, sbn);
        if (o != null) MainActivity.pushAndroidNotif(o.toString());
    }

    @Override
    public void onNotificationRemoved(StatusBarNotification sbn) {
        MainActivity.goneAndroidNotif(sbn.getKey());
    }

    static boolean skip(Context c, StatusBarNotification sbn) {
        if (sbn == null || c.getPackageName().equals(sbn.getPackageName())) return true;
        Notification n = sbn.getNotification();
        if (n == null) return true;
        if ((n.flags & Notification.FLAG_ONGOING_EVENT) != 0 || (n.flags & Notification.FLAG_FOREGROUND_SERVICE) != 0) return true;
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return true;
        return false;
    }

    static String appIcon(Context c, String pkg) {
        synchronized (ICONS) { if (ICONS.containsKey(pkg)) return ICONS.get(pkg); }
        String u = "";
        try {
            Drawable d = c.getPackageManager().getApplicationIcon(pkg);
            int s = 72;
            Bitmap b = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
            Canvas cv = new Canvas(b);
            d.setBounds(0, 0, s, s); d.draw(cv);
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            b.compress(Bitmap.CompressFormat.PNG, 100, o);
            u = "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
        } catch (Exception ignored) {}
        synchronized (ICONS) { ICONS.put(pkg, u); }
        return u;
    }

    static JSONObject toJson(Context c, StatusBarNotification sbn) {
        if (skip(c, sbn)) return null;
        try {
            Bundle ex = sbn.getNotification().extras;
            CharSequence title = ex.getCharSequence(Notification.EXTRA_TITLE);
            CharSequence text = ex.getCharSequence(Notification.EXTRA_BIG_TEXT);
            if (text == null) text = ex.getCharSequence(Notification.EXTRA_TEXT);
            if (title == null && text == null) return null;
            PackageManager pm = c.getPackageManager();
            String app = sbn.getPackageName();
            try { app = String.valueOf(pm.getApplicationLabel(pm.getApplicationInfo(sbn.getPackageName(), 0))); } catch (Exception ignored) {}
            JSONObject o = new JSONObject();
            o.put("key", sbn.getKey());
            o.put("pkg", sbn.getPackageName());
            o.put("app", app);
            o.put("title", title == null ? "" : title.toString());
            o.put("text", text == null ? "" : text.toString());
            o.put("time", sbn.getPostTime());
            o.put("icon", appIcon(c, sbn.getPackageName()));
            return o;
        } catch (Exception e) { return null; }
    }

    static String active(Context c) {
        JSONArray a = new JSONArray();
        GaNotifListener l = inst;
        if (l == null) return a.toString();
        try {
            for (StatusBarNotification sbn : l.getActiveNotifications()) {
                JSONObject o = toJson(c, sbn);
                if (o != null) a.put(o);
            }
        } catch (Exception ignored) {}
        return a.toString();
    }

    static boolean open(String key) {
        GaNotifListener l = inst;
        if (l == null || key == null) return false;
        try {
            for (StatusBarNotification sbn : l.getActiveNotifications()) {
                if (!key.equals(sbn.getKey())) continue;
                Notification n = sbn.getNotification();
                PendingIntent pi = n.contentIntent;
                if (pi != null) pi.send();
                if ((n.flags & Notification.FLAG_AUTO_CANCEL) != 0) l.cancelNotification(key);
                return pi != null;
            }
        } catch (Exception ignored) {}
        return false;
    }

    static void dismiss(String key) {
        GaNotifListener l = inst;
        if (l == null || key == null) return;
        try { l.cancelNotification(key); } catch (Exception ignored) {}
    }
}
