// Node 22+ and Python with Pillow. All pixel buffers remain local.
const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const base=__dirname+'/web/assets/';
const ort=require(base+'ort.all.min.js'),exifr=require(base+'full.umd.js');
const source=fs.readFileSync(__dirname+'/web/engine.js','utf8');
const run=(code,file)=>execFileSync('python',['-c','from PIL import Image;import sys;im=Image.open(sys.argv[1]);'+code,file],{maxBuffer:8000000});
const gps=run("im.save(sys.stdout.buffer,'WEBP',exif=im.info['exif'])",__dirname+'/tests/ocr.jpg');
let input;
const doc={createElement:()=>({getContext:()=>({fillRect(){},drawImage(){},getImageData(){return {data:input}}})})};
const {neural,meta,signCandidates,addAddresses,mergeQr}=new Function('window','location','ort','exifr','document','modelBytes',
  source.replace('netFile(path)','modelBytes')+';return {neural,meta,signCandidates,addAddresses,mergeQr}')(
  {},{href:require('url').pathToFileURL(base+'../index.html').href},ort,exifr,doc,fs.readFileSync(base+'PrivacyLens_v2.onnx'));
ort.env.wasm.wasmBinary=fs.readFileSync(base+'ort-wasm-simd-threaded.jsep.wasm');
(async()=>{
  assert.deepEqual((await meta(new Blob([gps]))).gps,[55.5,30]);
  await assert.rejects(meta(new Blob([gps.subarray(0,30)])));
  const o=[];
  addAddresses(o,[{text:'ул. Садовая 7',x:.1,y:.3,w:.3,h:.1}],[]);
  assert.equal(o[0].kind,'ocrSign');
  for(const name of fs.readdirSync(__dirname+'/tests').filter(x=>x.endsWith('.jpg'))){
    const raw=run("im.thumbnail((1440,1440));sys.stdout.buffer.write(im.width.to_bytes(4,'little')+im.convert('RGBA').tobytes())",__dirname+'/tests/'+name);
    const w=raw.readUInt32LE();
    if(!name.startsWith('code_'))assert.equal(signCandidates(raw.subarray(4),w,(raw.length-4)/4/w).length,0,name);
    const h=(raw.length-4)/4/w;
    input=run("s=640/max(im.size);w,h=[round(i*s) for i in im.size];c=Image.new('RGB',(640,640),(114,114,114));c.paste(im.resize((w,h),Image.Resampling.BILINEAR),((640-w)//2,(640-h)//2));sys.stdout.buffer.write(c.convert('RGBA').tobytes())",__dirname+'/tests/'+name);
    const det=await neural({width:w,height:h});
    console.log(name,det.map(b=>b.kind+' '+Math.round(b.score*100)));
    if(name.startsWith('code_')){
      const kind=name==='code_1.jpg'?'barcode':'qr';
      assert(det.some(b=>b.kind===kind));
      if(kind==='qr'){const n=det.length;mergeQr(det,[{...det.find(b=>b.kind===kind)}]);assert.equal(det.length,n)}
    }
  }
  console.log('PASS WebP GPS, truncated data, OCR rule, JPG controls');
  const file=process.argv[2];
  if(!file)return;
  const raw=run("assert im.size==(474,255);sys.stdout.buffer.write(im.convert('RGBA').tobytes())",file);
  input=run("c=Image.new('RGB',(640,640),(114,114,114));c.paste(im.resize((640,344),Image.Resampling.BILINEAR),(0,148));sys.stdout.buffer.write(c.convert('RGBA').tobytes())",file);
  const boxes=await neural({width:474,height:255});
  console.log('YOLO',boxes);
  addAddresses(boxes,[],signCandidates(raw,474,255));
  assert.equal((await meta(new Blob([fs.readFileSync(file)]))).count,0);
  assert(boxes.some(a=>a.x*474<=181&&a.y*255<=85&&(a.x+a.w)*474>=311&&(a.y+a.h)*255>=119));
  console.log('PASS sign coverage',boxes);
})();
