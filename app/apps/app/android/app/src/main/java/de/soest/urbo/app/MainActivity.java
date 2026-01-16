package de.soest.urbo.app;

import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.content.ContextCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
  @Override
  protected void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    setTranslucentBars(getWindow());
    setBarColors(getWindow());
  }

  @Override
  public void onStart() {
    super.onStart();
    setTranslucentBars(getWindow());
    setBarColors(getWindow());
  }


  @Override
  public void onResume() {
    super.onResume();
    setTranslucentBars(getWindow());
    setBarColors(getWindow());
  }


  private void setTranslucentBars(Window window) {
    if (Build.VERSION.SDK_INT > Build.VERSION_CODES.Q) {
      window.setDecorFitsSystemWindows(false);
    } else {
      window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
    }
  }


  public void setBarColors(Window window) {
    View decorView = window.getDecorView();
    WindowInsetsControllerCompat insetsController =
      new WindowInsetsControllerCompat(window, decorView);
    insetsController.setAppearanceLightStatusBars(getApplicationContext().getResources().getBoolean(R.bool.lightStatusBar));
    insetsController.setAppearanceLightNavigationBars(getApplicationContext().getResources().getBoolean(R.bool.lightNavigationBar));
    window.setStatusBarColor(ContextCompat.getColor(this, R.color.colorPrimary));
    window.setNavigationBarColor(ContextCompat.getColor(this, R.color.colorPrimaryDark));
  }
}
