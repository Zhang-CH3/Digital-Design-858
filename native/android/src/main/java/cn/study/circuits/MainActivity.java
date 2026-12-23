package cn.study.circuits;

import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@SuppressWarnings("deprecation")
public final class MainActivity extends Shell {
    private static final String ORIGIN="https://appassets.androidplatform.net";
    private static final String HOME=ORIGIN+"/mainpage.html";
    private static final int LOAD=101, SAVE=102, SPLASH_MS=1500;
    private static final int MAX=4*1024*1024;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private FrameLayout root;
    private WebView web;
    private ValueCallback<Uri[]> chooser;
    private byte[] exportData;
    private boolean active, dead;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        io.execute(()->{
            File[] files=getCacheDir().listFiles((dir,name)->name.matches("paper[0-9]{1,20}[.]pdf"));
            if(files!=null)for(File f:files)if(f.isFile())f.delete();
        });
        root=new FrameLayout(this);
        display(root);
        if(Build.VERSION.SDK_INT>=31) getSplashScreen().setOnExitAnimationListener(s->s.remove());
        if(b==null) splash();
        String url=b==null?HOME:b.getString("url",HOME);
        if(!url.equals(HOME) && !url.startsWith(HOME+"#")) url=HOME;
        final String first=url;
        root.post(()->start(first));
    }
    private void splash() {
        LinearLayout cover=new LinearLayout(this);
        cover.setOrientation(LinearLayout.VERTICAL);
        cover.setGravity(Gravity.CENTER);
        cover.setBackgroundColor(BG);
        boolean compact=getResources().getConfiguration().screenHeightDp<360;
        int logoWidth=dp(compact?116:152);
        ImageView logo=new ImageView(this);
        logo.setImageResource(R.drawable.logo);
        // The vector includes transparent margins for the adaptive icon.
        logo.setScaleType(ImageView.ScaleType.CENTER_CROP);
        cover.addView(logo,logoWidth,logoWidth*4/5);
        TextView title=label(getString(R.string.app_name),compact?26:30,INK,true);
        title.setIncludeFontPadding(false);
        title.setLetterSpacing(.06f);
        title.setPadding(0,0,0,dp(compact?9:12));
        cover.addView(title);
        root.addView(cover,-1,-1);
        cover.getViewTreeObserver().addOnPreDrawListener(new ViewTreeObserver.OnPreDrawListener(){
            public boolean onPreDraw(){
                cover.getViewTreeObserver().removeOnPreDrawListener(this);
                cover.postDelayed(()->root.removeView(cover),SPLASH_MS);
                return true;
            }
        });
    }
    @SuppressLint({"SetJavaScriptEnabled","AddJavascriptInterface"})
    private void start(String url) {
        if(dead || web!=null) return;
        try {
            web=new WebView(this);
            web.setBackgroundColor(BG);
            WebSettings s=web.getSettings();
            s.setJavaScriptEnabled(true);
            s.setDomStorageEnabled(true);
            s.setAllowFileAccess(false);
            s.setAllowFileAccessFromFileURLs(false);
            s.setAllowUniversalAccessFromFileURLs(false);
            s.setBlockNetworkLoads(true);
            s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
            s.setSupportZoom(false);
            s.setBuiltInZoomControls(false);
            s.setSupportMultipleWindows(false);
            s.setJavaScriptCanOpenWindowsAutomatically(false);
            s.setTextZoom(100);
            web.setWebViewClient(new LocalClient());
            web.setWebChromeClient(new WebChromeClient(){
                @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params){
                    if(chooser!=null) chooser.onReceiveValue(null);
                    chooser=cb;
                    Intent doc=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*").putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                    try { startActivityForResult(doc,LOAD); }
                    catch(RuntimeException e) { chooser=null; cb.onReceiveValue(null); toast("未找到文件选择器"); }
                    return true;
                }
            });
            web.addJavascriptInterface(new Backup(),"CircuitAndroid");
            root.addView(web,0,new FrameLayout.LayoutParams(-1,-1));
            web.loadUrl(url);
        } catch (RuntimeException e) {
            fail("无法启动阅读界面，请启用或更新 Android 系统 WebView。");
        }
    }
    private void fail(String problem) {
        if(dead || isFinishing()) return;
        new AlertDialog.Builder(this).setTitle(R.string.app_name).setMessage(problem)
            .setPositiveButton("重试",(d,w)->recreate()).setNegativeButton("退出",(d,w)->finish()).show();
    }
    private static boolean local(Uri uri) {
        return uri!=null && "https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getAuthority());
    }
    private static String type(String path) {
        if(path.endsWith(".html"))return "text/html";
        if(path.endsWith(".js"))return "application/javascript";
        if(path.endsWith(".css"))return "text/css";
        if(path.endsWith(".woff2"))return "font/woff2";
        if(path.endsWith(".woff"))return "font/woff";
        if(path.endsWith(".ttf"))return "font/ttf";
        if(path.endsWith(".jpg"))return "image/jpeg";
        if(path.endsWith(".webp"))return "image/webp";
        if(path.endsWith(".png"))return "image/png";
        if(path.endsWith(".svg"))return "image/svg+xml";
        if(path.endsWith(".txt"))return "text/plain";
        return "application/octet-stream";
    }
    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain","utf-8",404,"Unavailable",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private BookPages bookPages;
    private synchronized BookPages bookPages() throws IOException {
        if(bookPages==null) bookPages=new BookPages(getAssets().open(BookPages.INDEX));
        return bookPages;
    }
    private InputStream openAsset(String path) throws IOException {
        if(path.startsWith(BookPages.PREFIX))
            return bookPages().open(path, BOOK, name->getAssets().open(name, AssetManager.ACCESS_RANDOM));
        return getAssets().open(path);
    }
    private final class LocalClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri uri=r.getUrl();
            if (!local(uri) || !"GET".equals(r.getMethod()))return missing();
            String p=uri.getPath();
            if (p==null || p.contains("..") || p.indexOf(92)>=0 || p.indexOf(0)>=0 ||
               (!p.equals("/mainpage.html") && !p.startsWith("/assets/"))) return missing();
            try {
                String mime=type(p);
                String enc=mime.startsWith("text/") || mime.equals("application/javascript") ? "UTF-8": null;
                return new WebResourceResponse(mime,enc,openAsset(p.substring(1)));
            } catch(IOException e) { return missing(); }
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u=req.getUrl();
            if(!req.isForMainFrame() || !local(u))return true;
            String p=u.getPath();
            if("/mainpage.html".equals(p)) return false;
            if(("/"+BOOK).equals(p)){
                // 站内阅读器优先处理。直接打开 PDF 时保留原页锚点。
                Intent doc=new Intent(MainActivity.this,PaperActivity.class).putExtra("asset",BOOK);
                String anchor=u.getFragment();
                if(anchor!=null && anchor.matches("page=[1-9][0-9]{0,3}"))
                    doc.putExtra("page",Integer.parseInt(anchor.substring(5))-1);
                startActivity(doc);
            }
            return true;
        }
        @Override public void onPageFinished(WebView view,String url) {
            if(url.startsWith(HOME)) view.evaluateJavascript(
                "!!(document.querySelector('#main h1') && window.mountBuilder)",value->{
                    if("false".equals(value) && web==view && view.getUrl()!=null && view.getUrl().startsWith(HOME))
                        fail("未能载入学习页面。请检查应用安装是否完整，或更新 Android 系统 WebView 后重试。");
                });
        }
        @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail d) {
            if(web==view){
                root.removeView(view); web=null; view.destroy();
                fail("阅读界面已停止。可在关闭其他占用内存的程序后重试。");
            }
            return true;
        }
    }
    private final class Backup {
        @JavascriptInterface public void saveStudy(String text) {
            if(text==null || text.length()>MAX || !text.startsWith("{"))return;
            byte[] bytes=text.getBytes(StandardCharsets.UTF_8);
            runOnUiThread(()->{
                if(dead || web==null || web.getUrl()==null || !web.getUrl().startsWith(HOME) || exportData!=null)return;
                if(bytes.length>MAX){toast("记录超过 4 MB，请精简画布后再导出");return;}
                exportData=bytes;
                Intent doc=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"数字电路复习记录.json")
                    .putExtra(Intent.EXTRA_LOCAL_ONLY,true);
                try { startActivityForResult(doc,SAVE); }
                catch(RuntimeException ex){exportData=null;toast("无法打开保存对话框");}
            });
        }
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        Uri uri=(result==RESULT_OK && data!=null)?data.getData():null;
        final Uri file=uri!=null && "content".equals(uri.getScheme())?uri:null;
        if(code==LOAD && chooser!=null) {
            ValueCallback<Uri[]> cb=chooser; chooser=null;
            cb.onReceiveValue(file!=null?new Uri[]{file}:null);
        }
        if(code==SAVE) {
            final byte[] bytes=exportData; exportData=null;
            if(file==null)return;
            if(bytes==null){toast("保存已中断，请重新导出");return;}
            io.execute(()->{
                try(OutputStream out=getContentResolver().openOutputStream(file,"wt")) {
                    if(out==null)throw new IOException();
                    out.write(bytes);
                } catch (Exception ex) {
                    runOnUiThread(()->toast("未能保存，请检查存储空间后重试")); return;
                }
                runOnUiThread(()->toast("已保存复习记录"));
            });
        }
    }
    @Override public void onBackPressed(){
        final WebView target = web;
        if (target == null) { finish(); return; }
        final long pressed = SystemClock.elapsedRealtime();
        target.evaluateJavascript("typeof window.studyBack === 'function' ? window.studyBack("+pressed+") : 'unavailable'", result -> {
            if (dead || isFinishing() || target != web) return;
            if ("\"exit\"".equals(result)) finishAndRemoveTask();
            else if ("\"unavailable\"".equals(result) && target.getProgress()==100) finish();
        });
    }
    @Override protected void onSaveInstanceState(Bundle out){
        super.onSaveInstanceState(out);
        if(web!=null)out.putString("url",web.getUrl());
    }
    @Override protected void onPause(){
        if(web!=null){web.evaluateJavascript("window.cancelStudyExit && window.cancelStudyExit()",null);web.onPause();web.pauseTimers();}
        super.onPause();
    }
    @Override protected void onResume(){
        super.onResume();
        if(web!=null){web.resumeTimers();web.onResume();}
    }
    @Override protected void onDestroy(){
        dead=true; exportData=null;
        if(chooser!=null){chooser.onReceiveValue(null);chooser=null;}
        if(web!=null) {
            root.removeView(web);
            web.resumeTimers(); web.removeJavascriptInterface("CircuitAndroid");
            web.destroy(); web=null;
        }
        io.shutdown();
        super.onDestroy();
    }
}
