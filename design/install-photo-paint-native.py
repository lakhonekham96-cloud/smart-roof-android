"""Local paint JPEG/PNG picker and user-selected PNG export, separate from sales docs."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
a='if("/catalog-photo-pack".equals(u.getPath())){if(r.hasGesture())pickCatalogPhotoPack();return true;}'
patch(a,a+'if("/paint-photo".equals(u.getPath())){if(r.hasGesture())pickPaintPhoto();return true;}if("/paint-export".equals(u.getPath())){if(r.hasGesture())pickPaintExport();return true;}if("/paint-online-gemini".equals(u.getPath())||"/paint-online-chatgpt".equals(u.getPath())){if(r.hasGesture())openPaintProvider("/paint-online-chatgpt".equals(u.getPath())?"chatgpt":"gemini");return true;}')
patch(' private void pickCatalogPhoto(){',' private static final int PAINT_PHOTO_REQUEST=8147, PAINT_EXPORT_REQUEST=8148;\n private void pickCatalogPhoto(){pickLocalPhoto(CATALOG_PHOTO_REQUEST);}\n private void pickPaintPhoto(){pickLocalPhoto(PAINT_PHOTO_REQUEST);}\n private void pickLocalPhoto(int request){')
patch('startActivityForResult(i,CATALOG_PHOTO_REQUEST);','startActivityForResult(i,request);')
patch('   if(requestCode!=CATALOG_PHOTO_REQUEST)return;','''   if(requestCode==PAINT_EXPORT_REQUEST){catalogPhotoPending=false;if(resultCode==RESULT_OK&&data!=null&&data.getData()!=null)readPaintExport(data.getData());else paintExportDone("PNG save cancelled");return;}
   if(requestCode!=CATALOG_PHOTO_REQUEST&&requestCode!=PAINT_PHOTO_REQUEST)return;
   final boolean isPaint=requestCode==PAINT_PHOTO_REQUEST;''')
a='web.evaluateJavascript("window.smartRoofCatalogNativePhoto(null)",null);return;'
patch(a,'web.evaluateJavascript(isPaint?"window.smartRoofPaintNativeStatus(\\"Photo selection cancelled\\")":"window.smartRoofCatalogNativePhoto(null)",null);return;')
# Use Android ImageDecoder for orientation-correct photo imports when available.
a='       android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();o.inSampleSize=1;'
b='''       if(isPaint&&android.os.Build.VERSION.SDK_INT>=28){
         bitmap=android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(getContentResolver(),uri),(decoder,imageInfo,src)->{
           android.util.Size z=imageInfo.getSize();float ds=Math.min(1f,1440f/Math.max(z.getWidth(),z.getHeight()));
           decoder.setAllocator(android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE);
           decoder.setTargetSize(Math.max(1,Math.round(z.getWidth()*ds)),Math.max(1,Math.round(z.getHeight()*ds)));
         });
       }else{
       android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();o.inSampleSize=1;'''
patch(a,b)
patch('       if(bitmap==null)throw new IOException("Decode failed");','       }\n       if(bitmap==null)throw new IOException("Decode failed");')
patch('float scale=Math.min(1f,960f/Math.max(bitmap.getWidth(),bitmap.getHeight()));','float scale=Math.min(1f,(isPaint?1440f:960f)/Math.max(bitmap.getWidth(),bitmap.getHeight()));')
patch('ByteArrayOutputStream bytes=new ByteArrayOutputStream();scaled.compress(android.graphics.Bitmap.CompressFormat.JPEG,84,bytes);\n       if(bytes.size()>1200000)throw new IOException("Image too big");\n       payload="data:image/jpeg;base64,"+android.util.Base64.encodeToString(bytes.toByteArray(),android.util.Base64.NO_WRAP);','ByteArrayOutputStream bytes=new ByteArrayOutputStream();scaled.compress(isPaint?android.graphics.Bitmap.CompressFormat.PNG:android.graphics.Bitmap.CompressFormat.JPEG,84,bytes);\n       if(bytes.size()>(isPaint?10000000:1200000))throw new IOException("Image too big");\n       payload=(isPaint?"data:image/png;base64,":"data:image/jpeg;base64,")+android.util.Base64.encodeToString(bytes.toByteArray(),android.util.Base64.NO_WRAP);')
a='       web.evaluateJavascript("window.smartRoofCatalogNativePhoto("+(selected==null?"null":JSONObject.quote(selected))+")",null);'
b='''       if(isPaint){
         if(selected==null){web.evaluateJavascript("window.smartRoofPaintNativeStatus(\\"Unable to open local photo\\")",null);return;}
         int total=(selected.length()+31999)/32000;
         for(int n=0;n<total;n++){int end=Math.min(selected.length(),(n+1)*32000);String chunk=selected.substring(n*32000,end);web.evaluateJavascript("window.smartRoofPaintNativePhotoChunk("+n+","+total+","+JSONObject.quote(chunk)+")",null);}
       }else web.evaluateJavascript("window.smartRoofCatalogNativePhoto("+(selected==null?"null":JSONObject.quote(selected))+")",null);'''
patch(a,b)
a=' @Override public void onBackPressed()'
b=''' private static final String PAINT_SHARE_AUTHORITY="la.smartroof.app.paintshare";
 private boolean paintShareBusy=false;
 private String paintAIName(String provider){return "chatgpt".equals(provider)?"ChatGPT":"Gemini";}
 private String paintAIUrl(String provider){return "chatgpt".equals(provider)?"https://chatgpt.com/":"https://gemini.google.com/app";}
 private String paintAIPackage(String provider){return "chatgpt".equals(provider)?"com.openai.chatgpt":"com.google.android.apps.bard";}
 private void paintAIStatus(String provider,String state){
   paintShareBusy=false;
   if(HOST.concat("/index.html").equals(web.getUrl()))web.evaluateJavascript("window.smartRoofPaintProviderStatus("+JSONObject.quote(provider)+","+JSONObject.quote(state)+")",null);
 }
 private void openPaintProvider(String provider){
   if(paintShareBusy||!HOST.concat("/index.html").equals(web.getUrl())||(!"gemini".equals(provider)&&!"chatgpt".equals(provider)))return;
   paintShareBusy=true;
   web.evaluateJavascript("document.getElementById('ppOnlinePrompt').value",value->{
     try{
       String prompt=new JSONArray("["+value+"]").getString(0);
       if(prompt.length()<20||prompt.length()>12000)throw new IOException("Invalid prompt");
       android.content.ClipboardManager clip=(android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
       if(clip==null)throw new IOException("Clipboard unavailable");
       clip.setPrimaryClip(android.content.ClipData.newPlainText("SMART ROOF paint",prompt));
       new android.app.AlertDialog.Builder(this).setTitle(paintAIName(provider))
        .setMessage("ແນບຮູບເຮືອນແລະ prompt ໄປ "+paintAIName(provider)+" ບໍ? ເລືອກເມື່ອມີສິດໃຊ້ຮູບ. ແອັບຈະໃຫ້ທ່ານກວດແລະສົ່ງເອງ.")
        .setPositiveButton("ແນບຮູບ", (d,w)->preparePaintShare(provider,prompt))
        .setNeutralButton("ເປີດຢ່າງດຽວ",(d,w)->launchPaintWeb(provider))
        .setNegativeButton("ຍົກເລີກ",(d,w)->paintAIStatus(provider,"cancelled"))
        .setOnCancelListener(d->paintAIStatus(provider,"cancelled")).show();
     }catch(Exception e){paintAIStatus(provider,"failed");}
   });
 }
 private void launchPaintWeb(String provider){
   try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(paintAIUrl(provider))));paintAIStatus(provider,"opened");}
   catch(Exception e){paintAIStatus(provider,"failed");}
 }
 private void preparePaintShare(String provider,String prompt){
   if(!HOST.concat("/index.html").equals(web.getUrl())){paintAIStatus(provider,"failed");return;}
   web.evaluateJavascript("window.smartRoofPaintSharePrepare()",value->{
     try{int size=Integer.parseInt(value);if(size<24||size>16000000)throw new IOException();readPaintShare(provider,prompt,size,0,new StringBuilder(size));}
     catch(Exception e){launchPaintWeb(provider);}
   });
 }
 private void readPaintShare(String provider,String prompt,int size,int start,StringBuilder data){
   if(!HOST.concat("/index.html").equals(web.getUrl())){paintAIStatus(provider,"failed");return;}
   if(start<size){
     int end=Math.min(start+32000,size);
     web.evaluateJavascript("window.smartRoofPaintShareChunk("+start+","+end+")",value->{
       try{String chunk=new JSONArray("["+value+"]").getString(0);if(chunk.length()!=end-start)throw new IOException();data.append(chunk);readPaintShare(provider,prompt,size,end,data);}
       catch(Exception e){launchPaintWeb(provider);}
     });return;
   }
   final String encoded=data.toString();
   new Thread(()->{
     java.io.File file=null;
     try{
       byte[] bytes=android.util.Base64.decode(encoded,android.util.Base64.DEFAULT);
       if(bytes.length<8||bytes[0]!=(byte)137||bytes[1]!=80||bytes[2]!=78||bytes[3]!=71||bytes[4]!=13||bytes[5]!=10||bytes[6]!=26||bytes[7]!=10)throw new IOException("Not PNG");
       java.io.File dir=new java.io.File(getCacheDir(),"paint-share");if(!dir.exists()&&!dir.mkdirs())throw new IOException();
       java.io.File[] old=dir.listFiles();if(old!=null)for(java.io.File f:old)if(f.isFile()&&System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();
       file=new java.io.File(dir,java.util.UUID.randomUUID().toString()+".png");
       try(java.io.FileOutputStream out=new java.io.FileOutputStream(file)){out.write(bytes);}
     }catch(Exception|OutOfMemoryError e){if(file!=null)file.delete();file=null;}
     final java.io.File ready=file;
     runOnUiThread(()->{
       if(ready==null){launchPaintWeb(provider);return;}
       try{
         Uri uri=Uri.parse("content://"+PAINT_SHARE_AUTHORITY+"/paint/"+ready.getName());
         Intent send=new Intent(Intent.ACTION_SEND);send.setType("image/png");send.setPackage(paintAIPackage(provider));
         send.putExtra(Intent.EXTRA_TEXT,prompt);send.putExtra(Intent.EXTRA_STREAM,uri);
         send.setClipData(android.content.ClipData.newUri(getContentResolver(),"House photo",uri));send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
         startActivity(send);paintAIStatus(provider,"attached");
       }catch(Exception e){ready.delete();launchPaintWeb(provider);}
     });
   }).start();
 }
 private void pickPaintExport(){
   if(catalogPhotoPending||!HOST.concat("/index.html").equals(web.getUrl()))return;
   try{
     Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);
     i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("image/png");
     i.putExtra(Intent.EXTRA_TITLE,"SMART-ROOF-PAINT-"+System.currentTimeMillis()+".png");
     catalogPhotoPending=true;startActivityForResult(i,PAINT_EXPORT_REQUEST);
   }catch(Exception e){catalogPhotoPending=false;paintExportDone("PNG save unavailable");}
 }
 private void paintExportDone(String msg){if(HOST.concat("/index.html").equals(web.getUrl()))web.evaluateJavascript("window.smartRoofPaintPngDone("+JSONObject.quote(msg)+")",null);}
 private void readPaintExport(Uri uri){
   if(!"content".equals(uri.getScheme())){paintExportDone("Invalid output location");return;}
   web.evaluateJavascript("window.smartRoofPaintPngSize()",value->{
     try{int size=Integer.parseInt(value);if(size<24||size>16000000)throw new IOException();readPaintChunk(uri,size,0,new StringBuilder(size));}
     catch(Exception e){paintExportDone("Invalid PNG data");}
   });
 }
 private void readPaintChunk(Uri uri,int size,int start,StringBuilder buffer){
   if(!HOST.concat("/index.html").equals(web.getUrl()))return;
   if(start>=size){
     final String encoded=buffer.toString();
     new Thread(()->{
       String msg;
       try{
         byte[] bytes=android.util.Base64.decode(encoded,android.util.Base64.DEFAULT);
         if(bytes.length<8||bytes[0]!=(byte)137||bytes[1]!=80||bytes[2]!=78||bytes[3]!=71||bytes[4]!=13||bytes[5]!=10||bytes[6]!=26||bytes[7]!=10)throw new IOException("Not PNG");
         try(OutputStream out=getContentResolver().openOutputStream(uri)){if(out==null)throw new IOException();out.write(bytes);}
         msg="PNG saved";
       }catch(Exception e){msg="Unable to save PNG";}
       final String result=msg;runOnUiThread(()->paintExportDone(result));
     }).start();return;
   }
   int end=Math.min(size,start+32000);
   web.evaluateJavascript("window.smartRoofPaintPngChunk("+start+","+end+")",value->{
     try{String chunk=new JSONArray("["+value+"]").getString(0);if(chunk.length()!=end-start)throw new IOException();buffer.append(chunk);readPaintChunk(uri,size,end,buffer);}
     catch(Exception e){paintExportDone("PNG export interrupted");}
   });
 }
'''+a
patch(a,b)
p.write_text(s)

# Scoped read-only cache provider; only the explicitly selected AI receives a URI grant.
provider=p.parent/'PaintShareProvider.java'
provider.write_text('''package la.smartroof.app;
import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.util.List;
public final class PaintShareProvider extends ContentProvider {
 @Override public boolean onCreate(){File dir=new File(getContext().getCacheDir(),"paint-share");File[] entries=dir.listFiles();if(entries!=null)for(File f:entries)if(f.isFile()&&System.currentTimeMillis()-f.lastModified()>86400000L)f.delete();return true;}
 private File target(Uri uri) throws FileNotFoundException {
  List<String> parts=uri.getPathSegments();
  if(!"la.smartroof.app.paintshare".equals(uri.getAuthority())||parts.size()!=2||!"paint".equals(parts.get(0))||!parts.get(1).matches("[0-9a-f-]{36}[.]png"))throw new FileNotFoundException();
  File f=new File(new File(getContext().getCacheDir(),"paint-share"),parts.get(1));
  if(!f.isFile()||System.currentTimeMillis()-f.lastModified()>86400000L)throw new FileNotFoundException();return f;
 }
 @Override public String getType(Uri uri){try{target(uri);return "image/png";}catch(FileNotFoundException e){return null;}}
 @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {if(!"r".equals(mode))throw new FileNotFoundException();return ParcelFileDescriptor.open(target(uri),ParcelFileDescriptor.MODE_READ_ONLY);}
 @Override public Cursor query(Uri uri,String[] projection,String selection,String[] selectionArgs,String order){
  File f;try{f=target(uri);}catch(FileNotFoundException e){return null;}
  String[] cols=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;MatrixCursor c=new MatrixCursor(cols);Object[] row=new Object[cols.length];
  for(int i=0;i<cols.length;i++){if(OpenableColumns.DISPLAY_NAME.equals(cols[i]))row[i]="SMART-ROOF-HOUSE.png";else if(OpenableColumns.SIZE.equals(cols[i]))row[i]=f.length();}c.addRow(row);return c;
 }
 @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
 @Override public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
 @Override public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
}
''')
manifest=p.parents[4]/'AndroidManifest.xml'
m=manifest.read_text();assert m.count('</application>')==1
manifest.write_text(m.replace('</application>','<provider android:name=".PaintShareProvider" android:authorities="la.smartroof.app.paintshare" android:exported="false" android:grantUriPermissions="true" />\n</application>'))
