"""Explicit local document picker; apply after catalog installer (photo AI paused). No camera, network, or new permissions."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def once(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a));s=s.replace(a,b,1)
a='if("/catalog-photo-pack".equals(u.getPath())){if(r.hasGesture())pickCatalogPhotoPack();return true;}'
once(a,a+'if("/glb-export".equals(u.getPath())){if(r.hasGesture())pickGlbExport();return true;}')
a='   if(requestCode==CATALOG_PHOTO_PACK_REQUEST)'
once(a,'''   if(requestCode==GLB_EXPORT_REQUEST){if(resultCode==RESULT_OK&&data!=null&&data.getData()!=null)beginGlbTransfer(data.getData());else glbDone("cancelled");return;}
'''+a)
a=' @Override public void onBackPressed()'
src=''' private static final int GLB_EXPORT_REQUEST=8172, GLB_MAX_BYTES=48*1024*1024;
 private boolean glbBusy=false;
 private java.io.File glbStage=null;
 private java.io.OutputStream glbStream=null;
 private boolean trustedGlbPage(){return HOST.concat("/index.html").equals(web.getUrl());}
 private void glbDone(String status){
   glbBusy=false;catalogPhotoPending=false;
   try{if(glbStream!=null)glbStream.close();}catch(Exception ignored){}glbStream=null;
   if(glbStage!=null)glbStage.delete();glbStage=null;
   if(trustedGlbPage())web.evaluateJavascript("window.smartRoofGlbDone("+JSONObject.quote(status)+")",null);
 }
 private void pickGlbExport(){
   if(glbBusy||catalogPhotoPending||!trustedGlbPage())return;
   try{
     Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);
     i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("model/gltf-binary");
     i.putExtra(Intent.EXTRA_TITLE,"SMART-ROOF-3D-"+System.currentTimeMillis()+".glb");
     glbBusy=true;catalogPhotoPending=true;startActivityForResult(i,GLB_EXPORT_REQUEST);
   }catch(Exception e){glbDone("failed");}
 }
 private void beginGlbTransfer(Uri uri){
   if(!glbBusy||!trustedGlbPage()||!"content".equals(uri.getScheme())){glbDone("failed");return;}
   web.evaluateJavascript("window.smartRoofGlbSize()",value->{
     try{int n=Integer.parseInt(value);if(n<28||n>GLB_MAX_BYTES)throw new IOException();
       glbStage=java.io.File.createTempFile("sr-glb-", ".tmp",getCacheDir());
       glbStream=new java.io.BufferedOutputStream(new java.io.FileOutputStream(glbStage));
       readGlbChunk(uri,n,0);
     }catch(Exception e){glbDone("failed");}
   });
 }
 private void readGlbChunk(Uri uri,int size,int start){
   if(!glbBusy||!trustedGlbPage()){glbDone("failed");return;}
   if(start>=size){
     try{glbStream.close();glbStream=null;if(glbStage.length()!=size)throw new IOException();}
     catch(Exception e){glbDone("failed");return;}
     final java.io.File f=glbStage;
     new Thread(()->{
       String status="failed";
       try(InputStream in=new java.io.BufferedInputStream(new java.io.FileInputStream(f));OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
         if(out==null)throw new IOException();
         byte[] buffer=new byte[65536];int n;while((n=in.read(buffer))>=0)if(n>0)out.write(buffer,0,n);
         out.flush(); status="saved";
       }catch(Exception e){}
       final String msg=status;runOnUiThread(()->glbDone(msg));
     }).start();return;
   }
   int end=Math.min(size,start+24576);
   web.evaluateJavascript("window.smartRoofGlbChunk("+start+","+end+")",value->{
     try{
       String chunk=new JSONArray("["+value+"]").getString(0);
       if(chunk.length()>32768)throw new IOException();
       byte[] bytes=android.util.Base64.decode(chunk,android.util.Base64.NO_WRAP);
       if(bytes.length!=end-start)throw new IOException();
       if(start==0){java.nio.ByteBuffer h=java.nio.ByteBuffer.wrap(bytes).order(java.nio.ByteOrder.LITTLE_ENDIAN);
         if(h.getInt()!=0x46546c67||h.getInt()!=2||h.getInt()!=size)throw new IOException("Invalid GLB");}
       glbStream.write(bytes);readGlbChunk(uri,size,end);
     }catch(Exception e){glbDone("failed");}
   });
 }
'''
once(a,src+a)
p.write_text(s)
