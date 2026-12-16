package com.gacorp.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.net.Uri;
import android.os.Build;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;

/** Canales de aviso (cada uno con su tono) y cosas que comparten las pantallas. */
public final class Ga {
    private Ga() {}

    /* Los nombres terminan en _v1: Android no deja cambiar el tono de un canal ya creado,
       así que si algún día cambiamos un tono, se sube a _v2. */
    public static final String CH_LLAMADAS = "llamadas_v1";
    public static final String CH_CHAT = "chat_v1";
    public static final String CH_GAMAIL = "gamail_v1";
    public static final String CH_GAELIX = "gaelix_v1";
    public static final String CH_GTRANSFER = "gtransfer_v1";
    public static final String CH_OTROS = "otros_v1";
    public static final String CH_SILENCIO = "silencio_v1";

    public static final String EXTRA_APP = "ga_app";
    public static final String EXTRA_TAG = "ga_tag";
    public static final String EXTRA_TITLE = "ga_title";
    public static final String EXTRA_BODY = "ga_body";

    /** true mientras el sistema está abierto delante: entonces el propio sistema ya avisa. */
    public static volatile boolean visible = false;

    public static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("ga", Context.MODE_PRIVATE);
    }

    static Uri raw(Context c, int res) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + c.getPackageName() + "/" + res);
    }

    /** No molestar encendido dentro del sistema (lo manda la web) */
    public static boolean dnd(Context c) { return prefs(c).getBoolean("dnd", false); }

    public static void channels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        AudioAttributes ring = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();
        AudioAttributes notif = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build();

        NotificationChannel ll = new NotificationChannel(CH_LLAMADAS, "Llamadas", NotificationManager.IMPORTANCE_HIGH);
        ll.setDescription("Llamadas y videollamadas entrantes");
        ll.setSound(raw(c, R.raw.ring_t1), ring);
        ll.enableVibration(true);
        ll.setVibrationPattern(new long[]{0, 800, 400, 800, 400, 800});
        ll.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        ll.setBypassDnd(false);
        nm.createNotificationChannel(ll);

        make(nm, CH_CHAT, "Chat", "Mensajes del Chat", raw(c, R.raw.n_chat), notif, NotificationManager.IMPORTANCE_HIGH);
        make(nm, CH_GAMAIL, "GaMail", "Correos nuevos", raw(c, R.raw.n_mail), notif, NotificationManager.IMPORTANCE_HIGH);
        make(nm, CH_GAELIX, "Gaelix", "Me gusta, comentarios, seguidores y mensajes", raw(c, R.raw.n_gaelix), notif, NotificationManager.IMPORTANCE_DEFAULT);
        make(nm, CH_GTRANSFER, "G Transfer", "Archivos recibidos", raw(c, R.raw.n_transfer), notif, NotificationManager.IMPORTANCE_HIGH);
        make(nm, CH_OTROS, "Otras apps", "Avisos del resto de apps", raw(c, R.raw.n_otros), notif, NotificationManager.IMPORTANCE_DEFAULT);

        /* No molestar: los avisos salen igual, pero sin sonido ni vibración */
        NotificationChannel si = new NotificationChannel(CH_SILENCIO, "No molestar", NotificationManager.IMPORTANCE_HIGH);
        si.setDescription("Avisos y llamadas mientras está activado No molestar en el sistema");
        si.setSound(null, null);
        si.enableVibration(false);
        si.setLockscreenVisibility(android.app.Notification.VISIBILITY_PUBLIC);
        nm.createNotificationChannel(si);
    }

    private static void make(NotificationManager nm, String id, String name, String desc, Uri sound, AudioAttributes aa, int imp) {
        NotificationChannel ch = new NotificationChannel(id, name, imp);
        ch.setDescription(desc);
        ch.setSound(sound, aa);
        ch.enableVibration(true);
        nm.createNotificationChannel(ch);
    }

    public static String channelFor(String app) {
        if (app == null) return CH_OTROS;
        switch (app) {
            case "llamadas": return CH_LLAMADAS;
            case "chat": return CH_CHAT;
            case "gamail": return CH_GAMAIL;
            case "gaelix": return CH_GAELIX;
            case "gtransfer": return CH_GTRANSFER;
            default: return CH_OTROS;
        }
    }

    public static int idFor(String tag) {
        return tag == null || tag.isEmpty() ? (int) (System.currentTimeMillis() & 0x7fffffff) : (tag.hashCode() & 0x7fffffff);
    }

    private static final String SB_URL = "https://aaclovaunhpikwfnvcvv.supabase.co";
    private static final String SB_KEY = "sb_publishable_g4sz6-h1bvSV5fGiGIkhXw_Flfp_XHF";

    /** "Colgar" en la pantalla de llamada: rechaza la llamada para los dos (quien llama deja de oír el tono). */
    public static void rejectCall(Context c, String tag, Runnable done) {
        final String tok = prefs(c).getString("ga_tok", "");
        long id = -1;
        try { if (tag != null && tag.startsWith("call-")) id = Long.parseLong(tag.substring(5)); } catch (Exception ignored) {}
        if (tok.isEmpty() || id < 0) { if (done != null) done.run(); return; }
        final long cid = id;
        new Thread(() -> {
            try {
                HttpURLConnection h = (HttpURLConnection) new URL(SB_URL + "/rest/v1/rpc/gp_call_set").openConnection();
                h.setRequestMethod("POST");
                h.setConnectTimeout(8000);
                h.setReadTimeout(8000);
                h.setDoOutput(true);
                h.setRequestProperty("apikey", SB_KEY);
                h.setRequestProperty("Authorization", "Bearer " + SB_KEY);
                h.setRequestProperty("Content-Type", "application/json");
                String body = "{\"p_token\":\"" + tok.replace("\\", "").replace("\"", "") + "\",\"p_id\":" + cid + ",\"p_status\":\"rejected\"}";
                try (OutputStream o = h.getOutputStream()) { o.write(body.getBytes(StandardCharsets.UTF_8)); }
                h.getResponseCode();
                h.disconnect();
            } catch (Exception ignored) {
            } finally {
                if (done != null) done.run();
            }
        }).start();
    }
}
