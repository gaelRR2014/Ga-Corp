package com.gacorp.app;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.GestureDescription;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Path;
import android.graphics.PixelFormat;
import android.graphics.Rect;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.InputType;
import android.util.Base64;
import android.util.TypedValue;
import android.view.Display;
import android.view.Gravity;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.view.accessibility.AccessibilityEvent;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.view.inputmethod.EditorInfo;
import android.widget.Button;
import android.widget.EditText;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;

/**
 * GaBot Pro fuera del sistema: el personaje flota encima de cualquier app de Android
 * (ventana de accesibilidad, no hace falta otro permiso) y puede usar las apps por ti:
 * mirar la pantalla, pulsar, escribir, bajar, abrir apps, atrás e inicio.
 * Se enciende desde GaBot > Ajustes > GaBot Pro ("Fuera del sistema") y con el permiso de Accesibilidad.
 * Nunca paga, borra ni envía mensajes a otras personas sin que lo confirmes en el chat.
 */
public class GaAccess extends AccessibilityService {
    static volatile GaAccess inst;
    static final String PREFS = "gapet";
    private static final Pattern RISKY = Pattern.compile("pagar|pago|transfer|enviar dinero|comprar|suscrib|borrar|eliminar|restablecer|formatear|cerrar sesi|desinstalar|pay|buy|delete|remove|uninstall|send money|log ?out|sign ?out", Pattern.CASE_INSENSITIVE);
    private static final String[][] PETS = {
            {"gasu", "Gasu", "un chico gamer alegre, con cascos"}, {"mimi", "Mimi", "una chica gamer dulce con orejas de gata"},
            {"kiro", "Kiro", "un chico tranquilo y muy listo de pelo blanco"}, {"panda", "Panda", "un chico con traje de panda, gracioso y perezoso"},
            {"shado", "Shado", "un guerrero de las sombras misterioso pero amable"}, {"zyron", "Zyron", "un robot futurista con humor tecnológico"},
            {"flare", "Flare", "un chico de fuego lleno de energía"}, {"kage", "Kage", "un ninja sigiloso que va al grano"},
            {"dex", "Dex", "un chico chulo y relajado con gafas de sol"}, {"bubu", "Bubu", "una bolita azul blandita y tierna"}};

    private final Handler ui = new Handler(Looper.getMainLooper());
    private WindowManager wm;
    private FrameLayout petView;
    private ImageView petImg;
    private WindowManager.LayoutParams petLp, chatLp;
    private LinearLayout chatView, msgs;
    private ScrollView msgScroll;
    private EditText input;
    private TextView dot;
    private Bitmap[] frames;
    private String who = "";
    private int frame = 0;
    private String mode = "idle";
    private long lastTouch = System.currentTimeMillis();
    private boolean busy = false, chatOpen = false;
    private final List<String[]> hist = new ArrayList<>();
    private final List<AccessibilityNodeInfo> snap = new ArrayList<>();
    private final Runnable anim = new Runnable() { public void run() { tick(); ui.postDelayed(this, 220); } };

    @Override protected void onServiceConnected() { inst = this; wm = (WindowManager) getSystemService(WINDOW_SERVICE); refresh(); }
    @Override public void onAccessibilityEvent(AccessibilityEvent e) { }
    @Override public void onInterrupt() { }
    @Override public void onDestroy() { inst = null; ui.post(this::removeAll); super.onDestroy(); }
    @Override public boolean onUnbind(Intent i) { inst = null; ui.post(this::removeAll); return super.onUnbind(i); }

