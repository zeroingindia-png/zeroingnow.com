package com.zeroingnow;

import android.app.Application;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;

public class App extends Application {
  static final String DROPS = "drops";
  @Override public void onCreate() {
    super.onCreate();
    if (Build.VERSION.SDK_INT >= 26) {
      NotificationChannel c = new NotificationChannel(DROPS, getString(R.string.drops), NotificationManager.IMPORTANCE_DEFAULT);
      c.setDescription(getString(R.string.drops_about));
      getSystemService(NotificationManager.class).createNotificationChannel(c);
    }
  }
}
