"""Local paint JPEG/PNG picker and user-selected PNG export, separate from sales docs."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
a='if("/catalog-photo-pack".equals(u.getPath())){if(r.hasGesture())pickCatalogPhotoPack();return true;}'
patch(a,a+'if("/paint-photo".equals(u.getPath())){if(r.hasGesture())pickPaintPhoto();return true;}if("/paint-export".equals(u.getPath())){if(r.hasGesture())pickPaintExport();return true;}if("/paint-online".equals(u.getPath())){if(r.hasGesture())openGeminiPaint();return true;}')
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
b=''' private void openGeminiPaint(){
   if(!HOST.concat("/index.html").equals(web.getUrl()))return;
   web.evaluateJavascript("document.getElementById('ppOnlinePrompt').value",value->{
     try{
       String prompt=new JSONArray("["+value+"]").getString(0);
       if(prompt.length()<20||prompt.length()>12000)throw new IOException("Invalid prompt");
       android.content.ClipboardManager clip=(android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
       if(clip==null)throw new IOException("Clipboard unavailable");
       clip.setPrimaryClip(android.content.ClipData.newPlainText("SMART ROOF paint",prompt));
       startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://gemini.google.com/app")));
     }catch(Exception e){paintExportDone("Unable to copy or open Gemini. Use the prompt manually.");}
   });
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
