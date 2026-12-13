const fs = require('fs');
const base = 'android/app/src/main/';
// Izin kamera (senter), getar
let m = fs.readFileSync(base + 'AndroidManifest.xml', 'utf8');
m = m.replace('</manifest>',
  '    <uses-permission android:name="android.permission.CAMERA" />\n' +
  '    <uses-permission android:name="android.permission.FLASHLIGHT" />\n' +
  '    <uses-permission android:name="android.permission.VIBRATE" />\n' +
  '    <uses-feature android:name="android.hardware.camera" android:required="false" />\n</manifest>');
fs.writeFileSync(base + 'AndroidManifest.xml', m);
// MainActivity: sematkan layar, tahan tombol Kembali, layar penuh
const dir = base + 'java/com/budi/senterkilat/';
fs.writeFileSync(dir + 'MainActivity.java', `package com.budi.senterkilat;

import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.content.Context;
import android.hardware.camera2.CameraCharacteristics;
import android.hardware.camera2.CameraManager;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  private boolean unlocked = false;

  @Override
  public void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
      | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
      | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
    getBridge().getWebView().addJavascriptInterface(new Object() {
      @JavascriptInterface
      public void torch(boolean on) {
        try {
          CameraManager cm = (CameraManager) getSystemService(Context.CAMERA_SERVICE);
          for (String id : cm.getCameraIdList()) {
            CameraCharacteristics ch = cm.getCameraCharacteristics(id);
            Boolean f = ch.get(CameraCharacteristics.FLASH_INFO_AVAILABLE);
            Integer lens = ch.get(CameraCharacteristics.LENS_FACING);
            if (f != null && f && lens != null && lens == CameraCharacteristics.LENS_FACING_BACK) {
              cm.setTorchMode(id, on);
              break;
            }
          }
        } catch (Exception e) {}
      }
      @JavascriptInterface
      public void unlock() {
        runOnUiThread(new Runnable() {
          public void run() {
            unlocked = true;
            try { stopLockTask(); } catch (Exception e) {}
            finishAndRemoveTask();
          }
        });
      }
    }, "Android");
  }

  @Override
  public void onResume() {
    super.onResume();
    if (unlocked) return;
    try { startLockTask(); } catch (Exception e) {}
    getWindow().getDecorView().setSystemUiVisibility(
      View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
      | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
  }

  @Override
  public void onBackPressed() {
    if (unlocked) super.onBackPressed();
  }
}
`);
