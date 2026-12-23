"""Install private Android local-image selection without enabling WebView file/content access."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a='if("/sales-print".equals(u.getPath())){if(r.hasGesture())salesPrint(u);return true;}'
assert s.count(a)==1
s=s.replace(a,a+'if("/catalog-photo".equals(u.getPath())){if(r.hasGesture())pickCatalogPhoto();return true;}if("/catalog-photo-pack".equals(u.getPath())){if(r.hasGesture())pickCatalogPhotoPack();return true;}')
a=' @Override public void onBackPressed()'
assert s.count(a)==1
new='''
 private static final int CATALOG_PHOTO_REQUEST=8145;
 private static final int CATALOG_PHOTO_PACK_REQUEST=8146;
 private void pickCatalogPhotoPack(){
   if(catalogPhotoPending||!HOST.concat("/index.html").equals(web.getUrl()))return;
   try{
     Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);
     i.addCategory(Intent.CATEGORY_OPENABLE);
     i.setType("*/*");
     i.putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"application/json","text/plain","application/octet-stream"});
     i.putExtra(Intent.EXTRA_LOCAL_ONLY,true);
     i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
     catalogPhotoPending=true;
     startActivityForResult(i,CATALOG_PHOTO_PACK_REQUEST);
   }catch(Exception e){catalogPhotoPending=false;Toast.makeText(this,"Local photo pack picker unavailable",Toast.LENGTH_SHORT).show();}
 }
 private void loadCatalogPhotoPack(Intent data){
   if(data==null||data.getData()==null)return;
   Uri uri=data.getData();
   new Thread(()->{
     String result=null;
     try{
       if(!"content".equals(uri.getScheme()))throw new IOException("Local content URI required");
       ByteArrayOutputStream bytes=new ByteArrayOutputStream();
       try(InputStream in=getContentResolver().openInputStream(uri)){byte[] buffer=new byte[8192];int read;while((read=in.read(buffer))!=-1){if(bytes.size()+read>2500000)throw new IOException("Photo pack too big");bytes.write(buffer,0,read);}}
       result=new String(bytes.toByteArray(),java.nio.charset.StandardCharsets.UTF_8);
     }catch(Exception e){}
     final String text=result;
     runOnUiThread(()->{
       if(!HOST.concat("/index.html").equals(web.getUrl()))return;
       if(text==null){Toast.makeText(this,"Unable to read local photo pack",Toast.LENGTH_LONG).show();return;}
       int total=(text.length()+31999)/32000;
       if(total==0||total>100)return;
       for(int index=0;index<total;index++){int end=Math.min(text.length(),(index+1)*32000);String chunk=text.substring(index*32000,end);web.evaluateJavascript("window.smartRoofMaterialNativePackChunk("+index+","+total+","+JSONObject.quote(chunk)+")",null);}
     });
   }).start();
 }

 private boolean catalogPhotoPending=false;
 private void pickCatalogPhoto(){
   if(catalogPhotoPending||!HOST.concat("/index.html").equals(web.getUrl()))return;
   try{
     Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);
     i.addCategory(Intent.CATEGORY_OPENABLE);
     i.setType("image/*");
     i.putExtra(Intent.EXTRA_LOCAL_ONLY,true);
     i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
     catalogPhotoPending=true;
     startActivityForResult(i,CATALOG_PHOTO_REQUEST);
   }catch(Exception e){catalogPhotoPending=false;Toast.makeText(this,"Local image picker unavailable",Toast.LENGTH_SHORT).show();}
 }
 @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
   super.onActivityResult(requestCode,resultCode,data);
   if(requestCode==CATALOG_PHOTO_PACK_REQUEST){catalogPhotoPending=false;if(resultCode==RESULT_OK)loadCatalogPhotoPack(data);return;}
   if(requestCode!=CATALOG_PHOTO_REQUEST)return;
   catalogPhotoPending=false;
   if(resultCode!=RESULT_OK||data==null||data.getData()==null){
     web.evaluateJavascript("window.smartRoofCatalogNativePhoto(null)",null);return;
   }
   Uri uri=data.getData();
   new Thread(()->{
     String payload=null;
     android.graphics.Bitmap bitmap=null,scaled=null;
     try{
       if(!"content".equals(uri.getScheme()))throw new IOException("Local content URI required");
       String mime=getContentResolver().getType(uri);
       if(mime==null||!Arrays.asList("image/jpeg","image/png","image/webp").contains(mime))throw new IOException("JPEG PNG or WebP only");
       android.graphics.BitmapFactory.Options info=new android.graphics.BitmapFactory.Options();info.inJustDecodeBounds=true;
       try(InputStream in=getContentResolver().openInputStream(uri)){android.graphics.BitmapFactory.decodeStream(in,null,info);}
       if(info.outWidth<=0||info.outHeight<=0||info.outWidth>30000||info.outHeight>30000)throw new IOException("Invalid image");
       android.graphics.BitmapFactory.Options o=new android.graphics.BitmapFactory.Options();o.inSampleSize=1;
       while(Math.max(info.outWidth,info.outHeight)/o.inSampleSize>1920)o.inSampleSize*=2;
       try(InputStream in=getContentResolver().openInputStream(uri)){bitmap=android.graphics.BitmapFactory.decodeStream(in,null,o);}
       if(bitmap==null)throw new IOException("Decode failed");
       float scale=Math.min(1f,960f/Math.max(bitmap.getWidth(),bitmap.getHeight()));
       scaled=android.graphics.Bitmap.createScaledBitmap(bitmap,Math.max(1,Math.round(bitmap.getWidth()*scale)),Math.max(1,Math.round(bitmap.getHeight()*scale)),true);
       ByteArrayOutputStream bytes=new ByteArrayOutputStream();scaled.compress(android.graphics.Bitmap.CompressFormat.JPEG,84,bytes);
       if(bytes.size()>1200000)throw new IOException("Image too big");
       payload="data:image/jpeg;base64,"+android.util.Base64.encodeToString(bytes.toByteArray(),android.util.Base64.NO_WRAP);
     }catch(Exception|OutOfMemoryError e){/* No original path, EXIF or external upload. */}
     finally{if(scaled!=null&&scaled!=bitmap)scaled.recycle();if(bitmap!=null)bitmap.recycle();}
     final String selected=payload;
     runOnUiThread(()->{
       if(!HOST.concat("/index.html").equals(web.getUrl()))return;
       web.evaluateJavascript("window.smartRoofCatalogNativePhoto("+(selected==null?"null":JSONObject.quote(selected))+")",null);
       if(selected==null)Toast.makeText(this,"Unable to read local JPEG/PNG/WebP",Toast.LENGTH_LONG).show();
     });
   }).start();
 }
'''
s=s.replace(a,new+a)
p.write_text(s)
