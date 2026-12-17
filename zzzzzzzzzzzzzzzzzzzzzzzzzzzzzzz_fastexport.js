(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),stage=q("stage");
if(!ed||!stage)return;
var RES=[["720p",720],["1080p",1080],["2K",1440],["4K",2160]],QL=[["Normal",1],["High",1.6],["Max",2.4]];
var opt={res:1,q:1},busy=false,cancelF=false,DONE={},FIDS=new WeakMap(),seq=0,wl=null;

function FXP(){var P=window.Capacitor&&window.Capacitor.Plugins;return P&&P.FastExport}
function FSP(){var P=window.Capacitor&&window.Capacitor.Plugins;return P&&P.Filesystem}
function rd(b){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.readAsDataURL(b)})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function dims(){
 var sw=stage.clientWidth||300,sh=stage.clientHeight||530,ar=sw/sh,s2=RES[opt.res][1],W,H;
 if(ar<=1){W=s2;H=Math.round(s2/ar)}else{H=s2;W=Math.round(s2*ar)}
 W+=W%2;H+=H%2;return{W:W,H:H};
}
function bitrate(d){return Math.round(Math.max(2e6,Math.min(60e6,8e6*(d.W*d.H)/(1920*1080)*QL[opt.q][1])))}

var st=document.createElement("style");
st.textContent="#fxo{position:fixed;inset:0;background:rgba(5,6,10,.97);z-index:90;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center;color:#fff}"
+"#fxo .pb{width:100%;max-width:340px;height:10px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden}#fxo .pb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8b6cff,#ff4f9a);transition:width .2s}"
+"#fxo b{font-size:18px}#fxo small{font-size:12px;opacity:.7;line-height:1.5}"
+"#fbn{position:fixed;left:14px;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:95;display:none}"
+"#fbn .bx{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:rgba(22,25,36,.96);border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 50px rgba(0,0,0,.55);color:#fff}"
+"#fbn .si{width:38px;height:38px;flex:none;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;background:rgba(255,255,255,.08)}"
+"#fbn .ok .si{background:rgba(52,211,153,.2);color:#34d399}#fbn .err .si{background:rgba(248,113,113,.2);color:#f87171}#fbn .warn .si{background:rgba(251,191,36,.2);color:#fbbf24}"
+"#fbn .st{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}#fbn b{font-size:14px}#fbn small{font-size:11.5px;opacity:.75;line-height:1.35}"
+"#fbn .x{flex:none;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:15px}";
document.head.appendChild(st);
document.body.insertAdjacentHTML("beforeend",'<div id="fxo"><b id="fxm">Taiyaari...</b><div class="pb"><i id="fxp"></i></div><small id="fxd"></small><small>Screen on rakho aur app mat chhodo.</small><button type="button" class="exp" id="fxc" style="padding:10px 22px">✕ Cancel</button></div><div id="fbn"></div>');
var hideT=null;
function banner(state,title,sub,keep){
 clearTimeout(hideT);
 var b=q("fbn");b.style.display="block";
 b.innerHTML='<div class="bx '+state+'"><span class="si">'+(state==="ok"?"✓":"!")+'</span><div class="st"><b>'+title+'</b><small>'+sub+'</small></div><button class="x" type="button">✕</button></div>';
 b.querySelector(".x").onclick=function(){b.style.display="none"};
 if(!keep&&state==="ok")hideT=setTimeout(function(){b.style.display="none"},10000);
}
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-xf" style="height:64%"><div class="sh"><span>Export</span><button type="button" onclick="sheet()">✕</button></div><div class="sb" id="xfb"></div></div>');
function bxf(){
 var d=dims(),dur=S.dur||0,mb=Math.round(bitrate(d)/8*dur/1048576);
 var h='<div class="lbl" style="color:#ffd24a">Tez export · '+d.W+' × '+d.H+' · MP4 (H.264 + AAC)</div>';
 h+='<div class="lbl">Resolution</div><div class="chips">'+RES.map(function(r,i){return '<button class="chip'+(i===opt.res?" on":"")+'" data-r="'+i+'">'+r[0]+'</button>'}).join("")+'</div>';
 h+='<div class="lbl">Quality</div><div class="chips">'+QL.map(function(x,i){return '<button class="chip'+(i===opt.q?" on":"")+'" data-q="'+i+'">'+x[0]+'</button>'}).join("")+'</div>';
 h+='<div class="lbl">Lagbhag size: '+mb+' MB · Video: '+fmt(dur)+'. Video seedha Gallery ke Movies/FRAMEFLOW mein save hoti hai.'+(opt.res>=2?' 2K/4K kai phone par fail ho sakta hai.':'')+'</div>';
 h+='<button class="exp" id="xfg" style="width:100%;margin:10px 0">⚡ Tez export shuru karo</button><div class="lbl" id="xfs" style="color:#ffd24a"></div>';
 h+='<div class="lbl" style="margin-top:12px">Is tez export mein abhi: clips, trim, crop, canvas size, image ka time aur awaaz/music aati hai. Captions, text, emoji, PiP, filters, effects aur transitions abhi nahi aate.</div>';
 h+='<button class="chip" id="xfo" style="margin-top:8px">Captions/layers ke saath export (dheema, purana tareeka)</button>';
 q("xfb").innerHTML=h;
}
q("xfb").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var d=b.dataset;
 if(d.r!==undefined){opt.res=+d.r;bxf()}
 else if(d.q!==undefined){opt.q=+d.q;bxf()}
 else if(b.id==="xfg")start();
 else if(b.id==="xfo"){window.sheet("xp");if(!q("sh-xp"))toast("Purana export file nahi mili")}
});
q("fxc").onclick=function(){cancelF=true;q("fxm").textContent="Cancel ho raha hai...";var f=FXP();if(f)f.cancel().catch(function(){})};
var tb=ed.querySelector(".top .exp");
if(tb)tb.onclick=function(){window.sheet("xf")};
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="xf")bxf()};
function say(t){var e=q("xfs");if(e)e.textContent=t}
function setM(a,b){q("fxm").textContent=a;q("fxd").textContent=b||""}

