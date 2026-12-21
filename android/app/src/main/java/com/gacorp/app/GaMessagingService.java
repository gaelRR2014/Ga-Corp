package com.gacorp.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import java.util.Map;

/** Recibe los avisos de Firebase aunque la app esté cerrada y los pone en su canal. */
public class GaMessagingService extends FirebaseMessagingService {

    @Override
    public void onNewToken(String token) {
        Ga.prefs(this).edit().putString("fcm", token).apply();
        MainActivity.sendTokenToWeb(token);
    }

    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        String app = d.get("app"), tag = d.get("tag"), title = d.get("title"), body = d.get("body");
        if (title == null) title = "Ga Corporation";
        if (body == null) body = "";
        Ga.channels(this);
        NotificationManager nm = getSystemService(NotificationManager.class);

        /* la llamada ha dejado de sonar (la han cogido, colgado o nadie contestó) */
        if ("llamadas_fin".equals(app)) {
            if (nm != null) nm.cancel(Ga.idFor(tag));
            CallActivity.finishIfShowing(tag);
            return;
        }
        /* con el sistema abierto delante, el propio sistema ya avisa */
        if (Ga.visible) return;
        if (!NotificationManagerCompat.from(this).areNotificationsEnabled()) return;

        int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
        int id = Ga.idFor(tag);

        Intent open = new Intent(this, MainActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra(Ga.EXTRA_APP, app == null ? "" : app)
                .putExtra(Ga.EXTRA_TAG, tag);
        PendingIntent pOpen = PendingIntent.getActivity(this, id, open, flags);

        boolean quiet = Ga.dnd(this);
        NotificationCompat.Builder b = new NotificationCompat.Builder(this, quiet ? Ga.CH_SILENCIO : Ga.channelFor(app))
                .setSmallIcon(R.drawable.ic_stat_ga)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setAutoCancel(true)
                .setContentIntent(pOpen)
                .setPriority(NotificationCompat.PRIORITY_HIGH);

        /* el logo de la app que manda el aviso (Chat, Gaelix, GaMail...), no el del sistema */
        Bitmap logo = logoFor(app);
        if (logo != null) b.setLargeIcon(logo);
        String nombre = appName(app);
        if (nombre != null) b.setSubText(nombre);

        if ("llamadas".equals(app)) {
            Intent full = new Intent(this, CallActivity.class)
                    .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION)
                    .putExtra(Ga.EXTRA_TITLE, title).putExtra(Ga.EXTRA_BODY, body).putExtra(Ga.EXTRA_TAG, tag);
            PendingIntent pFull = PendingIntent.getActivity(this, id + 1, full, flags);

            Intent answer = new Intent(this, MainActivity.class)
                    .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                    .putExtra(Ga.EXTRA_APP, "llamadas").putExtra(Ga.EXTRA_TAG, tag).putExtra("ga_cancel", id).putExtra("ga_call", true);
            PendingIntent pAnswer = PendingIntent.getActivity(this, id + 2, answer, flags);

            Intent later = new Intent(this, CallActionReceiver.class).putExtra("ga_cancel", id).putExtra(Ga.EXTRA_TAG, tag);
            PendingIntent pLater = PendingIntent.getBroadcast(this, id + 3, later, flags);

            b.setCategory(NotificationCompat.CATEGORY_CALL)
                    .setOngoing(true)
                    .setAutoCancel(false)
                    .setTimeoutAfter(45000)
                    .setContentIntent(pFull)
                    .addAction(0, "Colgar", pLater)
                    .addAction(0, "Contestar", pAnswer);
            /* con No molestar solo sale el aviso, sin sonar ni abrir la pantalla de llamada */
            if (!quiet) b.setFullScreenIntent(pFull, true);
            Notification n = b.build();
            if (!quiet) n.flags |= Notification.FLAG_INSISTENT; // el tono se repite hasta que contestes o deje de sonar
            if (nm != null) nm.notify(id, n);
            return;
        }
        if (nm != null) nm.notify(id, b.build());
    }

    /** Logo de cada app (res/drawable-nodpi/logo_<app>.png). */
    private Bitmap logoFor(String app) {
        if (app == null || app.isEmpty() || !app.matches("[a-z0-9_]+")) return null;
        try {
            int res = getResources().getIdentifier("logo_" + app, "drawable", getPackageName());
            return res == 0 ? null : BitmapFactory.decodeResource(getResources(), res);
        } catch (Exception e) { return null; }
    }

    private static String appName(String app) {
        if (app == null) return null;
        switch (app) {
            case "chat": return "Chat";
            case "llamadas": return "Llamadas";
            case "gamail": return "GaMail";
            case "gaelix": return "Gaelix";
            case "gtransfer": return "G Transfer";
            case "gbank": return "G Bank";
            case "gabot": return "GaBot";
            case "noticias": return "Noticias";
            case "camara": return "Cámara";
            case "paleocraft": return "Paleocraft";
            case "zaplink": return "ZapLink";
            case "codeup": return "CodeUp";
            default: return null;
        }
    }
}
