package cn.study.circuits;

import android.app.Activity;
import android.graphics.Color;
import android.os.Build;
import android.view.*;
import android.widget.*;

@SuppressWarnings("deprecation")
class Shell extends Activity {
    static final int BG=0xfff6f7fc, INK=0xff1d213a, ACCENT=0xff604de0;
    int dp(int n) { return Math.round(n*getResources().getDisplayMetrics().density); }
    void display(View root) {
        root.setBackgroundColor(BG);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets i = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.ime() | WindowInsets.Type.displayCutout());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 29) getWindow().setNavigationBarContrastEnforced(false);
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
            | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        setContentView(root);
        root.requestApplyInsets();
    }
    TextView label(String text,int sp,int color,boolean bold) {
        TextView v=new TextView(this);
        v.setText(text);
        v.setTextColor(color);
        v.setTextSize(sp);
        v.setGravity(Gravity.CENTER);
        if (bold) v.setTypeface(android.graphics.Typeface.DEFAULT_BOLD);
        return v;
    }
    void toast(String s) {
        if (!isFinishing() && !isDestroyed()) Toast.makeText(this,s,Toast.LENGTH_LONG).show();
    }
    static boolean paper(String s) {
        return s!=null && s.matches("assets/papers/[aq]([0-9]|1[0-9]|20)[.]pdf");
    }
}
