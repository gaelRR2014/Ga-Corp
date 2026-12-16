package com.gacorp.app;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Botón "Ahora no" del aviso de llamada: deja de sonar y cuelga la llamada para los dos. */
public class CallActionReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        int id = i.getIntExtra("ga_cancel", 0);
        if (nm != null && id != 0) nm.cancel(id);
        String tag = i.getStringExtra(Ga.EXTRA_TAG);
        CallActivity.finishIfShowing(tag);
        final PendingResult pr = goAsync();
        Ga.rejectCall(c.getApplicationContext(), tag, pr::finish);
    }
}
