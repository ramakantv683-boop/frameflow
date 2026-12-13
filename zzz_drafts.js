(function(){
var $=function(id){return document.getElementById(id)};
var cur=null,resuming=false,lastSnap="",undo=[],redo=[],dirty=0,lastSave=0;
function blank(){return{id:Date.now(),media:{vid:null,img:null,aud:null},fx:-1}}
cur=blank();

var db=null;
function openDB(){return new Promise(function(res,rej){
 if(db)return res(db);
 var r=indexedDB.open("frameflow",1);
 r.onupgradeneeded=function(){r.result.createObjectStore("drafts",{keyPath:"id"})};
 r.onsuccess=function(){db=r.result;res(db)};
 r.onerror=function(){rej(r.error)};
})}
function tx(mode,fn){return openDB().then(function(d){return new Promise(function(res,rej){
 var t=d.transaction("drafts",mode);var rq=fn(t.objectStore("drafts"));
 t.oncomplete=function(){res(rq&&rq.result)};
 t.onerror=function(){rej(t.error)};
})})}

function snap(){return JSON.stringify({l:S.lines,t:S.tpl,s:S.style,g:S.lang,f:cur.fx,m:S.mode})}
function refreshChips(){
 chips("langs",["Hindi","English","Hinglish"],function(a){return S.lang===a},function(a){S.lang=a;$("gt").value=TXT[a];gen()});
 chips("styles",[{label:"iOS style",v:"ios"},{label:"Normal",v:"nor"}],function(a){return S.style===a.v},function(a){S.style=a.v;gen()});
 chips("selmode",[{label:"Word",v:"word"},{label:"Line",v:"line"}],function(a){return S.sel===a.v},function(a){S.sel=a.v;S.picked.clear();render()});
}
function apply(js){
 var o=JSON.parse(js);
 S.lines=o.l;S.tpl=o.t;S.style=o.s;S.lang=o.g;S.mode=o.m;cur.fx=o.f;S.picked.clear();
 $("mw").style.filter=(o.f>=0&&FX[o.f])?FX[o.f].f:"";
 render();syncTa();refreshChips();
}
function reset(){
 var v=$("vid");
 try{v.pause()}catch(e){}
 v.removeAttribute("src");v.load();v.style.display="none";
 $("bg").style.display="none";$("bg").removeAttribute("src");
 if(S.aud){S.aud.pause();S.aud=null}
 S.hasVid=false;S.img="";S.lines=[];S.tpl=null;S.picked.clear();S.t=0;S.dur=8;S.act=-2;S.play=true;
 $("mw").style.filter="";$("gt").value="";$("ta").value="";
 $("mi").textContent="Abhi kuch nahi chuna.";$("play").textContent="⏸";
 fxCards();render();refreshChips();
 cur=blank();lastSnap=snap();undo=[];redo=[];
}

["setVid","setImg","setAud"].forEach(function(n){
 var o=window[n];
 window[n]=function(i){
  var f=i.files&&i.files[0];
  var r=o(i);
  if(f){
   var k=n==="setVid"?"vid":n==="setImg"?"img":"aud";
   var mine=cur;
   f.arrayBuffer().then(function(b){
    mine.media[k]={blob:new Blob([b],{type:f.type}),name:f.name||k};
    if(k==="vid")mine.media.img=null;
    if(k==="img")mine.media.vid=null;
    dirty=1;
   }).catch(function(){});
  }
  return r;
 };
});

function save(){
 if(!cur.media.vid&&!cur.media.img&&!S.lines.length)return Promise.resolve();
 var rec={id:cur.id,ts:Date.now(),mode:S.mode,snap:snap(),gt:$("gt").value,media:cur.media};
 dirty=0;lastSave=Date.now();
 return tx("readwrite",function(s){return s.put(rec)}).catch(function(){});
}
function fmtD(ts){var d=new Date(ts);return d.getDate()+"/"+(d.getMonth()+1)+" "+d.getHours()+":"+String(d.getMinutes()).padStart(2,"0")}
function list(){
 tx("readonly",function(s){return s.getAll()}).then(function(a){
  a=(a||[]).sort(function(x,y){return y.ts-x.ts});
  var box=$("drl");box.innerHTML="";
  if(!a.length){box.innerHTML='<div style="opacity:.5;font-size:12px;padding:6px 0">Abhi koi draft nahi.</div>';return}
  a.forEach(function(r){
   var c=document.createElement("button");
   c.style.cssText="flex:0 0 120px;height:96px;border-radius:12px;padding:10px;position:relative;background:linear-gradient(135deg,#2b2f3a,#1a1c23);text-align:left;color:#fff";
   var kind=r.media&&r.media.vid?"Video":(r.media&&r.media.img?"Image":"Text");
   c.innerHTML="<div style='font-size:22px'>"+(r.mode==="reel"?"✨":"🎬")+"</div><div style='font-size:12px;margin-top:6px'>"+fmtD(r.ts)+"</div><div style='font-size:10px;opacity:.6'>"+kind+"</div>";
   var x=document.createElement("span");x.textContent="✕";x.style.cssText="position:absolute;top:4px;right:8px;font-size:14px;padding:4px";
   x.onclick=function(e){e.stopPropagation();tx("readwrite",function(s){return s.delete(r.id)}).then(function(){list();toast("Draft hata diya")})};
   c.appendChild(x);
   c.onclick=function(){openDraft(r.id)};
   box.appendChild(c);
  });
 }).catch(function(){});
}
function openDraft(id){
 tx("readonly",function(s){return s.get(id)}).then(function(r){
  if(!r)return;
  resuming=true;reset();
  cur.id=r.id;
  $("gt").value=r.gt||"";
  var o=JSON.parse(r.snap);
  S.style=o.s;S.lang=o.g;S.mode=o.m;S.tpl=o.t;S.lines=o.l;cur.fx=o.f;
  var map={vid:"setVid",img:"setImg",aud:"setAud"};
  ["vid","img","aud"].forEach(function(k){
   var m=r.media&&r.media[k];if(!m)return;
   var f=new File([m.blob],m.name||k,{type:m.blob.type});
   window[map[k]]({files:[f]});
  });
  $("mw").style.filter=(o.f>=0&&FX[o.f])?FX[o.f].f:"";
  window.openEd(S.mode,null);
  resuming=false;
  refreshChips();render();syncTa();
  lastSnap=snap();undo=[];redo=[];
 }).catch(function(e){resuming=false;toast("Draft nahi khula")});
}

var oe=window.openEd;
window.openEd=function(m,sh){if(!resuming)reset();return oe(m,sh)};
var gh=window.goHome;
window.goHome=function(){gh();save().then(list)};

$("home").style.overflowY="auto";
$("home").insertAdjacentHTML("beforeend",'<div class="sec">Drafts (purane project)</div><div id="drl" style="display:flex;gap:8px;padding:0 14px 20px;overflow-x:auto"></div>');
document.querySelector(".ctl").insertAdjacentHTML("beforeend",'<button id="und" style="font-size:20px;padding:0 6px">↶</button><button id="red" style="font-size:20px;padding:0 6px">↷</button>');
$("und").onclick=function(){
 if(!undo.length)return toast("Aur peeche kuch nahi");
 redo.push(snap());apply(undo.pop());lastSnap=snap();dirty=1;
};
$("red").onclick=function(){
 if(!redo.length)return toast("Aage kuch nahi");
 undo.push(snap());apply(redo.pop());lastSnap=snap();dirty=1;
};
$("fgrid").addEventListener("click",function(e){var c=e.target.closest(".card");if(c)cur.fx=+c.dataset.k});

setInterval(function(){
 if(typeof drag!=="undefined"&&drag)return;
 var s=snap();
 if(s!==lastSnap){undo.push(lastSnap);if(undo.length>60)undo.shift();redo=[];lastSnap=s;dirty=1}
 if(dirty&&Date.now()-lastSave>2000)save();
},800);
document.addEventListener("visibilitychange",function(){if(document.hidden)save()});
lastSnap=snap();
list();
})();
