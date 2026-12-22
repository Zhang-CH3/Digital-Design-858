package cn.study.circuits;

import android.graphics.*;
import android.graphics.pdf.PdfRenderer;
import android.os.*;
import android.view.*;
import android.widget.*;
import android.text.InputType;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import java.io.*;
import java.util.concurrent.*;

public final class PaperActivity extends Shell {
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private PdfRenderer doc;
    private PageView sheet;
    private static final int FRONT=8;
    private int index, total;
    private volatile boolean dead;
    private boolean rendering, landAtBottom;
    private Button prev,next;
    private EditText page;
    private TextView count;

    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        String asset=getIntent().getStringExtra("asset");
        if(!BOOK.equals(asset)){finish();return;}
        index=state==null?getIntent().getIntExtra("page",FRONT):state.getInt("page",FRONT);
        LinearLayout root=new PaperLayout();
        LinearLayout head=bar();
        head.addView(button("返回",v->finish()));
        head.addView(label("课本原书",16,INK,true),new LinearLayout.LayoutParams(0,-2,1));
        head.addView(button("−",v->sheet.scale(.8f)));
        head.addView(button("适宽",v->sheet.reset()));
        head.addView(button("＋",v->sheet.scale(1.25f)));
        root.addView(head,-1,dp(48));
        sheet=new PageView();
        root.addView(sheet,new LinearLayout.LayoutParams(-1,0,1));
        LinearLayout foot=bar();
        prev=button("上一页",v->go(index-1));
        next=button("下一页",v->go(index+1));
        page=new EditText(this);
        page.setSingleLine();page.setTextSize(16);
        page.setGravity(Gravity.CENTER);page.setSelectAllOnFocus(true);
        page.setContentDescription("页码");page.setInputType(InputType.TYPE_CLASS_NUMBER);
        page.setImeOptions(EditorInfo.IME_ACTION_GO|EditorInfo.IME_FLAG_NO_EXTRACT_UI|EditorInfo.IME_FLAG_NO_FULLSCREEN);
        page.setOnEditorActionListener((v,id,e)->{jump();return true;});
        count=label("/ …",14,INK,false);
        foot.addView(prev);foot.addView(page,dp(52),-1);foot.addView(count);
        foot.addView(button("跳转",v->jump()));
        foot.addView(next);
        root.addView(foot,-1,dp(52));
        display(root);
        root.requestFocus();
        prev.setEnabled(false);next.setEnabled(false);
        worker.execute(()->load(asset));
    }
    // Shell applies the keyboard and system insets as padding, sometimes without a resize.
    private final class PaperLayout extends LinearLayout {
        PaperLayout(){
            super(PaperActivity.this);
            setOrientation(VERTICAL);
            setFocusableInTouchMode(true);
        }
        @Override protected void onMeasure(int widthSpec,int heightSpec){
            int height=Math.max(0,MeasureSpec.getSize(heightSpec)-getPaddingTop()-getPaddingBottom());
            boolean compact=height<dp(360);
            View head=getChildAt(0),foot=getChildAt(2);
            head.setVisibility(height<dp(140)?GONE:VISIBLE);
            head.getLayoutParams().height=dp(compact?40:48);
            foot.getLayoutParams().height=Math.min(height,dp(compact?44:52));
            super.onMeasure(widthSpec,heightSpec);
        }
    }
    private LinearLayout bar(){
        LinearLayout b=new LinearLayout(this); b.setGravity(Gravity.CENTER);
        b.setBackgroundColor(Color.WHITE);return b;
    }
    private Button button(String s,View.OnClickListener cb){
        Button v=new Button(this,null,android.R.attr.borderlessButtonStyle);
        v.setText(s);v.setTextColor(ACCENT);v.setTextSize(14);
        v.setMinWidth(dp(41));v.setMinimumWidth(dp(41));v.setPadding(dp(6),0,dp(6),0);
        v.setOnClickListener(cb);
        return v;
    }
    private void showNumber(){
        page.setHint(index<FRONT?"前"+(index+1):"");
        page.setText(index<FRONT?"":String.valueOf(index+1-FRONT));
    }
    private void jump(){
        int n=-1;
        try {n=Integer.parseInt(page.getText().toString())+FRONT-1;}catch(NumberFormatException ignored){}
        getSystemService(InputMethodManager.class).hideSoftInputFromWindow(page.getWindowToken(),0);
        page.clearFocus();
        if(n<FRONT || n>=total) {toast("请填写 1 至 "+(total-FRONT)+" 之间的页码");showNumber();}
        else go(n);
    }
    private void load(String asset) {
        File tmp=null;
        try{
            tmp=File.createTempFile("book",".pdf",getCacheDir());
            try(InputStream in=getAssets().open(asset);FileOutputStream out=new FileOutputStream(tmp)){
                byte[] buf=new byte[65536];int n;
                while(!dead && (n=in.read(buf))>0)out.write(buf,0,n);
            }
            if(dead)return;
            ParcelFileDescriptor fd=ParcelFileDescriptor.open(tmp,ParcelFileDescriptor.MODE_READ_ONLY);
            try { doc=new PdfRenderer(fd); }catch(Exception e){fd.close(); throw e;}
            int last=doc.getPageCount();
            runOnUiThread(()->{if(!dead){total=last;count.setText("/ "+(last-FRONT));go(Math.min(index,last-1));}});
        }catch(Exception ex){
            runOnUiThread(()->{if(!dead){toast("无法打开原书，请检查可用空间");finish();}});
        }finally{if(tmp!=null)tmp.delete();}
    }
    private void go(int n){go(n,false);}
    private void go(int n,boolean fromBottom){
        if(n<0 || n>=total || dead)return;
        index=n;
        landAtBottom=fromBottom;
        showNumber();prev.setEnabled(n>0);next.setEnabled(n+1<total);
        prev.setAlpha(n>0?1:.4f);next.setAlpha(n+1<total?1:.4f);
        sheet.clear();
        if(rendering)return;
        rendering=true;
        worker.execute(()->{
            Bitmap bmp=null;
            try(PdfRenderer.Page p=doc.openPage(n)){
                double scale=Math.sqrt(3200000.0/p.getWidth()/p.getHeight());
                bmp=Bitmap.createBitmap(Math.max(1,(int)(scale*p.getWidth())),Math.max(1,(int)(scale*p.getHeight())),Bitmap.Config.ARGB_8888);
                bmp.eraseColor(Color.WHITE);
                p.render(bmp,null,null,PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY);
            }catch(Exception | OutOfMemoryError error){
                if(bmp!=null)bmp.recycle();bmp=null;
            }
            final Bitmap bitmap=bmp;
            runOnUiThread(()->{
                rendering=false;
                if(dead || n!=index) {
                    if(bitmap!=null)bitmap.recycle();
                    if(!dead)go(index,landAtBottom);
                } else if(bitmap==null)toast("此页暂时无法显示，请翻页或重试");
                else {sheet.pic=bitmap;sheet.reset(landAtBottom);}
            });
        });
    }
    @Override protected void onSaveInstanceState(Bundle state){
        super.onSaveInstanceState(state);state.putInt("page",index);
    }
    @Override protected void onDestroy(){
        dead=true;if(sheet!=null)sheet.clear();
        worker.execute(()->{if(doc!=null)doc.close();});
        worker.shutdown();
        super.onDestroy();
    }
    private final class PageView extends View {
        Bitmap pic; float factor=1,x,y;
        final Paint paint=new Paint(Paint.FILTER_BITMAP_FLAG);
        final ScaleGestureDetector pinch;
        final GestureDetector drag;
        final int slop;
        float startX,startY;
        boolean swipe,atTop,atBottom;
        int axis; // 0 undecided, 1 horizontal, 2 vertical
        PageView(){
            super(PaperActivity.this);
            slop=ViewConfiguration.get(getContext()).getScaledTouchSlop();
            setContentDescription("原书。适宽时左右滑动翻页，也可在页尾上滑或页首下滑。双击或双指缩放。");
            paint.setTextSize(dp(15));paint.setTextAlign(Paint.Align.CENTER);paint.setColor(INK);
            pinch=new ScaleGestureDetector(getContext(),new ScaleGestureDetector.SimpleOnScaleGestureListener(){
                public boolean onScale(ScaleGestureDetector s){zoom(s.getScaleFactor(),s.getFocusX(),s.getFocusY());return true;}
            });
            pinch.setQuickScaleEnabled(false);
            drag=new GestureDetector(getContext(),new GestureDetector.SimpleOnGestureListener(){
                @Override public boolean onDown(MotionEvent e){return true;}
                @Override public boolean onScroll(MotionEvent a,MotionEvent b,float dx,float dy){
                    if(!pinch.isInProgress() && b.getPointerCount()==1 && !(swipe && axis==1)){
                        x-=dx;y-=dy;bound();
                    }
                    return true;
                }
                @Override public boolean onDoubleTap(MotionEvent e){if(factor>1)reset();else zoom(2,e.getX(),e.getY());return true;}
            });
            drag.setIsLongpressEnabled(false);
        }
        void clear(){swipe=false;if(pic!=null){pic.recycle();pic=null;}invalidate();}
        void reset(){reset(false);}
        void reset(boolean fromBottom){
            swipe=false;factor=1;x=0;
            y=fromBottom && pic!=null?getHeight()-ratio()*pic.getHeight():0;
            bound();
        }
        void scale(float k){zoom(k,getWidth()/2f,getHeight()/2f);}
        void zoom(float amount,float cx,float cy){
            swipe=false;
            if(pic==null)return;
            float old=factor; factor=Math.min(5,Math.max(1,factor*amount));
            x=cx-(cx-x)*factor/old; y=cy-(cy-y)*factor/old; bound();
        }
        float ratio(){return factor*getWidth()/pic.getWidth();}
        void bound(){
            if(pic==null)return;
            float diff=getHeight()-ratio()*pic.getHeight();
            x=Math.max(getWidth()*(1-factor),Math.min(x,0));
            y=diff>0?diff/2:Math.max(diff,Math.min(y,0));invalidate();
        }
        @Override public boolean onTouchEvent(MotionEvent e){
            int action=e.getActionMasked();
            if(action==MotionEvent.ACTION_DOWN){
                swipe=pic!=null && factor==1;
                axis=0;startX=e.getX();startY=e.getY();
                if(swipe){
                    // Reaching a margin during a drag must not skip the last lines of the page.
                    atTop=y>=-1;
                    atBottom=y+ratio()*pic.getHeight()<=getHeight()+1;
                }
            }
            if(action==MotionEvent.ACTION_CANCEL || e.getPointerCount()!=1)swipe=false;
            float dx=e.getX()-startX,dy=e.getY()-startY;
            float ax=Math.abs(dx),ay=Math.abs(dy);
            if(swipe && axis==0 && Math.max(ax,ay)>slop){
                if(ax>ay*1.4f)axis=1;
                else if(ay>ax*1.4f)axis=2;
            }
            pinch.onTouchEvent(e);
            drag.onTouchEvent(e);
            if(action==MotionEvent.ACTION_UP && swipe && pic!=null && factor==1){
                swipe=false;
                float across=Math.max(3*slop,Math.max(dp(48),Math.min(dp(96),getWidth()*.14f)));
                float along=Math.max(3*slop,Math.max(dp(32),Math.min(dp(72),getHeight()*.16f)));
                if(axis==1 && ax>=across && ax>ay*1.4f)go(index+(dx<0?1:-1));
                else if(axis==2 && ay>=along && ay>ax*1.4f){
                    if(dy<0 && atBottom && y+ratio()*pic.getHeight()<=getHeight()+1)go(index+1);
                    if(dy>0 && atTop && y>=-1)go(index-1,true);
                }
            }
            return true;
        }
        @Override protected void onSizeChanged(int w,int h,int oldw,int oldh){
            swipe=false;
            if(pic!=null && oldw>0 && w>0){
                boolean bottom=y<0 && y+factor*oldw*pic.getHeight()/pic.getWidth()<=oldh+1;
                x*=w/(float)oldw;
                y=bottom?h-ratio()*pic.getHeight():y*w/oldw;
            }
            bound();
        }
        @Override protected void onDraw(Canvas c){
            if(pic==null){c.drawText(rendering || total==0?"正在打开原书…":"本页暂时无法显示",getWidth()/2f,getHeight()/2f,paint);return;}
            c.save();c.translate(x,y);c.scale(ratio(),ratio());c.drawBitmap(pic,0,0,paint);c.restore();
        }
    }
}