    static boolean enabled() { return inst != null; }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, MODE_PRIVATE); }

    /** Lo llama la app (MainActivity) cuando cambian los ajustes del personaje. */
    static void refreshAll() { GaAccess s = inst; if (s != null) s.ui.post(s::refresh); }

    private int dp(float v) { return Math.round(TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics())); }
    private String pref(String k) { return prefs(this).getString(k, ""); }

    void refresh() {
        boolean on = prefs(this).getBoolean("on", false);
        if (!on) { removeAll(); return; }
        String w = pref("who"); if (w.isEmpty()) w = "gasu";
        if (petView == null) buildPet();
        if (!w.equals(who) || frames == null) { who = w; loadSprites(w); }
    }

    private void removeAll() {
        ui.removeCallbacks(anim);
        try { if (petView != null) wm.removeView(petView); } catch (Exception ignored) {}
        try { if (chatView != null && chatView.getParent() != null) wm.removeView(chatView); } catch (Exception ignored) {}
        petView = null; chatView = null; chatOpen = false; frames = null; who = "";
    }

    /* ---------- el personaje ---------- */
    private void buildPet() {
        int s = dp(84);
        petView = new FrameLayout(this);
        petImg = new ImageView(this);
        petImg.setScaleType(ImageView.ScaleType.FIT_CENTER);
        petView.addView(petImg, new FrameLayout.LayoutParams(s, s));
        dot = new TextView(this);
        dot.setText("...");
        dot.setTextColor(Color.parseColor("#223344"));
        dot.setTextSize(12);
        dot.setPadding(dp(6), dp(1), dp(6), dp(1));
        GradientDrawable dg = new GradientDrawable(); dg.setColor(Color.WHITE); dg.setCornerRadius(dp(10)); dot.setBackground(dg);
        dot.setVisibility(View.GONE);
        FrameLayout.LayoutParams dl = new FrameLayout.LayoutParams(-2, -2); dl.gravity = Gravity.TOP | Gravity.END;
        petView.addView(dot, dl);
        petLp = new WindowManager.LayoutParams(s, s, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE | WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT);
        petLp.gravity = Gravity.TOP | Gravity.START;
        android.util.DisplayMetrics m = getResources().getDisplayMetrics();
        petLp.x = m.widthPixels - s - dp(16); petLp.y = m.heightPixels - s - dp(120);
        petView.setOnTouchListener(new View.OnTouchListener() {
            float sx, sy; int ox, oy; boolean moved;
            @Override public boolean onTouch(View v, MotionEvent e) {
                switch (e.getActionMasked()) {
                    case MotionEvent.ACTION_DOWN: sx = e.getRawX(); sy = e.getRawY(); ox = petLp.x; oy = petLp.y; moved = false; lastTouch = System.currentTimeMillis(); return true;
                    case MotionEvent.ACTION_MOVE:
                        float dx = e.getRawX() - sx, dy = e.getRawY() - sy;
                        if (!moved && Math.hypot(dx, dy) > dp(8)) moved = true;
                        if (moved) { petLp.x = ox + Math.round(dx); petLp.y = oy + Math.round(dy); try { wm.updateViewLayout(petView, petLp); } catch (Exception ignored) {} placeChat(); }
                        return true;
                    case MotionEvent.ACTION_UP:
                        if (!moved) { if (chatOpen) hideChat(); else showChat(); }
                        return true;
                }
                return false;
            }
        });
        try { wm.addView(petView, petLp); } catch (Exception ignored) { petView = null; return; }
        ui.removeCallbacks(anim); ui.post(anim);
    }

    private void loadSprites(final String name) {
        new Thread(() -> {
            try {
                HttpURLConnection c = (HttpURLConnection) new URL("https://ga-corporation.vercel.app/gabot-pets/" + name + ".webp").openConnection();
                c.setConnectTimeout(8000); c.setReadTimeout(15000);
                Bitmap sheet = BitmapFactory.decodeStream(c.getInputStream());
                if (sheet == null) return;
                int cw = sheet.getWidth() / 3, ch = sheet.getHeight() / 4;
                Bitmap[] f = new Bitmap[12];
                for (int i = 0; i < 12; i++) f[i] = Bitmap.createBitmap(sheet, (i % 3) * cw, (i / 3) * ch, cw, ch);
                ui.post(() -> { frames = f; frame = 0; tick(); });
            } catch (Exception ignored) {}
        }).start();
    }

    private static final int[] IDLE = {0, 1, 0, 2}, TALK = {6, 7, 8, 7}, SLEEP = {11}, SIT = {9, 10, 9, 10};
    private int tickN = 0;
    private void tick() {
        if (petImg == null || frames == null) return;
        tickN++;
        long idle = System.currentTimeMillis() - lastTouch;
        String m = busy || chatOpen ? "talk" : idle > 60000 ? "sleep" : idle > 25000 ? "sit" : "idle";
        if (!m.equals(mode)) { mode = m; frame = 0; }
        int[] seq = m.equals("talk") ? TALK : m.equals("sleep") ? SLEEP : m.equals("sit") ? SIT : IDLE;
        int every = m.equals("talk") ? 1 : m.equals("idle") ? 3 : 4;
        if (tickN % every == 0) frame = (frame + 1) % seq.length;
        petImg.setImageBitmap(frames[seq[frame % seq.length]]);
    }

    /* ---------- la ventanita de chat ---------- */
    private GradientDrawable round(int color, float r) { GradientDrawable g = new GradientDrawable(); g.setColor(color); g.setCornerRadius(dp(r)); return g; }
    private String petName() { for (String[] p : PETS) if (p[0].equals(who)) return p[1]; return "Gasu"; }
    private String petDesc() { for (String[] p : PETS) if (p[0].equals(who)) return p[2]; return PETS[0][2]; }

    private void buildChat() {
        chatView = new LinearLayout(this);
        chatView.setOrientation(LinearLayout.VERTICAL);
        chatView.setBackground(round(Color.argb(240, 22, 24, 38), 20));
        chatView.setPadding(dp(10), dp(8), dp(10), dp(10));
        LinearLayout hd = new LinearLayout(this); hd.setGravity(Gravity.CENTER_VERTICAL);
        TextView t = new TextView(this); t.setText(petName()); t.setTextColor(Color.WHITE); t.setTextSize(15); t.setTypeface(null, android.graphics.Typeface.BOLD);
        hd.addView(t, new LinearLayout.LayoutParams(0, -2, 1));
        Button mn = smallBtn("–"); mn.setOnClickListener(v -> hideChat()); hd.addView(mn);
        Button x = smallBtn("×"); x.setOnClickListener(v -> { hist.clear(); msgs.removeAllViews(); input.setText(""); hideChat(); }); hd.addView(x);
        chatView.addView(hd);
        msgScroll = new ScrollView(this);
        msgs = new LinearLayout(this); msgs.setOrientation(LinearLayout.VERTICAL); msgs.setPadding(0, dp(6), 0, dp(6));
        msgScroll.addView(msgs);
        chatView.addView(msgScroll, new LinearLayout.LayoutParams(-1, dp(230)));
        LinearLayout row = new LinearLayout(this); row.setGravity(Gravity.CENTER_VERTICAL);
        input = new EditText(this);
        input.setHint("Escribe a " + petName() + "...");
        input.setHintTextColor(Color.argb(140, 255, 255, 255)); input.setTextColor(Color.WHITE); input.setTextSize(14);
        input.setBackground(round(Color.argb(40, 255, 255, 255), 12)); input.setPadding(dp(10), dp(8), dp(10), dp(8));
        input.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        input.setImeOptions(EditorInfo.IME_ACTION_SEND);
        input.setOnEditorActionListener((v, id, ev) -> { send(); return true; });
        row.addView(input, new LinearLayout.LayoutParams(0, -2, 1));
        Button go = new Button(this); go.setText("Enviar"); go.setAllCaps(false); go.setTextColor(Color.WHITE); go.setBackground(round(Color.parseColor("#4F8BFF"), 12));
        go.setOnClickListener(v -> send());
        LinearLayout.LayoutParams gl = new LinearLayout.LayoutParams(-2, dp(40)); gl.leftMargin = dp(6);
        row.addView(go, gl);
        chatView.addView(row);
        chatLp = new WindowManager.LayoutParams(dp(300), -2, WindowManager.LayoutParams.TYPE_ACCESSIBILITY_OVERLAY,
                WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS, PixelFormat.TRANSLUCENT);
        chatLp.gravity = Gravity.TOP | Gravity.START;
        chatLp.softInputMode = WindowManager.LayoutParams.SOFT_INPUT_ADJUST_PAN;
    }

    private Button smallBtn(String s) {
        Button b = new Button(this); b.setText(s); b.setTextColor(Color.WHITE); b.setTextSize(16); b.setAllCaps(false);
        b.setBackground(round(Color.argb(40, 255, 255, 255), 10));
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(dp(34), dp(34)); l.leftMargin = dp(6); b.setLayoutParams(l);
        b.setPadding(0, 0, 0, 0); return b;
    }

    private void placeChat() {
        if (!chatOpen || chatView == null || petLp == null) return;
        android.util.DisplayMetrics m = getResources().getDisplayMetrics();
        int w = dp(300), h = dp(330);
        int x = petLp.x + petLp.width / 2 - w / 2, y = petLp.y - h - dp(8);
        if (y < dp(24)) y = Math.min(m.heightPixels - h - dp(8), petLp.y + petLp.height + dp(8));
        chatLp.x = Math.max(dp(8), Math.min(m.widthPixels - w - dp(8), x)); chatLp.y = Math.max(dp(8), y);
        try { wm.updateViewLayout(chatView, chatLp); } catch (Exception ignored) {}
    }

    private void showChat() {
        lastTouch = System.currentTimeMillis();
        if (chatView == null) buildChat();
        if (chatView.getParent() == null) { try { wm.addView(chatView, chatLp); } catch (Exception e) { return; } }
        chatOpen = true; dot.setVisibility(View.GONE);
        if (hist.isEmpty() && msgs.getChildCount() == 0) addMsg("b", "¡Hola! Soy " + petName() + ". Puedo usar tus apps: dime qué quieres que haga.");
        placeChat();
        input.requestFocus();
    }

    private void hideChat() {
        chatOpen = false;
        try { if (chatView != null && chatView.getParent() != null) wm.removeView(chatView); } catch (Exception ignored) {}
    }

    private TextView addMsg(String k, String t) {
        TextView v = new TextView(this);
        v.setText(t); v.setTextColor(Color.WHITE); v.setTextSize(14); v.setPadding(dp(10), dp(7), dp(10), dp(7));
        v.setBackground(round(k.equals("u") ? Color.parseColor("#4F8BFF") : Color.argb(36, 255, 255, 255), 14));
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(-2, -2);
        l.gravity = k.equals("u") ? Gravity.END : Gravity.START; l.topMargin = dp(5);
        msgs.addView(v, l);
        msgScroll.post(() -> msgScroll.fullScroll(View.FOCUS_DOWN));
        if (k.equals("u") || k.equals("b")) { hist.add(new String[]{k.equals("u") ? "user" : "model", t}); while (hist.size() > 12) hist.remove(0); }
        return v;
    }

    private void send() {
        final String t = input.getText().toString().trim();
        if (t.isEmpty() || busy) return;
        input.setText(""); lastTouch = System.currentTimeMillis();
        addMsg("u", t);
        final TextView w = addMsg("w", "Pensando...");
        w.setAlpha(0.75f);
        busy = true;
        new Thread(() -> {
            String out;
            try { out = agent(w); } catch (Exception e) { out = errText(e.getMessage()); }
            final String fin = out;
            ui.post(() -> { msgs.removeView(w); addMsg("b", fin); busy = false;
                if (!chatOpen) { showChat(); } });
        }).start();
    }

    private String errText(String m) {
        if (m == null) m = "";
        if (m.equals("NOKEY")) return "Necesito tu clave de Gemini: ponla en GaBot > Ajustes y vuelve a encenderme.";
        if (m.contains("HTTP429")) return "Se ha acabado el límite de Gemini por ahora. Prueba más tarde.";
        if (m.matches("(?s).*HTTP50[0-4].*")) return "Ahora mismo Google tiene muchísima gente usando Gemini. Prueba otra vez en un rato.";
        if (m.matches("(?s).*HTTP40[013].*") && m.toLowerCase(Locale.ROOT).matches("(?s).*(key|credential|token).*")) return "Google no acepta tu clave de Gemini. Pulsa \"Probar clave\" en GaBot > Ajustes.";
        return "No he podido hacerlo (" + (m.length() > 140 ? m.substring(0, 140) : m) + "). Prueba otra vez.";
    }

    private void status(final TextView w, final String s) { ui.post(() -> w.setText(s)); }

    /* ---------- lo que hace con Gemini ---------- */
    private String agent(TextView w) throws Exception {
        String key = pref("key"), alt = pref("alt");
        if (key.isEmpty()) { key = alt; alt = ""; }
        if (key.isEmpty()) throw new Exception("NOKEY");
        String sys = "Eres " + petName() + ", el personaje asistente de GaBot que flota encima de las apps de Android. Eres " + petDesc() + ". " +
                (pref("persona").isEmpty() ? "" : "Estilo extra: " + pref("persona") + ". ") +
                "Puedes USAR EL MÓVIL por la persona con tus herramientas: mirar la pantalla (te llega una foto con números rojos encima de cada elemento y la lista de elementos con su id), pulsar, escribir, bajar, abrir apps, ir atrás y a la pantalla de inicio. " +
                "Si te piden hacer algo, hazlo tú paso a paso, mirando la pantalla después de cada cambio. Si algo no sale, prueba otra forma. " +
                "Nunca pagues, transfieras dinero, compres, borres cosas, desinstales, cierres sesión ni envíes mensajes a otras personas sin que la persona lo confirme antes en el chat: pregúntale primero. " +
                "Al acabar, di en 1 o 2 frases qué has hecho. Si solo es una pregunta, contesta corto. Responde siempre en el idioma de la persona.";
        JSONArray contents = new JSONArray();
        int from = 0;
        while (from < hist.size() && !hist.get(from)[0].equals("user")) from++;
        for (int i = from; i < hist.size(); i++) {
            String[] h = hist.get(i);
            JSONObject c = new JSONObject().put("role", h[0]).put("parts", new JSONArray().put(new JSONObject().put("text", h[1])));
            contents.put(c);
        }
        /* con la pregunta va la pantalla de ahora */
        status(w, "Mirando la pantalla...");
        JSONObject scr = scan();
        JSONObject last = contents.getJSONObject(contents.length() - 1);
        last.getJSONArray("parts").put(new JSONObject().put("text", "[Pantalla ahora: " + scr.toString().substring(0, Math.min(6000, scr.toString().length())) + "]"));
        String img = shot();
        if (img != null) last.getJSONArray("parts").put(new JSONObject().put("inlineData", new JSONObject().put("mimeType", "image/jpeg").put("data", img)));
        List<String> models = new ArrayList<>();
        String saved = prefs(this).getString("modelOk", "");
        if (!saved.isEmpty()) models.add(saved);
        String mm = pref("model"); if (!mm.isEmpty() && !mm.contains("lite") && !mm.startsWith("gemini-2") && !models.contains(mm)) models.add(mm);
        for (String x : new String[]{"gemini-3.6-flash", "gemini-3.5-flash", "gemini-3.5-flash-lite"}) if (!models.contains(x)) models.add(x);
        String model = models.remove(0);
        int steps = 0;
        while (true) {
            /* solo va la foto más nueva */
            boolean seen = false;
            for (int i = contents.length() - 1; i >= 0; i--) {
                JSONArray ps = contents.getJSONObject(i).optJSONArray("parts"); if (ps == null) continue;
                for (int j = ps.length() - 1; j >= 0; j--) if (ps.getJSONObject(j).has("inlineData")) { if (seen) ps.remove(j); else seen = true; }
            }
            JSONObject body = new JSONObject()
                    .put("system_instruction", new JSONObject().put("parts", new JSONArray().put(new JSONObject().put("text", sys))))
                    .put("contents", contents).put("tools", tools());
            String[] res = post("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", key, body.toString());
            int code = Integer.parseInt(res[0]);
            if (code != 200) {
                String det = "";
                try { det = new JSONObject(res[1]).getJSONObject("error").optString("message", ""); } catch (Exception ignored) {}
                String dl = det.toLowerCase(Locale.ROOT);
                if ((code == 400 || code == 401 || code == 403) && dl.matches("(?s).*(key|credential|token).*") && !alt.isEmpty()) { key = alt; alt = ""; continue; }
                if ((code == 400 || code == 403 || code == 404 || code == 429) && dl.matches("(?s).*(model|no longer available|not found|not supported|quota).*") && !models.isEmpty()) {
                    java.util.regex.Matcher mt = Pattern.compile("use models/([\\w.-]+)").matcher(det);
                    if (mt.find() && !models.contains(mt.group(1)) && !mt.group(1).equals(model)) models.add(0, mt.group(1));
                    model = models.remove(0); prefs(this).edit().remove("modelOk").apply(); continue;
                }
                throw new Exception("HTTP" + code + " " + det);
            }
            prefs(this).edit().putString("modelOk", model).apply();
            JSONObject d = new JSONObject(res[1]);
            JSONObject content = d.getJSONArray("candidates").getJSONObject(0).optJSONObject("content");
            JSONArray parts = content == null ? new JSONArray() : content.optJSONArray("parts");
            if (parts == null) parts = new JSONArray();
            List<JSONObject> calls = new ArrayList<>();
            StringBuilder text = new StringBuilder();
            for (int i = 0; i < parts.length(); i++) {
                JSONObject p = parts.getJSONObject(i);
                if (p.has("functionCall")) calls.add(p.getJSONObject("functionCall")); else text.append(p.optString("text", ""));
            }
            if (calls.isEmpty() || steps >= 14) { String s = text.toString().trim(); return s.isEmpty() ? (steps > 0 ? "¡Hecho!" : "No sé qué decir a eso.") : s; }
            contents.put(content);
            JSONArray resp = new JSONArray();
            for (JSONObject fc : calls) {
                steps++;
                String name = fc.optString("name");
                JSONObject args = fc.optJSONObject("args"); if (args == null) args = new JSONObject();
                status(w, label(name, args));
                JSONObject out = tool(name, args);
                resp.put(new JSONObject().put("functionResponse", new JSONObject().put("name", name).put("response", new JSONObject().put("result", out))));
                if (name.equals("ver_pantalla")) { String im = shot(); if (im != null) resp.put(new JSONObject().put("inlineData", new JSONObject().put("mimeType", "image/jpeg").put("data", im))); }
            }
            contents.put(new JSONObject().put("role", "user").put("parts", resp));
        }
    }

    private String label(String n, JSONObject a) {
        switch (n) {
            case "abrir_app": return "Abriendo " + a.optString("nombre");
            case "pulsar": return "Pulsando...";
            case "escribir": return "Escribiendo...";
            case "desplazar": return "Bajando...";
            case "atras": return "Atrás...";
            case "inicio": return "Inicio...";
            default: return "Mirando la pantalla...";
        }
    }

    private JSONArray tools() throws Exception {
        JSONArray f = new JSONArray();
        f.put(fn("ver_pantalla", "Mira la pantalla ahora mismo: te llega una foto con números rojos encima de cada elemento y la lista de elementos con su id. Úsala antes de pulsar o escribir, y otra vez después de cada cambio.", null, null));
        f.put(fn("abrir_app", "Abre una app del móvil por su nombre (YouTube, WhatsApp, Ajustes, Chrome...).", new String[][]{{"nombre", "string"}}, new String[]{"nombre"}));
        f.put(fn("pulsar", "Pulsa un elemento por su id (de ver_pantalla). Para pagar, transferir, comprar, borrar, desinstalar o cerrar sesión pon confirmado=true SOLO si la persona ya lo ha confirmado en el chat.", new String[][]{{"id", "integer"}, {"confirmado", "boolean"}}, new String[]{"id"}));
        f.put(fn("escribir", "Escribe texto en un campo (por su id). enviar=true pulsa Intro/Buscar/Enviar del teclado al acabar.", new String[][]{{"id", "integer"}, {"texto", "string"}, {"enviar", "boolean"}}, new String[]{"id", "texto"}));
        f.put(fn("desplazar", "Baja o sube la pantalla para ver más. direccion: abajo o arriba.", new String[][]{{"direccion", "string"}}, new String[]{"direccion"}));
        f.put(fn("atras", "Pulsa el botón Atrás de Android.", null, null));
        f.put(fn("inicio", "Va a la pantalla de inicio de Android.", null, null));
        return new JSONArray().put(new JSONObject().put("functionDeclarations", f));
    }

    private JSONObject fn(String name, String desc, String[][] props, String[] req) throws Exception {
        JSONObject o = new JSONObject().put("name", name).put("description", desc);
        if (props != null) {
            JSONObject p = new JSONObject();
            for (String[] x : props) p.put(x[0], new JSONObject().put("type", x[1]));
            JSONObject par = new JSONObject().put("type", "object").put("properties", p);
            if (req != null) { JSONArray r = new JSONArray(); for (String s : req) r.put(s); par.put("required", r); }
            o.put("parameters", par);
        }
        return o;
    }

    private String[] post(String url, String key, String body) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setRequestMethod("POST"); c.setDoOutput(true);
        c.setConnectTimeout(15000); c.setReadTimeout(60000);
        c.setRequestProperty("Content-Type", "application/json");
        c.setRequestProperty("x-goog-api-key", key);
        try (OutputStream o = c.getOutputStream()) { o.write(body.getBytes("UTF-8")); }
        int code = c.getResponseCode();
        InputStream in = code >= 400 ? c.getErrorStream() : c.getInputStream();
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        if (in != null) { byte[] b = new byte[8192]; int n; while ((n = in.read(b)) > 0) bo.write(b, 0, n); in.close(); }
        return new String[]{String.valueOf(code), bo.toString("UTF-8")};
    }

    /* ---------- ver la pantalla ---------- */
    private AccessibilityNodeInfo appRoot() {
        try {
            List<AccessibilityWindowInfo> ws = getWindows();
            for (AccessibilityWindowInfo w : ws) {
                if (w.getType() == AccessibilityWindowInfo.TYPE_APPLICATION) { AccessibilityNodeInfo r = w.getRoot(); if (r != null) return r; }
            }
        } catch (Exception ignored) {}
        return getRootInActiveWindow();
    }

    private static String txt(AccessibilityNodeInfo n) {
        CharSequence t = n.getText(), d = n.getContentDescription();
        String s = t != null ? t.toString() : "";
        if (d != null && !s.contains(d)) s = s.isEmpty() ? d.toString() : s + " · " + d;
        if (s.isEmpty() && Build.VERSION.SDK_INT >= 26 && n.getHintText() != null) s = n.getHintText().toString();
        if (s.isEmpty()) {
            for (int i = 0; i < n.getChildCount() && s.length() < 60; i++) {
                AccessibilityNodeInfo c = n.getChild(i); if (c == null) continue;
                CharSequence ct = c.getText() != null ? c.getText() : c.getContentDescription();
                if (ct != null) s += (s.isEmpty() ? "" : " ") + ct;
            }
        }
        s = s.replace('\n', ' ').trim();
        return s.length() > 80 ? s.substring(0, 80) : s;
    }

    private JSONObject scan() throws Exception {
        snap.clear();
        JSONArray out = new JSONArray();
        AccessibilityNodeInfo r = appRoot();
        String pkg = r != null && r.getPackageName() != null ? r.getPackageName().toString() : "";
        if (r != null) walk(r, out, 0);
        String appName = pkg;
        try { appName = getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(pkg, 0)).toString(); } catch (Exception ignored) {}
        return new JSONObject().put("app_abierta", appName).put("elementos", out);
    }

    private void walk(AccessibilityNodeInfo n, JSONArray out, int depth) throws Exception {
        if (n == null || depth > 40 || snap.size() >= 90) return;
        if (!n.isVisibleToUser()) return;
        boolean edit = n.isEditable(), act = n.isClickable() || n.isCheckable() || n.isLongClickable() || edit || n.isScrollable();
        if (act) {
            String t = txt(n);
            if (!t.isEmpty() || edit || n.isScrollable()) {
                snap.add(n);
                String k = edit ? "campo de texto" : n.isCheckable() ? (n.isChecked() ? "interruptor [activado]" : "interruptor [desactivado]") : n.isScrollable() && !n.isClickable() ? "zona que se baja" : "botón";
                out.put(new JSONObject().put("id", snap.size()).put("tipo", k).put("texto", t));
            }
        }
        for (int i = 0; i < n.getChildCount(); i++) walk(n.getChild(i), out, depth + 1);
    }

    @android.annotation.TargetApi(30)
    /** Foto de la pantalla (Android 11 o más) con el número de cada elemento encima; JPEG en base64. */
    private String shot() {
        if (Build.VERSION.SDK_INT < 30) return null;
        final Bitmap[] got = {null};
        final CountDownLatch done = new CountDownLatch(1);
        try {
            takeScreenshot(Display.DEFAULT_DISPLAY, Executors.newSingleThreadExecutor(), new TakeScreenshotCallback() {
                @Override public void onSuccess(ScreenshotResult r) {
                    try { Bitmap hw = Bitmap.wrapHardwareBuffer(r.getHardwareBuffer(), r.getColorSpace()); if (hw != null) got[0] = hw.copy(Bitmap.Config.ARGB_8888, true); r.getHardwareBuffer().close(); } catch (Exception ignored) {}
                    done.countDown();
                }
                @Override public void onFailure(int e) { done.countDown(); }
            });
            done.await(4, TimeUnit.SECONDS);
        } catch (Exception ignored) {}
        Bitmap b = got[0];
        if (b == null) return null;
        try {
            Canvas c = new Canvas(b);
            Paint bg = new Paint(); bg.setColor(Color.argb(230, 255, 40, 90));
            Paint tp = new Paint(Paint.ANTI_ALIAS_FLAG); tp.setColor(Color.WHITE); tp.setTextSize(Math.max(22, b.getWidth() / 40f)); tp.setFakeBoldText(true);
            Rect rr = new Rect();
            for (int i = 0; i < snap.size(); i++) {
                try { snap.get(i).getBoundsInScreen(rr); } catch (Exception e) { continue; }
                String s = String.valueOf(i + 1);
                float w = tp.measureText(s) + 10, h = tp.getTextSize() + 6;
                c.drawRect(rr.left, rr.top, rr.left + w, rr.top + h, bg);
                c.drawText(s, rr.left + 5, rr.top + h - 6, tp);
            }
            float sc = Math.min(1f, 1024f / b.getWidth());
            Bitmap s2 = sc < 1 ? Bitmap.createScaledBitmap(b, Math.round(b.getWidth() * sc), Math.round(b.getHeight() * sc), true) : b;
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            s2.compress(Bitmap.CompressFormat.JPEG, 70, bo);
            return Base64.encodeToString(bo.toByteArray(), Base64.NO_WRAP);
        } catch (Exception e) { return null; }
    }

    /* ---------- usar las apps ---------- */
    private static String norm(String s) {
        s = Normalizer.normalize(s == null ? "" : s, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return s.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
    }

    private void sleep(long ms) { try { Thread.sleep(ms); } catch (InterruptedException ignored) {} }

    private boolean tap(Rect r) {
        if (Build.VERSION.SDK_INT < 24) return false;
        Path p = new Path(); p.moveTo(r.centerX(), r.centerY());
        GestureDescription g = new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 60)).build();
        return dispatchGesture(g, null, null);
    }

    private boolean swipe(boolean down) {
        android.util.DisplayMetrics m = getResources().getDisplayMetrics();
        Path p = new Path();
        float x = m.widthPixels / 2f, y1 = m.heightPixels * (down ? 0.75f : 0.3f), y2 = m.heightPixels * (down ? 0.3f : 0.75f);
        p.moveTo(x, y1); p.lineTo(x, y2);
        return dispatchGesture(new GestureDescription.Builder().addStroke(new GestureDescription.StrokeDescription(p, 0, 350)).build(), null, null);
    }

    private JSONObject ok() throws Exception { return new JSONObject().put("ok", true); }
    private JSONObject err(String s) throws Exception { return new JSONObject().put("error", s); }

    private JSONObject tool(String name, JSONObject a) throws Exception {
        try {
            switch (name) {
                case "ver_pantalla": return scan();
                case "atras": performGlobalAction(GLOBAL_ACTION_BACK); sleep(700); return ok();
                case "inicio": performGlobalAction(GLOBAL_ACTION_HOME); sleep(900); return ok();
                case "abrir_app": {
                    String q = norm(a.optString("nombre"));
                    if (q.isEmpty()) return err("Falta el nombre");
                    PackageManager pm = getPackageManager();
                    List<ResolveInfo> l = pm.queryIntentActivities(new Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER), 0);
                    ResolveInfo best = null; int score = 0;
                    for (ResolveInfo r : l) {
                        String lb = norm(r.loadLabel(pm).toString());
                        int s = lb.equals(q) ? 3 : lb.startsWith(q) || q.startsWith(lb) ? 2 : lb.contains(q) ? 1 : 0;
                        if (s > score) { score = s; best = r; }
                    }
                    if (best == null) return err("No encuentro esa app en el móvil");
                    Intent i = pm.getLaunchIntentForPackage(best.activityInfo.packageName);
                    if (i == null) return err("No se puede abrir esa app");
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i); sleep(1500);
                    return new JSONObject().put("ok", true).put("abierta", best.loadLabel(pm).toString());
                }
                case "pulsar": {
                    int id = a.optInt("id", 0);
                    if (id < 1 || id > snap.size()) return err("Ese elemento ya no está. Vuelve a mirar la pantalla.");
                    AccessibilityNodeInfo n = snap.get(id - 1);
                    String t = txt(n);
                    if (RISKY.matcher(t).find() && !a.optBoolean("confirmado", false)) return err("Esto (\"" + t + "\") necesita que la persona lo confirme antes en el chat. Pregúntale.");
                    boolean done = false;
                    AccessibilityNodeInfo c = n;
                    for (int k = 0; k < 4 && c != null && !done; k++) { if (c.isClickable()) done = c.performAction(AccessibilityNodeInfo.ACTION_CLICK); c = c.getParent(); }
                    if (!done) { Rect r = new Rect(); n.getBoundsInScreen(r); done = tap(r); }
                    sleep(900);
                    return done ? new JSONObject().put("ok", true).put("pulsado", t) : err("No he podido pulsarlo");
                }
                case "escribir": {
                    int id = a.optInt("id", 0);
                    if (id < 1 || id > snap.size()) return err("Ese campo ya no está. Vuelve a mirar la pantalla.");
                    AccessibilityNodeInfo n = snap.get(id - 1);
                    if (!n.isEditable()) { n.performAction(AccessibilityNodeInfo.ACTION_CLICK); sleep(600); AccessibilityNodeInfo f = appRoot() != null ? appRoot().findFocus(AccessibilityNodeInfo.FOCUS_INPUT) : null; if (f != null && f.isEditable()) n = f; }
                    n.performAction(AccessibilityNodeInfo.ACTION_FOCUS);
                    Bundle b = new Bundle(); b.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, a.optString("texto"));
                    boolean ok = n.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, b);
                    if (a.optBoolean("enviar", false) && Build.VERSION.SDK_INT >= 30) { sleep(300); n.performAction(AccessibilityNodeInfo.AccessibilityAction.ACTION_IME_ENTER.getId()); }
                    sleep(800);
                    return ok ? ok() : err("No he podido escribir ahí");
                }
                case "desplazar": {
                    boolean down = !"arriba".equals(a.optString("direccion"));
                    AccessibilityNodeInfo big = null; int area = 0; Rect r = new Rect();
                    for (AccessibilityNodeInfo n : snap) { if (!n.isScrollable()) continue; n.getBoundsInScreen(r); int ar = r.width() * r.height(); if (ar > area) { area = ar; big = n; } }
                    boolean done = big != null && big.performAction(down ? AccessibilityNodeInfo.ACTION_SCROLL_FORWARD : AccessibilityNodeInfo.ACTION_SCROLL_BACKWARD);
                    if (!done) done = swipe(down);
                    sleep(800);
                    return done ? ok() : err("Aquí no hay nada que bajar");
                }
            }
            return err("Herramienta desconocida");
        } catch (Exception e) { return err(String.valueOf(e.getMessage())); }
    }
}
