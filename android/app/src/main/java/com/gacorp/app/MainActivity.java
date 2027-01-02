package com.gacorp.app;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.ComponentName;
import android.content.Intent;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.util.Base64;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import com.google.firebase.messaging.FirebaseMessaging;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.List;

/** Abre el sistema (Graphical OS, OpenG o Futurepad) a pantalla completa. */
public class MainActivity extends Activity {
    private static WeakReference<MainActivity> current = new WeakReference<>(null);
    private static final int REQ_FILE = 11, REQ_PERM = 12, REQ_NOTIF = 13;

    private WebView web;
    private ValueCallback<Uri[]> fileCb;
    private PermissionRequest pendingPerm;
    /** se ha contestado una llamada desde la pantalla de llamada: la web abre la llamada directamente */
    private volatile boolean pendingCall = false;

    /** Firebase da una dirección nueva: se la pasamos a la web para que la registre con tu cuenta Ga. */
    public static void sendTokenToWeb(String token) {
        MainActivity a = current.get();
        if (a != null) a.runOnUiThread(() -> a.js("window.gaNativeToken&&gaNativeToken(" + q(token) + ")"));
    }

    private static String q(String s) {
        if (s == null) return "null";
        return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'";
    }

    private void js(String code) {
        if (web != null) web.evaluateJavascript(code, null);
    }

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        current = new WeakReference<>(this);
        Ga.channels(this);

