(function(){
var q=function(id){return document.getElementById(id)};
var box=q("exb"),ed=q("ed");if(!box||!ed)return;
var done={},hideT=null;

var st=document.createElement("style");
st.textContent="#exb video,#exb [data-a='share'],#svb{display:none!important}#exb [data-a='share']{display:none!important}"
+"#svn{position:absolute;left:14px;right:14px;top:calc(66px + env(safe-area-inset-top,0px));z-index:40;display:none}"
+"#svn .sv{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:rgba(22,25,36,.94);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 50px rgba(0,0,0,.55);animation:svin .5s cubic-bezier(.22,1,.36,1)}"
+"#svn .si{width:38px;height:38px;flex:none;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;background:rgba(255,255,255,.08)}"
+"#svn .ok .si{background:rgba(52,211,153,.2);color:#34d399}#svn .err .si{background:rgba(248,113,113,.2);color:#f87171}#svn .warn .si{background:rgba(251,191,36,.2);color:#fbbf24}"
+"#svn .busy .si:after{content:'';width:18px;height:18px;border:3px solid rgba(255,255,255,.2);border-top-color:#a78bfa;border-radius:50%;animation:svsp .8s linear infinite}"
+"#svn .st{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}#svn b{font-size:14px}#svn small{font-size:11.5px;opacity:.75;line-height:1.35}"
+"#svn .pg{height:5px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden;margin-top:4px}#svn .pg i{display:block;height:100%;background:linear-gradient(90deg,#8b6cff,#ff4f9a);width:0;transition:width .25s}"
+"#svn .x{flex:none;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:15px}"
+"@keyframes svin{from{opacity:0;transform:translateY(-16px) scale(.96)}to{opacity:1;transform:none}}@keyframes svsp{to{transform:rotate(360deg)}}";
document.head.appendChild(st);
ed.insertAdjacentHTML("beforeend",'<div id="svn"></div>');
var svn=q("svn");
function banner(state,title,sub,pct,keep){
 clearTimeout(hideT);
 var ico=state==="ok"?"✓":state==="err"?"!":state==="warn"?"!":"";
 svn.style.display="block";
 svn.innerHTML='<div class="sv '+state+'"><span class="si">'+ico+'</span><div class="st"><b>'+title+'</b><small>'+sub+'</small>'+(pct!==undefined?'<div class="pg"><i style="width:'+pct+'%"></i></div>':'')+'</div><button class="x" type="button">✕</button></div>';
 svn.querySelector(".x").onclick=function(){svn.style.display="none"};
 if(!keep&&(state==="ok"))hideT=setTimeout(function(){svn.style.display="none"},9000);
}
function rd(b){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.readAsDataURL(b)})}
function fmt(s){s=Math.round(s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function probe(url){
 return new Promise(function(res){
  var v=document.createElement("video"),fin=false;
  v.preload="metadata";v.muted=true;
  function end(x){if(fin)return;fin=true;try{v.removeAttribute("src");v.load()}catch(e){}res(x)}
  v.onloadedmetadata=function(){
   if(isFinite(v.duration)&&v.duration>0)return end(v.duration);
   v.ontimeupdate=function(){if(isFinite(v.duration)&&v.duration>0)end(v.duration)};
   try{v.currentTime=1e101}catch(e){end(0)}
  };
  v.onerror=function(){end(0)};
  setTimeout(function(){end(0)},5000);
  v.src=url;
 });
}
async function saveBlob(blob,name,onp){
 var MS=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.MediaSaver;
 if(!MS||!MS.begin)throw new Error("Gallery plugin purana hai. Step 27A dobara check karo.");
 var b=await MS.begin({name:name,mime:blob.type||"video/mp4",target:"gallery"});
 var CH=1572864,o=0;
 try{
  while(o<blob.size){
   var d64=(await rd(blob.slice(o,o+CH))).split(",")[1];
   await MS.append({id:b.id,data:d64});
   o+=CH;onp(Math.min(100,Math.round(o/blob.size*100)));
  }
  var r=await MS.finish({id:b.id});
  if(Number(r.bytes)!==blob.size)throw new Error("File adhuri likhi gayi ("+r.bytes+" / "+blob.size+" byte)");
  return r;
 }catch(e){try{await MS.abort({id:b.id})}catch(x){}throw e}
}
async function auto(url){
 done[url]=1;
 setTimeout(function(){if(window.sheet)window.sheet()},30);
 try{
  banner("busy","Gallery mein save ho raha hai","Thoda ruko, app mat chhodo",0);
  var blob=await (await fetch(url)).blob();
  var ext=/mp4/.test(blob.type)?"mp4":"webm",d=new Date();
  var name="FRAMEFLOW_"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"_"+String(d.getHours()).padStart(2,"0")+String(d.getMinutes()).padStart(2,"0")+String(d.getSeconds()).padStart(2,"0")+"."+ext;
  var pd=probe(url);
  await saveBlob(blob,name,function(p){banner("busy","Gallery mein save ho raha hai · "+p+"%","Thoda ruko, app mat chhodo",p)});
  var dur=await pd,exp=S.dur||0,mb=(blob.size/1048576).toFixed(1);
  if(dur>0&&exp>0&&dur<exp*0.85){
   banner("warn","Save hua, par video chhoti hai: "+fmt(dur)+" / "+fmt(exp),"Phone ke recorder ne beech mein rok diya. 720p · 24 fps · Normal ke saath dobara export karo.",undefined,true);
  }else{
   banner("ok","Gallery mein save ho gaya","Movies/FRAMEFLOW · "+(dur>0?fmt(dur)+" · ":"")+mb+" MB · "+ext.toUpperCase());
  }
 }catch(e){banner("err","Save nahi hua",String(e&&e.message?e.message:e),undefined,true)}
}
function check(){
 var v=box.querySelector("video");if(!v||!v.src)return;
 var u=v.src;
 if(done[u])return;
 auto(u);
}
new MutationObserver(check).observe(box,{childList:true,subtree:true});
})();
