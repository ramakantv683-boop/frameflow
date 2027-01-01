(function(){
if(window.FFV2D)return;window.FFV2D=1;
var MAX=4,cur="",rec={},pending=null,replay=false,lastSig="",lastImgs="",saving=false;
var realFetch=window.fetch;
window.fetch=async function(url,opt){
 var u=String(url&&url.url||url),b=opt&&opt.body,kind="";
 if(u.indexOf("api.groq.com")>-1){
  if(b instanceof FormData&&b.get("file")&&b.get("file").name==="a.wav")kind="t";
  else if(typeof b==="string"&&b.indexOf("Pick caption words")>-1)kind="c";
 }
 if(!kind)return realFetch.apply(this,arguments);
 if(replay)return new Response(rec[kind]||"{}",{status:200,headers:{"Content-Type":"application/json"}});
 var r=await realFetch.apply(this,arguments);
 if(r.ok){
  var txt=await r.clone().text();
  if(kind==="t"){cur=String(Date.now());rec={};pending=true;lastSig="";lastImgs=""}
  rec[kind]=txt;
 }
 return r;
};
function db(){return new Promise(function(ok,no){var q=indexedDB.open("ffv2draft",1);q.onupgradeneeded=function(){q.result.createObjectStore("s")};q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)}})}
async function write(obj,drop){var d=await db();return new Promise(function(ok,no){var t=d.transaction("s","readwrite"),s=t.objectStore("s");for(var k in obj)s.put(obj[k],k);(drop||[]).forEach(function(k){s.delete(k)});t.oncomplete=function(){d.close();ok()};t.onerror=t.onabort=function(){d.close();no(t.error)}})}
async function get(k){var d=await db();return new Promise(function(ok,no){var q=d.transaction("s").objectStore("s").get(k);q.onsuccess=function(){d.close();ok(q.result)};q.onerror=function(){d.close();no(q.error)}})}
/* draft list, purana akela draft bhi shamil */
async function index(){
 var l=await get("list");if(l)return l;
 var s=await get("state");
 return s?[{id:"",date:s.date,name:(s.words&&s.words[0])||""}]:[];
}
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e}

