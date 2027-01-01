(function(){
if(window.FFV2T)return;window.FFV2T=1;
function el(t,css,txt){var e=document.createElement(t);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e}
function b64(blob){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result.split(",")[1])};r.onerror=no;r.readAsDataURL(blob)})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function start(save){
 var ed=save.parentNode,box=ed.parentNode,cv=ed.querySelector("canvas"),play=ed.children[1],bar=ed.children[2];
 var media=box.querySelectorAll(":scope>input[type=file]")[1],busy=false;
 var btn=el("button","width:100%;min-height:48px;border:0;border-radius:14px;background:#ff8a00;color:#111;font-weight:800;margin:5px 0","⚡ Tez save (1080p)");
 ed.insertBefore(btn,save);
 var pan=el("div","position:fixed;left:0;right:0;bottom:0;z-index:9100;background:#0a0c12;color:#fff;padding:18px;text-align:center;font-family:sans-serif;display:none");
 var big=el("div","font-size:44px;font-weight:800;color:#ffd60a"),note=el("div","font-size:15px;margin-top:6px"),okb=el("button","margin-top:12px;min-width:140px;min-height:46px;border:0;border-radius:12px;background:#5ee0c1;color:#0b2a23;font-weight:700","Theek hai");
 pan.appendChild(big);pan.appendChild(note);pan.appendChild(okb);document.body.appendChild(pan);
 okb.onclick=function(){pan.style.display="none"};
 function show(p,t,done){pan.style.display="block";big.textContent=p;note.textContent=t;okb.style.display=done?"inline-block":"none"}
 function rewind(){bar.value=0;bar.dispatchEvent(new Event("input"))}

 btn.onclick=async function(){
  if(busy)return;
  var P=window.Capacitor&&window.Capacitor.Plugins,X=P&&P.FastExport,F=P&&P.Filesystem;
  if(!X||!F||!window.MediaRecorder||!cv.captureStream)return show("✕","Is phone par tez save nahi chalega. Purana save button use karo.",true);
  busy=true;var lock=null,rec=null;
  var dir={directory:"CACHE"};
  async function write(path,blob){
   var CH=3*1024*1024;
   for(var o=0;o<blob.size;o+=CH){
    var d=await b64(blob.slice(o,o+CH));
    if(o)await F.appendFile({path:path,data:d,directory:"CACHE"});
    else await F.writeFile({path:path,data:d,directory:"CACHE",recursive:true});
   }
  }
  async function clean(){try{await F.rmdir({path:"ffx/v2q",recursive:true,directory:dir.directory})}catch(e){}}
  try{
   var song=media.files[0],dur=+bar.max;
   if(!song||!dur)throw new Error("Pehle captions banao.");
   try{lock=await navigator.wakeLock.request("screen")}catch(e){}
   await clean();
   var type=["video/mp4;codecs=avc1","video/mp4","video/webm;codecs=h264","video/webm;codecs=vp8","video/webm"].find(function(t){return MediaRecorder.isTypeSupported(t)});
   var parts=[];
   rewind();
   rec=new MediaRecorder(cv.captureStream(30),{mimeType:type,videoBitsPerSecond:12000000});
   rec.ondataavailable=function(e){if(e.data.size)parts.push(e.data)};
   var stopped=new Promise(function(ok,no){rec.onstop=ok;rec.onerror=function(){no(new Error("Recording ruk gayi."))}});
   play.click();
   var wait=0;
   while(+bar.value<=0){if(++wait>100)throw new Error("Preview play nahi hua.");await sleep(30)}
   rec.start(1000);
   var t0=Date.now();
   while(+bar.value<dur-.15&&(Date.now()-t0)/1000<dur+1){
    if(document.hidden)throw new Error("App band ya chhoti hui. Dobara karo.");
    show(Math.min(99,Math.round(+bar.value/dur*100))+"%","Step 1/2: record ho rahi hai. Screen mat chhuo.");
    await sleep(200);
   }
   rec.stop();await stopped;rewind();
   show("…","Step 2/2: video file ban rahi hai.");
   var vid="v2q/video."+(type.indexOf("mp4")>-1?"mp4":"webm");
   var ext=(song.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,""),aud="v2q/audio."+ext;
   await write("ffx/"+vid,new Blob(parts,{type:type}));
   await write("ffx/"+aud,song);
   await X.start({width:1080,height:1920,bitrate:10000000,cover:true,name:"aivideo2_"+Date.now()+".mp4",items:[{file:vid,type:"video",vol:0}],music:{file:aud,volume:1},overlays:[],totalMs:Math.round(dur*1000)});
   for(;;){
    await sleep(800);
    var st=await X.status();
    if(st.state==="done")break;
    if(st.state!=="running")throw new Error(st.error||"Export ruk gaya.");
    show((st.progress||0)+"%","Step 2/2: video file ban rahi hai.");
   }
   show("✓","Ho gaya! Video Movies/FRAMEFLOW folder me hai.",true);
   await clean();
  }catch(e){
   if(rec&&rec.state!=="inactive")rec.stop();
   rewind();
   show("✕","Error: "+(e&&e.message?e.message:e),true);
  }
  if(lock)try{lock.release()}catch(e){}
  busy=false;
 };
}
var wait=setInterval(function(){
 var s=Array.from(document.querySelectorAll("button")).find(function(b){return b.textContent==="⬇ Video save karo"});
 if(s){clearInterval(wait);start(s)}
},500);
})();