async function putFile(blob,ext,label){
 var id=FIDS.get(blob);if(!id){id="c"+Date.now().toString(36)+(++seq);FIDS.set(blob,id)}
 var name=id+"."+ext;
 if(DONE[name]===blob.size)return name;
 var FS=FSP(),CH=3*1024*1024,o=0,first=true;
 while(o<blob.size){
  if(cancelF)throw new Error("cancel");
  var d64=(await rd(blob.slice(o,o+CH))).split(",")[1];
  if(first){await FS.writeFile({path:"ffx/"+name,directory:"CACHE",data:d64,recursive:true});first=false}
  else await FS.appendFile({path:"ffx/"+name,directory:"CACHE",data:d64});
  o+=CH;
  q("fxp").style.width=Math.min(100,o/blob.size*100)+"%";
  setM("Clip taiyaar ho rahi hai",label+" · "+Math.min(100,Math.round(o/blob.size*100))+"%");
 }
 DONE[name]=blob.size;
 return name;
}
function extOf(c){
 if(c.type==="vid")return"mp4";
 var t=(c.blob&&c.blob.type)||"";
 return/png/.test(t)?"png":/webp/.test(t)?"webp":"jpg";
}
async function run(cl,d,total){
 var fx=FXP(),names=[];
 for(var i=0;i<cl.length;i++){names.push(await putFile(cl[i].blob,extOf(cl[i]),"Clip "+(i+1)+" / "+cl.length))}
 var music=null;
 if(S.aud&&S.aud.src){
  try{
   var mb=await (await fetch(S.aud.src)).blob();
   music={file:await putFile(mb,"mp3","Music"),volume:1};
  }catch(e){music=null}
 }
 var items=cl.map(function(c,i){
  var end=(c.type==="vid"&&c.src_d&&c.out<c.src_d-.05)?Math.round(c.out*1000):0;
  return{file:names[i],type:c.type,startMs:Math.round((c.in||0)*1000),endMs:end,durMs:Math.round((c.len||3)*1000),crop:c.crop||null};
 });
 var cover=((q("vid")&&q("vid").style.objectFit)||"cover")!=="contain";
 var name="FRAMEFLOW_"+new Date().toISOString().replace(/[-:T]/g,"").slice(0,14)+".mp4";
 q("fxp").style.width="0";
 setM("Export shuru ho raha hai","");
 await fx.start({width:d.W,height:d.H,bitrate:bitrate(d),cover:cover,name:name,items:items,music:music});
 var t0=performance.now();
 while(true){
  await sleep(400);
  var s=await fx.status();
  if(s.state==="running"){
   q("fxp").style.width=s.p+"%";
   var el=(performance.now()-t0)/1000;
   setM("Export ho raha hai "+s.p+"%","Beet gaya "+fmt(el)+" · "+d.W+"×"+d.H);
  }else if(s.state==="saving"){setM("Gallery mein save ho raha hai...","");q("fxp").style.width="100%"}
  else if(s.state==="done")return s;
  else if(s.state==="error")throw new Error(s.msg||"Anjaan error");
  else if(s.state==="cancelled")throw new Error("cancel");
  else if(performance.now()-t0>15000)throw new Error("Export shuru nahi hua");
 }
}
async function start(){
 if(busy)return;
 var fx=FXP(),fs=FSP();
 if(!fx||!fx.start||!fs)return say("Tez export plugin nahi mila. Naya APK banao (Step 30A, 30B, 30C check karo).");
 var cl=FFTL.clips&&FFTL.clips();
 if(!cl||!cl.length)return say("Pehle timeline mein clip jodo.");
 busy=true;cancelF=false;
 window.sheet();
 try{FFTL.pause()}catch(e){}
 q("fxo").style.display="flex";q("fxp").style.width="0";setM("Taiyaari...","");
 var d=dims(),total=S.dur||1,res=null,err="",t0=performance.now();
 try{wl=await navigator.wakeLock.request("screen")}catch(e){}
 try{
  try{res=await run(cl,d,total)}
  catch(e){
   if(!cancelF&&/nahi mili/.test(String(e&&e.message))){DONE={};res=await run(cl,d,total)}
   else throw e;
  }
 }catch(e){err=(e&&e.message)?e.message:String(e)}
 try{if(wl)wl.release()}catch(e){}
 q("fxo").style.display="none";
 busy=false;
 var took=(performance.now()-t0)/1000;
 if(res){
  var got=(res.ms||0)/1000,mb=(res.bytes/1048576).toFixed(1);
  banner(got<total*.97?"warn":"ok","Gallery mein save ho gaya","Movies/FRAMEFLOW · "+fmt(got)+" / "+fmt(total)+" · "+mb+" MB · export mein laga "+fmt(took),got<total*.97);
 }else if(cancelF||err==="cancel"){banner("warn","Export cancel kiya","Kuch save nahi hua.",false)}
 else banner("err","Export nahi hua",err||"Anjaan error. Kam resolution try karo.",true);
}
})();
