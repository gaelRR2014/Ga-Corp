package com.gacorp.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Botón "Ahora no" de la llamada: deja de sonar. */
public class CallActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        int id = i.getIntExtra("ga_cancel", 0);
        if (nm != null && id != 0) nm.cancel(id);
        CallActivity.finishIfShowing(i.getStringExtra(Ga.EXTRA_TAG));
    }
}
