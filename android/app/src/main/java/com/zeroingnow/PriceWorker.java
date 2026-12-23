package com.zeroingnow;

import android.Manifest;
import android.app.Notification;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.util.Locale;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** Once a day, on the phone itself: reads the public price record and compares it with what was saved.
 *  Nothing about the person or their saved things leaves the phone. */
public class PriceWorker extends Worker {
  static final String PREFS = "zeroing", SAVED = "saved", ON = "drops_on", TOLD = "told";
  static final String RECORD = "https://raw.githubusercontent.com/zeroingindia-png/zeroing-boot/data/prices.json";
  public PriceWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

  static void plan(Context c, boolean on) {
    c.getSharedPreferences(PREFS, 0).edit().putBoolean(ON, on).apply();
    WorkManager w = WorkManager.getInstance(c);
    if (!on) { w.cancelUniqueWork("drops"); return; }
    w.enqueueUniquePeriodicWork("drops", ExistingPeriodicWorkPolicy.KEEP, new PeriodicWorkRequest.Builder(PriceWorker.class, 24, TimeUnit.HOURS).setInitialDelay(6, TimeUnit.HOURS).setConstraints(new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).setRequiresBatteryNotLow(true).build()).build());
  }

  @NonNull @Override public Result doWork() {
    try {
      Context c = getApplicationContext(); SharedPreferences s = c.getSharedPreferences(PREFS, 0);
      JSONArray saved = new JSONArray(s.getString(SAVED, "[]")); if (saved.length() == 0 || !s.getBoolean(ON, false)) return Result.success();
      JSONObject items = new JSONObject(new String(Pages.get(RECORD), StandardCharsets.UTF_8)).getJSONObject("items"), told = new JSONObject(s.getString(TOLD, "{}"));
      int n = 0; String name = ""; double now = 0, was = 0;
      for (int i = 0; i < saved.length(); i++) {
        JSONObject x = saved.getJSONObject(i); String k = x.optString("k"); double then = x.optDouble("price", 0);
        JSONObject r = items.optJSONObject(k); if (r == null || r.has("gone") || !(then > 0)) continue;
        JSONArray p = r.optJSONArray("p"); if (p == null || p.length() == 0) continue;
        double cur = p.getJSONArray(p.length() - 1).optDouble(1, 0);
        if (cur <= 0 || cur > then * .97 || told.optDouble(k, 0) == cur) continue; // said once for each new price, and not for a rupee or two
        told.put(k, cur); if (n++ == 0) { name = x.optString("name"); now = cur; was = then; }
      }
      s.edit().putString(TOLD, told.toString()).apply();
      if (n > 0) tell(c, n, name, now, was);
      return Result.success();
    } catch (Exception e) { return getRunAttemptCount() < 2 ? Result.retry() : Result.success(); }
  }

  private static void tell(Context c, int n, String name, double now, double was) {
    if (Build.VERSION.SDK_INT >= 33 && c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
    NumberFormat f = NumberFormat.getIntegerInstance(new Locale("en", "IN"));
    String title = n == 1 ? c.getString(R.string.drop_one, name, f.format(now)) : c.getString(R.string.drop_many, n), line = n == 1 ? c.getString(R.string.drop_from, f.format(was)) : name;
    Intent open = new Intent(Intent.ACTION_VIEW, Uri.parse("https://zeroingnow.com" + BuildConfig.SAVED), c, MainActivity.class);
    Notification note = new NotificationCompat.Builder(c, App.DROPS).setSmallIcon(R.drawable.ic_note).setColor(0xFF2B4170).setContentTitle(title).setContentText(line).setAutoCancel(true)
      .setContentIntent(PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build();
    NotificationManagerCompat.from(c).notify(1, note);
  }
}