        /* pantalla completa de verdad: también por detrás de la cámara (notch) y de las barras */
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams lp = getWindow().getAttributes();
            lp.layoutInDisplayCutoutMode = Build.VERSION.SDK_INT >= 30
                    ? WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
                    : WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(lp);
        }
        if (Build.VERSION.SDK_INT >= 30) getWindow().setDecorFitsSystemWindows(false);
        getWindow().setStatusBarColor(Color.TRANSPARENT);
        getWindow().setNavigationBarColor(Color.TRANSPARENT);

        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        /* la web del sistema va abajo; encima se ponen las pestañas del Navegador (Chromium de verdad) */
        root = new android.widget.FrameLayout(this);
        root.addView(web, new android.widget.FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        /* con el teclado abierto, la web se encoge para que no tape lo que escribes */
        if (Build.VERSION.SDK_INT >= 30) {
            web.setOnApplyWindowInsetsListener((v, in) -> {
                int ime = in.getInsets(WindowInsets.Type.ime()).bottom;
                v.setPadding(0, 0, 0, ime);
                return in;
            });
        }
        fullScreen();

        /* más rápido al volver: la web se queda preparada y Android no la cierra tan fácil */
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        if (Build.VERSION.SDK_INT >= 23) web.getSettings().setOffscreenPreRaster(true);

        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setDatabaseEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setAllowFileAccess(false);
        ws.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        /* que se vea igual que en la web: sin el tamaño de letra del móvil y sin zoom */
        ws.setTextZoom(100);
        ws.setUseWideViewPort(true);
        ws.setLoadWithOverviewMode(true);
        ws.setSupportZoom(false);
        ws.setBuiltInZoomControls(false);
        ws.setDisplayZoomControls(false);
        ws.setUserAgentString(ws.getUserAgentString() + " GaAndroid/1 GaOS/" + BuildConfig.OS_KEY);

        web.addJavascriptInterface(new Bridge(), "GaAndroid");
        web.setWebViewClient(new WebViewClient() {
            /* al terminar de cargar: mirar si hay versión nueva de la web (ga_update.js) */
            @Override
            public void onPageFinished(WebView v, String u) {
                super.onPageFinished(v, u);
                deliverSession();
                String js = updJs();
                if (js != null) v.evaluateJavascript(js, null);
                watchStart(v);
            }

            /* si el motor de la web se cae (falta de memoria...), se vuelve a abrir en vez de quedarse en negro */
            @Override
            public boolean onRenderProcessGone(WebView v, android.webkit.RenderProcessGoneDetail d) {
                try { if (v.getParent() instanceof android.view.ViewGroup) ((android.view.ViewGroup) v.getParent()).removeView(v); v.destroy(); } catch (Exception ignored) {}
                if (v == web) web = null;
                runOnUiThread(() -> { try { Intent i = new Intent(MainActivity.this, MainActivity.class); i.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK); finish(); startActivity(i); } catch (Exception ignored) {} });
                return true;
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                /* las webs que se abren en una ventana se quedan dentro */
                if (!r.isForMainFrame() && ("https".equals(u.getScheme()) || "http".equals(u.getScheme()))) return false;
                if ("ga-corporation.vercel.app".equals(u.getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest req) {
                runOnUiThread(() -> askMedia(req));
            }

            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try {
                    Intent i = p.createIntent();
                    if (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    startActivityForResult(i, REQ_FILE);
                } catch (Exception e) {
                    fileCb = null;
                    return false;
                }
                return true;
            }
        });
        web.setDownloadListener((url, ua, cd, mime, len) -> {
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {}
        });

        pendingSession = getIntent().getStringExtra("ga_session");
        String app = getIntent().getStringExtra(Ga.EXTRA_APP);
        if (getIntent().getBooleanExtra("ga_call", false)) startCallMode();
        String url = BuildConfig.START_URL + (app != null && !app.isEmpty() ? "?app=" + Uri.encode(app) : "");
        if (s != null) web.restoreState(s); else web.loadUrl(url);
        cancelFrom(getIntent());

        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
        }
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(t -> {
            if (t.isSuccessful() && t.getResult() != null) {
                Ga.prefs(this).edit().putString("fcm", t.getResult()).apply();
                sendTokenToWeb(t.getResult());
            }
        });
    }

    private void cancelFrom(Intent i) {
        int id = i == null ? 0 : i.getIntExtra("ga_cancel", 0);
        if (id != 0) {
            NotificationManager nm = getSystemService(NotificationManager.class);
            if (nm != null) nm.cancel(id);
        }
    }

    /** tocar un aviso con la app ya abierta: abre esa app dentro del sistema */
    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        cancelFrom(i);
        if (i.getBooleanExtra("ga_call", false)) {
            startCallMode();
            js("window.gaNativeCall&&gaNativeCall()");
            return;
        }
        /* viene de otro sistema de Ga Corporation (botón Cambiar de sistema): seguir con la misma cuenta Ga */
        String ses = i.getStringExtra("ga_session");
        if (ses != null) { pendingSession = ses; deliverSession(); }
        String app = i.getStringExtra(Ga.EXTRA_APP);
        if (app != null && !app.isEmpty()) { js("window.gaNativeOpen&&gaNativeOpen(" + q(app) + ")"); return; }
        /* botón de inicio de Android (cuando este sistema es la pantalla de inicio) */
        if (Intent.ACTION_MAIN.equals(i.getAction()) && i.hasCategory(Intent.CATEGORY_HOME))
            js("try{dispatchEvent(new Event('ga-home'))}catch(e){}");
    }

    /** durante la llamada la app se ve aunque el móvil esté bloqueado (como una llamada normal) */
    private void startCallMode() {
        pendingCall = true;
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(true); setTurnScreenOn(true); }
        else getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void endCallMode() {
        if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(false); setTurnScreenOn(false); }
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    private void askMedia(PermissionRequest req) {
        List<String> need = new ArrayList<>();
        for (String r : req.getResources()) {
            if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r) && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.CAMERA);
            if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r) && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) need.add(Manifest.permission.RECORD_AUDIO);
        }
        if (need.isEmpty()) { req.grant(req.getResources()); return; }
        pendingPerm = req;
        requestPermissions(need.toArray(new String[0]), REQ_PERM);
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == REQ_PERM && pendingPerm != null) {
            List<String> ok = new ArrayList<>();
            for (String r : pendingPerm.getResources()) {
                if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r) && checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) ok.add(r);
                else if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(r) && checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) ok.add(r);
            }
            if (ok.isEmpty()) pendingPerm.deny(); else pendingPerm.grant(ok.toArray(new String[0]));
            pendingPerm = null;
        }
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code == REQ_FILE && fileCb != null) {
            fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result, data));
            fileCb = null;
        }
    }

    private void fullScreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) fullScreen();
    }

    @Override
    protected void onResume() {
        super.onResume();
        Ga.visible = true;
        if (web != null) {
            web.onResume();
            /* al volver a la app se trae lo que hayas cambiado en otro aparato */
            web.evaluateJavascript("try{dispatchEvent(new Event('ga-resume'))}catch(e){}", null);
            /* y mirar si hay versión nueva de la web */
            String js = updJs();
            if (js != null) web.evaluateJavascript("if(window.gaApkCheck)gaApkCheck();else{" + js + "}", null);
        }
    }

    private String updCache;
    /** ga_update.js (en assets): mira si hay versión nueva de la web y la baja con barra */
    private String updJs() {
        if (updCache != null) return updCache;
        try (java.io.InputStream in = getAssets().open("ga_update.js")) {
            java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
            byte[] b = new byte[8192]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            updCache = o.toString("UTF-8");
        } catch (Exception e) { updCache = null; }
        return updCache;
    }

    @Override
    protected void onPause() {
        Ga.visible = false;
        if (web != null) web.onPause();
        super.onPause();
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    /* ===== Navegador con Chromium de verdad: una WebView por pestaña, encima del hueco que deja la web ===== */
    private android.widget.FrameLayout root;
    private final java.util.HashMap<Integer, WebView> nb = new java.util.HashMap<>();
    void nbEvent(int id, String type, String a, String b) {
        String q = "window.gaNBEvent&&gaNBEvent(" + id + "," + org.json.JSONObject.quote(type) + "," + org.json.JSONObject.quote(a == null ? "" : a) + "," + org.json.JSONObject.quote(b == null ? "" : b) + ")";
        js(q);
    }
    void nbNavState(int id, WebView v) { nbEvent(id, "nav", v.canGoBack() ? "1" : "", v.canGoForward() ? "1" : ""); }
    @SuppressLint("SetJavaScriptEnabled")
    void nbMake(final int id, boolean incog) {
        if (nb.containsKey(id) || root == null) return;
        final WebView v = new WebView(this);
        v.setBackgroundColor(Color.WHITE);
        WebSettings s = v.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(!incog);
        s.setDatabaseEnabled(!incog);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setAllowFileAccess(false);
        s.setSupportZoom(true);
        s.setBuiltInZoomControls(true);
        s.setDisplayZoomControls(false);
        s.setUseWideViewPort(true);
        s.setLoadWithOverviewMode(true);
        s.setSupportMultipleWindows(false);
        if (incog) s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        v.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r) {
                Uri u = r.getUrl(); String sc = u.getScheme();
                if ("https".equals(sc) || "http".equals(sc) || "about".equals(sc) || "data".equals(sc) || "blob".equals(sc)) return false;
                try { Intent i = "intent".equals(sc) ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME) : new Intent(Intent.ACTION_VIEW, u);
                    i.addCategory(Intent.CATEGORY_BROWSABLE); i.setComponent(null); i.setSelector(null); startActivity(i); } catch (Exception ignored) {}
                return true;
            }
            @Override public void onPageStarted(WebView w, String url, Bitmap f) { nbEvent(id, "loading", "1", url); nbEvent(id, "url", url, null); nbNavState(id, w); }
            @Override public void onPageFinished(WebView w, String url) { nbEvent(id, "loading", "", url); nbEvent(id, "url", url, null); nbNavState(id, w); }
            @Override public void doUpdateVisitedHistory(WebView w, String url, boolean re) { nbEvent(id, "url", url, null); nbNavState(id, w); }
            @Override public boolean onRenderProcessGone(WebView w, android.webkit.RenderProcessGoneDetail d) {
                nbKill(id); nbEvent(id, "gone", null, null); return true;
            }
        });
        v.setWebChromeClient(new WebChromeClient() {
            @Override public void onReceivedTitle(WebView w, String t) { nbEvent(id, "title", t, null); }
        });
        v.setDownloadListener((url, ua, cd, mime, len) -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception ignored) {} });
        v.setVisibility(View.GONE);
        root.addView(v, new android.widget.FrameLayout.LayoutParams(10, 10));
        nb.put(id, v);
    }
    void nbKill(int id) {
        WebView v = nb.remove(id);
        if (v == null) return;
        try { root.removeView(v); v.stopLoading(); v.destroy(); } catch (Exception ignored) {}
    }
    WebView nbShown() {
        for (WebView v : nb.values()) if (v.getVisibility() == View.VISIBLE) return v;
        return null;
    }

    @Override
    public void onBackPressed() {
        /* en el Navegador, Atrás vuelve a la página anterior */
        WebView nv = nbShown();
        if (nv != null && nv.canGoBack()) { nv.goBack(); return; }
        /* como pantalla de inicio no hay nada detrás: Atrás solo cierra lo que esté abierto dentro del sistema */
        if (isDefaultHome()) { js("try{dispatchEvent(new Event('ga-back'))}catch(e){}"); return; }
        if (web != null && web.canGoBack()) web.goBack();
        else moveTaskToBack(true);
    }

    /** llega una notificación de Android: se la pasamos a la web */
    static void pushAndroidNotif(String json) {
        MainActivity a = current.get();
        if (a != null) a.runOnUiThread(() -> a.js("window.gaAndroidNotif&&gaAndroidNotif(" + json + ")"));
    }
    static void goneAndroidNotif(String key) {
        MainActivity a = current.get();
        if (a != null) a.runOnUiThread(() -> a.js("window.gaAndroidNotifGone&&gaAndroidNotifGone(" + q(key) + ")"));
    }

    /* ---- cambiar entre los sistemas de Ga Corporation (APK a APK) ---- */
    private String pendingSession;
    static String pkgOf(String os) {
        if ("openg".equals(os)) return "com.gacorp.openg";
        if ("futurepad".equals(os) || "fp".equals(os)) return "com.gacorp.futurepad";
        if ("gos".equals(os)) return "com.gacorp.graphicalos";
        return null;
    }
    /** pasa a la web la cuenta Ga que llega de otro sistema (espera a que la web esté lista) */
    void deliverSession() {
        final String s = pendingSession;
        if (s == null || web == null) return;
        pendingSession = null;
        try { new org.json.JSONObject(s); } catch (Exception e) { return; }
        js("(function t(n){if(window.gaImportSession)gaImportSession(" + s + ");else if(n<40)setTimeout(function(){t(n+1)},300)})(0)");
    }

    /** ¿Este sistema es la pantalla de inicio predeterminada de Android? */
    /* vigilante: si 20 s después de cargar el sistema no ha arrancado, se vuelve a pedir la página nueva de internet (una vez) */
    private boolean startRetried = false, startOk = false;
    private final android.os.Handler wd = new android.os.Handler(android.os.Looper.getMainLooper());
    void watchStart(final WebView v) {
        if (startOk || startRetried) return;
        wd.removeCallbacksAndMessages(null);
        wd.postDelayed(() -> {
            if (startOk || startRetried || web != v) return;
            final boolean[] answered = { false };
            try {
                v.evaluateJavascript("(function(){return !!(window.__ogReady||window.__gosReady)})()", r -> {
                    answered[0] = true;
                    if ("true".equals(r)) startOk = true; else retryStart(v);
                });
            } catch (Exception e) { retryStart(v); return; }
            wd.postDelayed(() -> { if (!answered[0]) retryStart(v); }, 6000);
        }, 20000);
    }
    void retryStart(WebView v) {
        if (startOk || startRetried || web != v) return;
        startRetried = true;
        try { v.clearCache(true); v.loadUrl(BuildConfig.START_URL + "?ga-fresh=1"); } catch (Exception ignored) {}
    }

    /* ventanas flotantes: la tablet lo dice, o están encendidas en Opciones de desarrollador, o es Xiaomi/Samsung (las tienen de serie) */
    boolean freeformOk() {
        try { if (getPackageManager().hasSystemFeature(PackageManager.FEATURE_FREEFORM_WINDOW_MANAGEMENT)) return true; } catch (Exception ignored) {}
        try { if (android.provider.Settings.Global.getInt(getContentResolver(), "enable_freeform_support", 0) != 0) return true; } catch (Exception ignored) {}
        try { if (android.provider.Settings.Global.getInt(getContentResolver(), "force_resizable_activities", 0) != 0) return true; } catch (Exception ignored) {}
        String m = (Build.MANUFACTURER + "").toLowerCase(java.util.Locale.ROOT);
        return m.contains("xiaomi") || m.contains("redmi") || m.contains("poco") || m.contains("samsung");
    }

    boolean isDefaultHome() {
        try {
            Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
            ResolveInfo r = getPackageManager().resolveActivity(i, PackageManager.MATCH_DEFAULT_ONLY);
            return r != null && r.activityInfo != null && getPackageName().equals(r.activityInfo.packageName);
        } catch (Exception e) { return false; }
    }

    @Override
    protected void onDestroy() {
        if (current.get() == this) current = new WeakReference<>(null);
        for (Integer k : new ArrayList<>(nb.keySet())) nbKill(k);
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /** Lo que la web puede pedirle a la app: window.GaAndroid */
    private class Bridge {
        /* foto de la pantalla (para que el personaje de GaBot Pro vea lo que hay): JPEG en base64, como mucho 1024 px de ancho */
        @JavascriptInterface public String screenshot() {
            final String[] out = { null };
            final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(() -> {
                try {
                    View v = root != null ? root : web;
                    int w = v.getWidth(), h = v.getHeight();
                    if (w > 0 && h > 0) {
                        float sc = Math.min(1f, 1024f / w);
                        Bitmap b = Bitmap.createBitmap(Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc)), Bitmap.Config.RGB_565);
                        Canvas c = new Canvas(b);
                        c.scale(sc, sc);
                        v.draw(c);
                        java.io.ByteArrayOutputStream bo = new java.io.ByteArrayOutputStream();
                        b.compress(Bitmap.CompressFormat.JPEG, 70, bo);
                        b.recycle();
                        out[0] = Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
                    }
                } catch (Throwable ignored) {}
                done.countDown();
            });
            try { done.await(3, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
            return out[0];
        }

        /* GaBot Pro fuera del sistema: guarda los ajustes del personaje y lo enciende o lo apaga */
        @JavascriptInterface public String petOutside(String json) {
            try {
                org.json.JSONObject o = new org.json.JSONObject(json == null ? "{}" : json);
                android.content.SharedPreferences.Editor e = GaAccess.prefs(MainActivity.this).edit();
                e.putBoolean("on", o.optBoolean("on", false));
                for (String k : new String[]{"who", "key", "alt", "model", "persona"}) if (o.has(k)) e.putString(k, o.optString(k, ""));
                e.apply();
                GaAccess.refreshAll();
            } catch (Exception ignored) {}
            return petPerms();
        }
        @JavascriptInterface public String petPerms() {
            return "{\"access\":" + GaAccess.enabled() + ",\"on\":" + GaAccess.prefs(MainActivity.this).getBoolean("on", false) + ",\"shot\":" + (android.os.Build.VERSION.SDK_INT >= 30) + "}";
        }
        @JavascriptInterface public void openAccessSettings() {
            runOnUiThread(() -> { try { startActivity(new Intent(android.provider.Settings.ACTION_ACCESSIBILITY_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) {} });
        }

        /* Navegador: pestañas con Chromium de verdad (la web dice dónde va cada una, en píxeles de la página) */
        @JavascriptInterface public boolean nbCreate(final int id, final boolean incog) { runOnUiThread(() -> nbMake(id, incog)); return true; }
        @JavascriptInterface public void nbLoad(final int id, final String url) {
            runOnUiThread(() -> { WebView v = nb.get(id); if (v == null || url == null) return;
                String l = url.toLowerCase(java.util.Locale.ROOT); if (l.startsWith("https://") || l.startsWith("http://")) v.loadUrl(url); });
        }
        @JavascriptInterface public void nbRect(final int id, final float x, final float y, final float w, final float h) {
            runOnUiThread(() -> { WebView v = nb.get(id); if (v == null) return;
                float d = getResources().getDisplayMetrics().density;
                android.widget.FrameLayout.LayoutParams lp = new android.widget.FrameLayout.LayoutParams(Math.max(1, Math.round(w * d)), Math.max(1, Math.round(h * d)));
                lp.leftMargin = Math.round(x * d); lp.topMargin = Math.round(y * d);
                v.setLayoutParams(lp);
                if (v.getVisibility() != View.VISIBLE) { for (WebView o : nb.values()) if (o != v) o.setVisibility(View.GONE); v.setVisibility(View.VISIBLE); v.bringToFront(); }
            });
        }
        @JavascriptInterface public void nbShow(final int id, final boolean on) {
            runOnUiThread(() -> { WebView v = nb.get(id); if (v == null) return; if (!on) { v.setVisibility(View.GONE); if (v.hasFocus()) web.requestFocus(); } });
        }
        @JavascriptInterface public void nbNav(final int id, final String cmd) {
            runOnUiThread(() -> { WebView v = nb.get(id); if (v == null) return;
                if ("back".equals(cmd)) { if (v.canGoBack()) v.goBack(); }
                else if ("fwd".equals(cmd)) { if (v.canGoForward()) v.goForward(); }
                else if ("reload".equals(cmd)) v.reload();
                else if ("stop".equals(cmd)) v.stopLoading();
                nbNavState(id, v); });
        }
        @JavascriptInterface public void nbDestroy(final int id) { runOnUiThread(() -> nbKill(id)); }

        /* webs de la Ga Store que no se dejan abrir dentro: ventana del navegador dentro de la app (Custom Tab) */
        @JavascriptInterface public boolean openWeb(String url) {
            final Uri u;
            try { u = Uri.parse(url); } catch (Exception e) { return false; }
            if (u == null || !("https".equals(u.getScheme()) || "http".equals(u.getScheme()))) return false;
            runOnUiThread(() -> {
                try { new androidx.browser.customtabs.CustomTabsIntent.Builder().setShowTitle(true).build().launchUrl(MainActivity.this, u); }
                catch (Exception e) { try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {} }
            });
            return true;
        }
        /* descargas: la web manda el archivo a trozos y se guarda en Descargas */
        private java.io.OutputStream out;
        private Uri item;

        @JavascriptInterface public synchronized boolean saveStart(String name, String mime) {
            try {
                String n = name.replaceAll("[\\\\/:*?\"<>|]", "_");
                item = null;
                if (Build.VERSION.SDK_INT >= 29) {
                    android.content.ContentValues v = new android.content.ContentValues();
                    v.put(android.provider.MediaStore.Downloads.DISPLAY_NAME, n);
                    v.put(android.provider.MediaStore.Downloads.MIME_TYPE, mime);
                    item = getContentResolver().insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    out = getContentResolver().openOutputStream(item);
                } else {
                    java.io.File f = new java.io.File(getExternalFilesDir(android.os.Environment.DIRECTORY_DOWNLOADS), n);
                    out = new java.io.FileOutputStream(f);
                }
                return out != null;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public synchronized boolean saveChunk(String b64) {
            try { out.write(android.util.Base64.decode(b64, android.util.Base64.DEFAULT)); return true; }
            catch (Exception e) { return false; }
        }
        @JavascriptInterface public synchronized boolean saveEnd() {
            try { out.close(); out = null; return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public String fcmToken() { return Ga.prefs(MainActivity.this).getString("fcm", ""); }
        @JavascriptInterface public String os() { return BuildConfig.OS_KEY; }
        /* juegos en horizontal: "landscape", "portrait" o cualquier otra cosa para que gire solo */
        @JavascriptInterface public void setOrientation(String mode) {
            final int o = "landscape".equals(mode) ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                : "portrait".equals(mode) ? android.content.pm.ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
                : android.content.pm.ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
            runOnUiThread(() -> setRequestedOrientation(o));
        }
        @JavascriptInterface public String version() { return BuildConfig.VERSION_NAME; }

        /* ---- pantalla de inicio (launcher): apps de Android, solo si es la predeterminada ---- */
        @JavascriptInterface public boolean isLauncher() { return isDefaultHome(); }
        /* cambiar a otro sistema: ¿tiene su APK? y abrirla pasándole la cuenta Ga */
        @JavascriptInterface public boolean isGaInstalled(String os) {
            String p = pkgOf(os);
            if (p == null) return false;
            if (p.equals(getPackageName())) return true;
            try { getPackageManager().getPackageInfo(p, 0); return true; } catch (Exception e) { return false; }
        }
        @JavascriptInterface public boolean openGaSystem(String os, String session) {
            String p = pkgOf(os);
            if (p == null || p.equals(getPackageName())) return false;
            try {
                Intent i = getPackageManager().getLaunchIntentForPackage(p);
                if (i == null) return false;
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                if (session != null && !session.isEmpty()) i.putExtra("ga_session", session);
                startActivity(i);
                return true;
            } catch (Exception e) { return false; }
        }
        /* notificaciones de Android dentro del sistema (hace falta que el usuario dé acceso) */
        @JavascriptInterface public boolean hasNotifAccess() {
            try {
                String l = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
                return l != null && l.contains(getPackageName());
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void openNotifAccess() {
            runOnUiThread(() -> {
                try { startActivity(new Intent("android.settings.ACTION_NOTIFICATION_LISTENER_SETTINGS")); }
                catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_SETTINGS)); } catch (Exception x) {} }
            });
        }
        @JavascriptInterface public String androidNotifs() { return GaNotifListener.active(MainActivity.this); }
        @JavascriptInterface public boolean openAndroidNotif(String key) { return GaNotifListener.open(key); }
        @JavascriptInterface public void dismissAndroidNotif(String key) { GaNotifListener.dismiss(key); }
        /* al apagar el sistema: abre el inicio que traía el aparato (el que no es de Ga Corporation) */
        @JavascriptInterface public boolean openStockLauncher() {
            try {
                PackageManager pm = getPackageManager();
                Intent h = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME);
                List<ResolveInfo> l = pm.queryIntentActivities(h, 0);
                ResolveInfo best = null;
                for (ResolveInfo r : l) {
                    if (r.activityInfo == null) continue;
                    String p = r.activityInfo.packageName;
                    if (p == null || p.startsWith("com.gacorp.") || p.equals("com.android.settings") || p.contains("fallbackhome") || r.activityInfo.name.toLowerCase().contains("fallback")) continue;
                    boolean sys = (r.activityInfo.applicationInfo.flags & android.content.pm.ApplicationInfo.FLAG_SYSTEM) != 0;
                    if (best == null || (sys && (best.activityInfo.applicationInfo.flags & android.content.pm.ApplicationInfo.FLAG_SYSTEM) == 0)) best = r;
                }
                if (best == null) return false;
                final Intent go = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_HOME)
                    .setComponent(new ComponentName(best.activityInfo.packageName, best.activityInfo.name))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
                runOnUiThread(() -> { try { startActivity(go); } catch (Exception e) {} });
                return true;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public void openLauncherSettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_HOME_SETTINGS)); }
                catch (Exception e) { try { startActivity(new Intent(Settings.ACTION_SETTINGS)); } catch (Exception x) {} }
            });
        }
        @JavascriptInterface public String androidApps() {
            try {
                PackageManager pm = getPackageManager();
                Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER);
                List<ResolveInfo> l = pm.queryIntentActivities(i, 0);
                List<String[]> out = new ArrayList<>();
                for (ResolveInfo r : l) {
                    if (r.activityInfo == null || getPackageName().equals(r.activityInfo.packageName)) continue;
                    out.add(new String[]{ r.activityInfo.packageName, r.activityInfo.name, String.valueOf(r.loadLabel(pm)) });
                }
                out.sort((a, b) -> a[2].compareToIgnoreCase(b[2]));
                org.json.JSONArray j = new org.json.JSONArray();
                for (String[] x : out) {
                    org.json.JSONObject o = new org.json.JSONObject();
                    o.put("p", x[0]); o.put("a", x[1]); o.put("n", x[2]); j.put(o);
                }
                return j.toString();
            } catch (Exception e) { return "[]"; }
        }
        @JavascriptInterface public String androidIcon(String pkg, String act) {
            try {
                Drawable d = getPackageManager().getActivityIcon(new ComponentName(pkg, act));
                int s = 112;
                Bitmap b = Bitmap.createBitmap(s, s, Bitmap.Config.ARGB_8888);
                Canvas c = new Canvas(b);
                d.setBounds(0, 0, s, s); d.draw(c);
                java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
                b.compress(Bitmap.CompressFormat.PNG, 100, o);
                return "data:image/png;base64," + Base64.encodeToString(o.toByteArray(), Base64.NO_WRAP);
            } catch (Exception e) { return ""; }
        }
        /* ¿la tablet deja abrir apps en ventana flotante? */
        @JavascriptInterface public boolean androidFreeform() { return freeformOk(); }
        /* abre una app de Android en ventana flotante, en el hueco que dice la web (píxeles de la página); si no se puede, normal */
        @JavascriptInterface public boolean openAndroidAppWin(final String pkg, final String act, final float x, final float y, final float w, final float h) {
            final boolean[] ok = { false };
            final java.util.concurrent.CountDownLatch done = new java.util.concurrent.CountDownLatch(1);
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                        .setComponent(new ComponentName(pkg, act))
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
                    android.os.Bundle opts = null;
                    if (Build.VERSION.SDK_INT >= 24) {
                        float d = getResources().getDisplayMetrics().density;
                        int[] at = new int[2];
                        try { web.getLocationOnScreen(at); } catch (Exception ignored) {}
                        android.graphics.Rect r = new android.graphics.Rect(at[0] + Math.round(x * d), at[1] + Math.round(y * d),
                            at[0] + Math.round((x + w) * d), at[1] + Math.round((y + h) * d));
                        android.app.ActivityOptions o = android.app.ActivityOptions.makeBasic();
                        o.setLaunchBounds(r);
                        try { android.app.ActivityOptions.class.getMethod("setLaunchWindowingMode", int.class).invoke(o, 5); } catch (Throwable ignored) {}
                        opts = o.toBundle();
                    }
                    startActivity(i, opts);
                    ok[0] = true;
                } catch (Exception e) {
                    try { startActivity(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER).setComponent(new ComponentName(pkg, act)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); ok[0] = true; } catch (Exception ignored) {}
                }
                done.countDown();
            });
            try { done.await(3, java.util.concurrent.TimeUnit.SECONDS); } catch (InterruptedException ignored) {}
            return ok[0];
        }
        @JavascriptInterface public void openDevSettings() {
            runOnUiThread(() -> { try { startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) {
                try { startActivity(new Intent(android.provider.Settings.ACTION_DEVICE_INFO_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) {} } });
        }
        @JavascriptInterface public boolean openAndroidApp(String pkg, String act) {
            try {
                Intent i = new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
                    .setComponent(new ComponentName(pkg, act))
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED);
                startActivity(i);
                return true;
            } catch (Exception e) { return false; }
        }
        /** la web pregunta si hay que abrir directamente la llamada que se acaba de contestar */
        @JavascriptInterface public boolean takeCall() { boolean c = pendingCall; pendingCall = false; return c; }
        /** la llamada ha terminado: el móvil vuelve a su bloqueo normal */
        /** No molestar del sistema: los avisos llegan sin sonido */
        @JavascriptInterface public void setDnd(boolean on) { Ga.prefs(MainActivity.this).edit().putBoolean("dnd", on).apply(); }
        @JavascriptInterface public void callEnded() { runOnUiThread(MainActivity.this::endCallMode); }
        /** la sesión de la cuenta Ga, para poder colgar una llamada desde la pantalla de llamada */
        @JavascriptInterface public void setAuth(String t) { if (t != null && t.length() < 400) Ga.prefs(MainActivity.this).edit().putString("ga_tok", t).apply(); }
        @JavascriptInterface public void openNotifSettings() {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    startActivity(i);
                } catch (Exception ignored) {}
            });
        }
    }
}
