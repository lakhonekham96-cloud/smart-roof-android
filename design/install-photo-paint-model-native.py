"""Serve the pinned MobileSAM and WASM runtime only from packaged Android assets."""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a='if("/offline-three.js".equals(u.getPath()))return new WebResourceResponse("application/javascript","UTF-8",getAssets().open("offline-three.js"));'
assert s.count(a)==1
b=a+'''if(u.getPath()!=null&&u.getPath().startsWith("/paint-model/")){
 String name=u.getPath().substring("/paint-model/".length());
 if(!Arrays.asList("ort.min.js","ort-wasm-simd-threaded.mjs","ort-wasm-simd-threaded.wasm","encoder.onnx","decoder.onnx","lama.onnx").contains(name))return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
 String mime=name.endsWith(".js")||name.endsWith(".mjs")?"application/javascript":name.endsWith(".wasm")?"application/wasm":"application/octet-stream";
 return new WebResourceResponse(mime,null,getAssets().open("paint-model/"+name));
}'''
p.write_text(s.replace(a,b))
