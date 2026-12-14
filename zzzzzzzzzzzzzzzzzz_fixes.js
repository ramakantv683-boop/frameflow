(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed");
function ids(){return [].map.call(document.querySelectorAll("#lay .ly"),function(e){return e.dataset.id})}
function dashed(e){return e.style.outline.indexOf("dashed")>-1}

/* ---------- 1. PiP mein kai image ek saath ---------- */
var lb=q("lb");
function setMulti(){[].forEach.call(lb.querySelectorAll("input[data-add]"),function(i){i.multiple=true})}
new MutationObserver(setMulti).observe(lb,{childList:true});setMulti();
lb.addEventListener("change",function(e){
 var t=e.target;
 if(!t.dataset||!t.dataset.add||!t.files||t.files.length<2)return;
 e.stopImmediatePropagation();
 var kind=t.dataset.add,files=Array.from(t.files);t.value="";
 var t0=curT();
 Promise.all(files.map(function(f){return f.arrayBuffer().then(function(b){return new File([b],f.name,{type:f.type})})})).then(function(fs){
  (function next(i){
   if(i>=fs.length){toast(fs.length+" layers jud gayi. Handle se time badlo");return}
   var before=ids(),inp=document.querySelector("#lb input[data-add='"+kind+"']");
   if(!inp)return;
   var dt=new DataTransfer();dt.items.add(fs[i]);inp.files=dt.files;
   inp.dispatchEvent(new Event("change",{bubbles:true}));
   var tries=0;
   (function wait(){
    var nid=ids().filter(function(x){return before.indexOf(x)<0})[0];
    if(nid){
     if(window.FFTL&&FFTL.LT){FFTL.LT()[nid]={s:t0+i*3,e:(i===fs.length-1)?null:t0+(i+1)*3};FFTL.draw()}
     next(i+1);
    }else if(++tries<40)setTimeout(wait,100);else next(i+1);
   })();
  })(0);
 });
},true);

/* ---------- 2. image par ✕ = delete ---------- */
var rx=q("rzx");
if(rx)rx.addEventListener("pointerdown",function(e){
 e.stopImmediatePropagation();e.preventDefault();
 var b=S.picked.size?document.querySelector("#lb [data-act='cdel']"):document.querySelector("#lb [data-act='del']");
 if(b)b.click();else toast("Kuch select nahi hai");
},true);

/* ---------- 3. cancel: captions ---------- */
var f0=window.fetch.bind(window),gctl=null,inflight=false,capCancel=false;
window.fetch=function(u,o){
 if(String(u).indexOf("api.groq.com")>-1){
  if(capCancel){capCancel=false;return Promise.reject(new DOMException("Cancel kiya","AbortError"))}
  gctl=new AbortController();o=Object.assign({},o,{signal:gctl.signal});inflight=true;
  return f0(u,o).finally(function(){inflight=false});
 }
 return f0(u,o);
};
function capBusy(){var c=q("cs");return !!c&&/ho rahi hai|bana raha hai|padh rahe|Sirf pehle/.test(c.textContent)}
function cancelCap(){
 if(inflight&&gctl)gctl.abort();else capCancel=true;
 setTimeout(function(){var c=q("cs");if(c)c.textContent="Cancel kiya."},400);
}
var cbtn=q("cb");if(cbtn)cbtn.addEventListener("click",function(){capCancel=false},true);

/* ---------- 3b. cancel: background remove (alag worker mein) ---------- */
function WK(){
 var P=null;
 self.onmessage=async function(e){
  try{
   var T=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
   if(!P){
    var prog=function(p){if(p.status==="progress")self.postMessage({t:"p",v:Math.round(p.progress)})};
    var model;
    try{model=await T.AutoModel.from_pretrained("briaai/RMBG-1.4",{config:{model_type:"custom"},dtype:"q8",progress_callback:prog})}
    catch(x){model=await T.AutoModel.from_pretrained("briaai/RMBG-1.4",{config:{model_type:"custom"},progress_callback:prog})}
    var proc=await T.AutoProcessor.from_pretrained("briaai/RMBG-1.4",{config:{do_normalize:true,do_pad:false,do_rescale:true,do_resize:true,image_mean:[.5,.5,.5],feature_extractor_type:"ImageFeatureExtractor",image_std:[1,1,1],resample:2,rescale_factor:.00392156862745098,size:{width:1024,height:1024}}});
    P={model:model,proc:proc};
   }
   self.postMessage({t:"s"});
   var image=await T.RawImage.fromBlob(e.data.blob);
   var mx=Math.max(image.width,image.height);
   if(mx>1600){var r=1600/mx;image=await image.resize(Math.round(image.width*r),Math.round(image.height*r))}
   var inp=await P.proc(image);
   var out=await P.model({input:inp.pixel_values});
   var mask=await T.RawImage.fromTensor(out.output[0].mul(255).to("uint8")).resize(image.width,image.height);
   var bmp=await createImageBitmap(e.data.blob);
   var cv=new OffscreenCanvas(image.width,image.height),x=cv.getContext("2d");
   x.drawImage(bmp,0,0,image.width,image.height);
   var id=x.getImageData(0,0,image.width,image.height);
   for(var i=0;i<mask.data.length;i++)id.data[4*i+3]=mask.data[i];
   x.putImageData(id,0,0);
   var blob=await cv.convertToBlob({type:"image/png"});
   self.postMessage({t:"d",blob:blob});
  }catch(err){self.postMessage({t:"e",m:String(err&&err.message?err.message:err)})}
 };
}
var bgW=null,bgBusy=false;
function bsay(t){var s=q("bgs");if(s)s.textContent=t}
function bgEnd(){if(bgW){bgW.terminate();bgW=null}bgBusy=false;var b=q("bgb");if(b)b.textContent="✂️ Background hatao"}
function cancelBG(){bgEnd();bsay("Cancel kiya.")}
function bgTarget(){
 var mode=window.FFTL?FFTL.mode():"layer",c=window.FFTL?FFTL.sel():null;
 if(mode==="clip"&&c&&c.type==="img")return{k:"clip",c:c,src:c.src};
 var l=[].filter.call(document.querySelectorAll("#lay .ly"),dashed)[0],im=l&&l.querySelector("img");
 if(im)return{k:"layer",img:im,src:im.src};
 if(c&&c.type==="img")return{k:"clip",c:c,src:c.src};
 return null;
}
var bgb=q("bgb");
if(bgb)bgb.onclick=function(){
 if(bgBusy)return cancelBG();
 var t=bgTarget();if(!t)return bsay("Pehle ek image select karo (timeline ya Layers/PiP mein).");
 bgBusy=true;bgb.textContent="✕ Cancel";bsay("Shuru ho raha hai...");
 fetch(t.src).then(function(r){return r.blob()}).then(function(blob){
  if(!bgBusy)return;
  bgW=new Worker(URL.createObjectURL(new Blob(["("+WK.toString()+")()"],{type:"text/javascript"})),{type:"module"});
  bgW.onmessage=function(e){
   var m=e.data;
   if(m.t==="p")bsay("Model download: "+m.v+"%");
   else if(m.t==="s")bsay("Image par kaam ho raha hai. ✕ Cancel dabakar rok sakte ho.");
   else if(m.t==="d"){
    if(t.k==="layer")t.img.src=URL.createObjectURL(m.blob);else FFTL.replaceImage(t.c,m.blob);
    bgEnd();bsay("Ho gaya! Background hat gaya.");toast("Background hat gaya");
   }else if(m.t==="e"){bgEnd();bsay("Error: "+m.m)}
  };
  bgW.onerror=function(e){bgEnd();bsay("Worker nahi chala: "+(e.message||"purana phone ho sakta hai"))};
  bgW.postMessage({blob:blob});
 }).catch(function(e){bgEnd();bsay("Error: "+(e&&e.message?e.message:e))});
};

/* ---------- 4. back button, background mein video band ---------- */
var pe=false,ps=false,skip=0,sh0=window.sheet,resuming=false;
function pushE(){if(!pe){history.pushState({e:1},"");pe=true}}
function pushS(){if(!ps){history.pushState({s:1},"");ps=true}}
window.sheet=function(n){
 if(n!=="bgr"&&bgBusy)cancelBG();
 if(n!=="cap"&&capBusy())cancelCap();
 sh0(n);
 if(n)pushS();else if(ps){ps=false;skip++;history.back()}
};
window.addEventListener("popstate",function(){
 if(skip>0){skip--;return}
 if(ps){ps=false;if(bgBusy)cancelBG();if(capBusy())cancelCap();sh0();return}
 if(pe&&q("ed").classList.contains("on")){pe=false;window.goHome()}
});
function pauseAll(){if(S.play&&window.togglePlay)window.togglePlay()}
document.addEventListener("visibilitychange",function(){if(document.hidden){pauseAll();saveNow()}});
window.addEventListener("pagehide",pauseAll);

/* ---------- 5. Drafts (timeline project) ---------- */
var DBH=null,curP=null,bm=new WeakMap(),savedB={},lastSaved="",dirtyAt=0,saving=false;
function db(){return new Promise(function(res,rej){
 if(DBH)return res(DBH);
 var r=indexedDB.open("ff_tl",1);
 r.onupgradeneeded=function(){r.result.createObjectStore("p",{keyPath:"id"});r.result.createObjectStore("b",{keyPath:"id"})};
 r.onsuccess=function(){DBH=r.result;res(DBH)};r.onerror=function(){rej(r.error)};
})}
function tx(st,mode,fn){return db().then(function(d){return new Promise(function(res,rej){
 var t=d.transaction(st,mode),rq=fn(t.objectStore(st));
 t.oncomplete=function(){res(rq&&rq.result)};t.onerror=function(){rej(t.error)};
})})}
function hasTL(){return !!(window.FFTL&&FFTL.clips)}
function meta(){
 return FFTL.clips().map(function(c){
  var bid=bm.get(c.blob);
  if(!bid){bid="B"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);bm.set(c.blob,bid)}
  return{bid:bid,type:c.type,name:c.name,in:c.in,out:c.out,len:c.len,src_d:c.src_d,crop:c.crop||null,tr:c.tr||null};
 });
}
function sig(){return JSON.stringify([meta().map(function(x){return[x.bid,x.in,x.out,x.len,x.crop,x.tr]}),S.lines,S.tpl,S.style,S.lang])}
async function saveP(){
 if(!hasTL()||saving)return;
 var cs=FFTL.clips();
 if(!cs.length){lastSaved=sig();return}
 saving=true;
 try{
  var m=meta();
  for(var i=0;i<cs.length;i++){
   var b=m[i].bid,blob=cs[i].blob;
   if(!savedB[b]){await tx("b","readwrite",function(s){return s.put({id:b,blob:blob})});savedB[b]=1}
  }
  if(!curP)curP=Date.now();
  var s0=sig();
  await tx("p","readwrite",function(s){return s.put({id:curP,ts:Date.now(),clips:m,th:cs[0].thumb,lines:S.lines,tpl:S.tpl,style:S.style,lang:S.lang,mode:S.mode})});
  lastSaved=s0;
 }catch(e){}
 saving=false;
}
function saveNow(){if(hasTL()&&q("ed").classList.contains("on"))saveP().then(listP)}
function fmtD(ts){var d=new Date(ts);return d.getDate()+"/"+(d.getMonth()+1)+" "+d.getHours()+":"+String(d.getMinutes()).padStart(2,"0")}
function listP(){
 tx("p","readonly",function(s){return s.getAll()}).then(function(a){
  a=(a||[]).sort(function(x,y){return y.ts-x.ts});
  var box=q("tdl");if(!box)return;box.innerHTML="";
  if(!a.length){box.innerHTML='<div style="opacity:.5;font-size:12px;padding:6px 0">Abhi koi draft nahi.</div>';return}
  a.forEach(function(r){
   var c=document.createElement("button");
   c.style.cssText="flex:0 0 112px;height:140px;border-radius:12px;position:relative;overflow:hidden;background:#1a1c23 center/cover;color:#fff;text-align:left";
   if(r.th)c.style.backgroundImage="url("+r.th+")";
   c.innerHTML='<div style="position:absolute;left:0;right:0;bottom:0;padding:6px 8px;background:linear-gradient(transparent,rgba(0,0,0,.85));font-size:11px">'+fmtD(r.ts)+'<br><span style="opacity:.7">'+r.clips.length+' clip</span></div>';
   var x=document.createElement("span");x.textContent="✕";
   x.style.cssText="position:absolute;top:4px;right:6px;font-size:15px;padding:4px;background:rgba(0,0,0,.5);border-radius:50%";
   x.onclick=function(e){e.stopPropagation();tx("p","readwrite",function(s){return s.delete(r.id)}).then(function(){listP();toast("Draft hata diya")})};
   c.appendChild(x);c.onclick=function(){openP(r.id)};box.appendChild(c);
  });
 }).catch(function(){});
}
async function openP(id){
 var r=await tx("p","readonly",function(s){return s.get(id)});if(!r)return;
 toast("Draft khul raha hai...");
 FFTL.clear();resuming=true;
 window.openEd(r.mode||"edit",null);
 resuming=false;curP=r.id;
 var files=[];
 for(var i=0;i<r.clips.length;i++){
  var m=r.clips[i],rec=await tx("b","readonly",function(s){return s.get(m.bid)});
  if(!rec)continue;
  savedB[m.bid]=1;
  files.push({m:m,f:new File([rec.blob],m.name||"clip",{type:rec.blob.type})});
 }
 if(files.length)window.setVid({files:files.map(function(x){return x.f})});
 var t0=Date.now();
 (function wait(){
  var cs=FFTL.clips();
  if(cs.length<files.length&&Date.now()-t0<90000)return setTimeout(wait,250);
  files.forEach(function(x,i){
   var c=cs[i];if(!c)return;
   bm.set(c.blob,x.m.bid);
   if(c.type==="vid"){c.in=x.m.in;c.out=x.m.out}else c.len=x.m.len;
   c.tr=x.m.tr;if(x.m.crop&&window.FFCROP)FFCROP(c,x.m.crop);
  });
  FFTL.draw();
  S.lines=r.lines||[];S.tpl=r.tpl;S.style=r.style||S.style;S.lang=r.lang||S.lang;S.mode=r.mode||S.mode;S.picked.clear();
  render();syncTa();
  chips("langs",["Hindi","English","Hinglish"],function(a){return S.lang===a},function(a){S.lang=a;gen()});
  chips("styles",[{label:"iOS style",v:"ios"},{label:"Normal",v:"nor"}],function(a){return S.style===a.v},function(a){S.style=a.v;gen()});
  lastSaved=sig();
 })();
}
var oe=window.openEd;
window.openEd=function(m,sh){
 if(!resuming){curP=null;lastSaved=""}
 var r=oe(m,sh);pushE();return r;
};
var g0=window.goHome;
window.goHome=function(){
 var n=(ps?1:0)+(pe?1:0);ps=false;pe=false;
 sh0();g0();
 saveNow();setTimeout(listP,600);
 if(n){skip++;history.go(-n)}
};
var od=q("drl");
if(od){od.style.display="none";var pv=od.previousElementSibling;if(pv&&pv.className==="sec")pv.style.display="none"}
q("home").insertAdjacentHTML("beforeend",'<div class="sec">Drafts</div><div id="tdl" style="display:flex;gap:8px;padding:0 14px 20px;overflow-x:auto"></div>');
q("home").style.overflowY="auto";
setInterval(function(){
 if(!hasTL()||!q("ed").classList.contains("on"))return;
 var s=sig();
 if(s!==lastSaved){
  if(!dirtyAt)dirtyAt=Date.now();
  if(Date.now()-dirtyAt>2500){dirtyAt=0;saveP().then(listP)}
 }else dirtyAt=0;
},1000);
listP();
})();
