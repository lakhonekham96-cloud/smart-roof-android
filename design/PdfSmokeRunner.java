package la.smartroof.app;
import android.app.Activity;
import android.app.Instrumentation;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.SystemClock;
import android.print.PrintJob;
import android.webkit.WebView;
import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Native print-job smoke, without adding any QA interface to the shipped APK. */
public final class PdfSmokeRunner extends Instrumentation {
  @Override public void onCreate(Bundle args) { super.onCreate(args); start(); }
  private Object field(Object o,String n) throws Exception {
    Field f=o.getClass().getDeclaredField(n); f.setAccessible(true); return f.get(o);
  }
  private String eval(WebView web,String js) throws Exception {
    CountDownLatch done=new CountDownLatch(1); AtomicReference<String> result=new AtomicReference<>();
    runOnMainSync(()->web.evaluateJavascript(js,v->{result.set(v);done.countDown();}));
    if(!done.await(15,TimeUnit.SECONDS))throw new AssertionError("WebView JS timeout");
    return result.get();
  }
  @Override public void onStart() {
    Bundle report=new Bundle();
    try {
      Intent i=new Intent(Intent.ACTION_MAIN).setClassName(getTargetContext().getPackageName(),"la.smartroof.app.MainActivity").addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
      Activity a=startActivitySync(i); WebView web=(WebView)field(a,"web");
      boolean ready=false;
      for(int n=0;n<40;n++){
        if("true".equals(eval(web,"Boolean(document.getElementById('salesMake')&&document.getElementById('ab-calc')&&typeof proSnapshot==='function')"))){ready=true;break;}
        SystemClock.sleep(1000);
      }
      if(!ready)throw new AssertionError("Offline UI not ready");
      String result=eval(web,"(()=>{for(const [k,v] of Object.entries({slopedArea:100,ridgeLength:10,hipLength:8,valleyLength:4,vergeLength:12,eaveLength:24,flashingLength:2}))document.getElementById('ab-'+k).value=v;document.getElementById('ab-calc').click();document.getElementById('ab-apply').click();document.getElementById('salesKind').value='boq';document.getElementById('salesMake').click();if(document.getElementById('salesPreview').hidden)document.getElementById('salesMake').click();return window.salesDocumentHtml.includes('Measured geometry')&&window.salesDocumentHtml.includes('PRELIMINARY');})()");
      if(!"true".equals(result))throw new AssertionError("Native WebView BOQ preview missing");
      Method m=a.getClass().getDeclaredMethod("salesPrint",Uri.class);m.setAccessible(true);
      AtomicReference<Throwable> error=new AtomicReference<>();
      runOnMainSync(()->{try{m.invoke(a,Uri.parse("https://smartroof.local/sales-print?kind=boq&wide=1"));}catch(Throwable e){error.set(e);}});
      if(error.get()!=null)throw new AssertionError(error.get());
      PrintJob job=null;
      for(int n=0;n<30;n++){
        job=(PrintJob)field(a,"salesJob");if(job!=null)break;SystemClock.sleep(1000);
      }
      if(job==null)throw new AssertionError("Android PrintManager did not create a print job");
      if(!"SMART ROOF boq".equals(job.getInfo().getLabel())||job.isFailed()||job.isCancelled())throw new AssertionError("Unexpected print-job state");
      report.putString("stream","\nPASS NATIVE_PRINT_JOB_CREATED: Android emulator WebView to PrintManager. PDF save on physical Android not verified.\n");
      finish(Activity.RESULT_OK,report);
    }catch(Throwable e){
      report.putString("stream","\nFAIL NATIVE_PRINT_JOB: "+e+"\n");
      finish(Activity.RESULT_CANCELED,report);
    }
  }
}