function start(go){
 var box=go.parentNode,msg=go.nextSibling,ed=msg.nextSibling,files=box.querySelectorAll(":scope>input[type=file]"),pics=files[0],media=files[1],logo=box.querySelector(":scope>input[type=text]");
 var k=ed.children,tpl=k[5],trAll=k[7],tick=k[8].querySelector("input"),fxAll=k[9],quality=k[11],pI=k[14],pW=k[15];
 function words(){return Array.from(pW.querySelectorAll("input"))}
 function rows(){return Array.from(pI.children)}
 var holder=el("div");box.insertBefore(holder,go);

 async function show(){
  var l=await index();holder.textContent="";
  l.forEach(function(d,i){
   var b=el("button","width:100%;min-height:48px;border:0;border-radius:14px;background:#8b5cf6;color:#fff;font-weight:700;margin:4px 0;padding:8px;text-align:left","📂 Draft "+(i+1)+": "+d.name.slice(0,28)+" · "+new Date(d.date).toLocaleString());
   b.onclick=function(){open(d.id)};holder.appendChild(b);
  });
 }

 async function save(){
  if(saving||replay||!rec.t||ed.style.display==="none"||/^Step|^Audio taiyaar/.test(msg.textContent))return;
  var srcs=rows().map(function(r){return r.querySelector("img").src});
  var s={logo:logo.value,tpl:tpl.value,tr:trAll.value,tick:tick.checked,fx:fxAll.value,q:quality.value,
   words:words().map(function(i){return i.value}),
   rows:rows().map(function(r){return Array.from(r.querySelectorAll("select")).map(function(x){return x.value})}),
   rec:rec,date:Date.now()};
  var sig=JSON.stringify([s.logo,s.tpl,s.tr,s.tick,s.fx,s.q,s.words,s.rows,srcs]);
  if(sig===lastSig&&!pending)return;
  saving=true;
  try{
   var id=cur,data={};data["state"+id]=s;
   if(srcs.join()!==lastImgs)data["imgs"+id]=await Promise.all(srcs.map(async function(u){return (await realFetch(u)).blob()}));
   if(pending&&media.files[0])data["media"+id]={blob:media.files[0],name:media.files[0].name,type:media.files[0].type};
   var l=(await index()).filter(function(d){return d.id!==id});
   l.unshift({id:id,date:s.date,name:s.words[0]||""});
   var drop=[];
   l.slice(MAX).forEach(function(d){drop.push("state"+d.id,"imgs"+d.id,"media"+d.id)});
   data.list=l.slice(0,MAX);
   await write(data,drop);
   lastSig=sig;lastImgs=srcs.join();pending=null;
   await show();
  }catch(e){msg.textContent="Draft save nahi hua: "+(e&&e.message?e.message:"jagah kam ho sakti hai")}
  saving=false;
 }
 setInterval(save,3000);
 document.addEventListener("visibilitychange",function(){if(document.hidden)save()});
 show().catch(function(){});

 function set(e,v){e.value=v;e.dispatchEvent(new Event("change"))}
 async function open(id){
  if(replay)return;
  try{
   await save();
   var s=await get("state"+id),imgs=await get("imgs"+id),m=await get("media"+id);
   if(!s||!imgs||!m)throw new Error("Draft adhoora hai.");
   var a=new DataTransfer(),b=new DataTransfer();
   imgs.forEach(function(x,i){a.items.add(new File([x],"img"+i+".jpg",{type:x.type||"image/jpeg"}))});
   b.items.add(new File([m.blob],m.name,{type:m.type}));
   pics.files=a.files;media.files=b.files;logo.value=s.logo;
   var key=box.querySelector(":scope>input[type=password]"),savedKey=localStorage.getItem("ff_groq");
   if(!key.value)key.value=savedKey||"draft";
   replay=true;cur=id;rec=s.rec;msg.textContent="";
   go.click();
   await new Promise(function(ok,no){var n=0,t=setInterval(function(){
    if(/^Taiyaar/.test(msg.textContent)){clearInterval(t);ok()}
    else if(/^Error/.test(msg.textContent)||++n>600){clearInterval(t);no(new Error(msg.textContent||"Draft nahi khula"))}
   },200)});
   if(savedKey)localStorage.setItem("ff_groq",savedKey);
   tpl.value=s.tpl;set(trAll,s.tr);quality.value=s.q;fxAll.value=s.fx;
   tick.checked=s.tick;tick.dispatchEvent(new Event("change"));
   for(var i=0;i<s.words.length;i++){var w=words()[i];if(w&&w.value!==s.words[i])set(w,s.words[i])}
   rows().forEach(function(r,i){
    var sel=r.querySelectorAll("select");
    (s.rows[i]||[]).forEach(function(v,j){if(sel[j]&&sel[j].value!==v)set(sel[j],v)});
   });
   set(tpl,s.tpl);
   pending=true;lastSig="";lastImgs="";
   msg.textContent="Draft wapas aa gaya.";
  }catch(e){msg.textContent="Draft error: "+e.message}
  replay=false;
 }

 /* export percentage */
 var ov=el("div","position:fixed;inset:0;z-index:9100;background:rgba(10,12,18,.96);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:sans-serif");
 var big=el("div","font-size:72px;font-weight:800;color:#ffd60a"),track=el("div","width:100%;height:14px;border-radius:7px;background:#2a3040;margin:18px 0;overflow:hidden"),fillBar=el("div","height:100%;width:0;background:#5ee0c1"),note=el("div","font-size:16px"),okb=el("button","margin-top:24px;min-width:140px;min-height:48px;border:0;border-radius:14px;background:#5ee0c1;color:#0b2a23;font-weight:700;display:none","Theek hai");
 track.appendChild(fillBar);[big,track,note,okb].forEach(function(e){ov.appendChild(e)});document.body.appendChild(ov);
 okb.onclick=function(){ov.style.display="none"};
 function progress(p,text,done){ov.style.display="flex";if(p!=null){big.textContent=p+"%";fillBar.style.width=p+"%"}note.textContent=text;okb.style.display=done?"block":"none"}
 new MutationObserver(function(){
  var t=msg.textContent,m;
  if(/^Audio taiyaar/.test(t))progress(0,"Audio taiyaar ho raha hai. App band mat karna.");
  else if(m=t.match(/^Step 1\/2: frames (\d+)%/))progress(Math.round(m[1]*.7),"Step 1/2: frames ban rahe hain. App band mat karna.");
  else if(m=t.match(/^Step 2\/2.* (\d+)%/))progress(70+Math.round(m[1]*.3),"Step 2/2: video ban rahi hai. App band mat karna.");
  else if(/^Ho gaya/.test(t))progress(100,t,true);
  else if(/^Save error/.test(t))progress(null,t,true);
 }).observe(msg,{childList:true,characterData:true,subtree:true});
}
var wait=setInterval(function(){
 var go=Array.from(document.querySelectorAll("button")).find(function(b){return b.textContent==="Captions banao"});
 if(go){clearInterval(wait);start(go)}
},500);
})();
