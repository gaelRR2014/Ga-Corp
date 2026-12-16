package com.gacorp.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.ImageButton;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.lang.ref.WeakReference;

/** Pantalla de llamada entrante: sale aunque el móvil esté bloqueado. */
public class CallActivity extends Activity {
    private static WeakReference<CallActivity> current = new WeakReference<>(null);
    private String tag;

    public static void finishIfShowing(String tag) {
        CallActivity a = current.get();
        if (a != null && (tag == null || tag.equals(a.tag))) a.runOnUiThread(a::finish);
    }

    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        current = new WeakReference<>(this);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        Intent i = getIntent();
        tag = i.getStringExtra(Ga.EXTRA_TAG);
        String title = i.getStringExtra(Ga.EXTRA_TITLE), body = i.getStringExtra(Ga.EXTRA_BODY);
        float dp = getResources().getDisplayMetrics().density;

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER_HORIZONTAL);
        root.setPadding((int) (24 * dp), (int) (90 * dp), (int) (24 * dp), (int) (60 * dp));
        GradientDrawable bg = new GradientDrawable(GradientDrawable.Orientation.TL_BR, new int[]{0xFF1B2A6B, 0xFF0B0E22, 0xFF4A1F73});
        root.setBackground(bg);

        ImageView ic = new ImageView(this);
        ic.setImageResource(R.mipmap.ic_launcher_round);
        root.addView(ic, new LinearLayout.LayoutParams((int) (96 * dp), (int) (96 * dp)));

        TextView t1 = new TextView(this);
        t1.setText(title == null ? "Llamada entrante" : title);
        t1.setTextColor(0xCCFFFFFF);
        t1.setTextSize(17);
        t1.setGravity(Gravity.CENTER);
        t1.setPadding(0, (int) (26 * dp), 0, (int) (6 * dp));
        root.addView(t1);

        TextView t2 = new TextView(this);
        t2.setText(body == null || body.isEmpty() ? "Desconocido" : body);
        t2.setTextColor(Color.WHITE);
        t2.setTextSize(32);
        t2.setTypeface(Typeface.DEFAULT_BOLD);
        t2.setGravity(Gravity.CENTER);
        root.addView(t2);

        View space = new View(this);
        root.addView(space, new LinearLayout.LayoutParams(1, 0, 1f));

        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        row.setGravity(Gravity.CENTER);
        row.addView(round(R.drawable.call_decline, "Colgar", dp, v -> stop()), lp(dp));
        View gap = new View(this);
        row.addView(gap, new LinearLayout.LayoutParams((int) (70 * dp), 1));
        row.addView(round(R.drawable.call_answer, "Contestar", dp, v -> answer()), lp(dp));
        root.addView(row);

        setContentView(root);
    }

    private LinearLayout.LayoutParams lp(float dp) {
        return new LinearLayout.LayoutParams((int) (84 * dp), (int) (84 * dp));
    }

    /** botón redondo con el dibujo de colgar o contestar; se hace un poco más pequeño al pulsarlo */
    private ImageButton round(int img, String desc, float dp, View.OnClickListener l) {
        ImageButton b = new ImageButton(this);
        b.setImageResource(img);
        b.setScaleType(ImageView.ScaleType.FIT_CENTER);
        b.setBackgroundColor(Color.TRANSPARENT);
        b.setPadding(0, 0, 0, 0);
        b.setContentDescription(desc);
        b.setOnClickListener(l);
        b.setOnTouchListener((v, e) -> {
            if (e.getAction() == android.view.MotionEvent.ACTION_DOWN) v.animate().scaleX(.9f).scaleY(.9f).setDuration(90).start();
            else if (e.getAction() == android.view.MotionEvent.ACTION_UP || e.getAction() == android.view.MotionEvent.ACTION_CANCEL) v.animate().scaleX(1f).scaleY(1f).setDuration(120).start();
            return false;
        });
        return b;
    }

    private void cancelNotif() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (nm != null) nm.cancel(Ga.idFor(tag));
    }

    private void stop() {
        cancelNotif();
        finish();
    }

    private void answer() {
        cancelNotif();
        Intent o = new Intent(this, MainActivity.class)
                .setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra(Ga.EXTRA_APP, "llamadas").putExtra(Ga.EXTRA_TAG, tag);
        if (Build.VERSION.SDK_INT >= 26) {
            KeyguardManager km = getSystemService(KeyguardManager.class);
            if (km != null && km.isKeyguardLocked()) {
                km.requestDismissKeyguard(this, new KeyguardManager.KeyguardDismissCallback() {
                    @Override public void onDismissSucceeded() { startActivity(o); finish(); }
                });
                return;
            }
        }
        startActivity(o);
        finish();
    }

    @Override
    protected void onDestroy() {
        if (current.get() == this) current = new WeakReference<>(null);
        super.onDestroy();
    }
}
