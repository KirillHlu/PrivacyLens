const log=document.createElement('pre');document.body.prepend(log);
const say=t=>log.textContent+=t+'\n';
window.onerror=(msg,s,l,c,e)=>say([msg,l,c,e?.stack?.slice(0,100)]);
window.onunhandledrejection=e=>say(String(e.reason).slice(0,200));
async function photoFile(n){
 const b=await (await fetch('data:image/jpeg;base64,'+fixtures[n])).blob();
 return new File([b],n,{type:'image/jpeg'});
}
(async()=>{
  say('PrivacyLens QA / '+location.protocol+' / '+typeof analyze);
  for(const name of ['ocr.jpg','1.jpg','face.jpg','layout1.jpg','layout2.jpg','layout3.jpg']){
    const file=await photoFile(name), im=await createImageBitmap(file);
    const r=await analyze(im,file,k=>document.title=name+' '+k);
    say(name+' '+r.time.toFixed(2)+'s '+r.boxes.map(b=>b.kind+':'+(b.score?.toFixed(2)||'-'))+' GPS '+r.metadata.gps+' errors '+r.errors);
  }
  say('Ready');
})();
