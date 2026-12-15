(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),stage=q("stage"),mw=q("mw"),caps=q("caps"),lay=q("lay"),ph=q("phone");
var RES=[["720p",720],["1080p",1080],["2K",1440],["4K",2160]],FPSL=[24,30,60],QL=[["Normal",1],["High",1.6],["Max",2.4]];
var opt={res:1,fps:30,q:1},busy=false,cancel=false,res=null,AC=null,srcMap=new WeakMap();
var cv=null,ctx=null,tmpCv=null,S0=1,SW=1,SH=1,KS=1,BM=new Map(),FC={},FD={},GFP=null;

function say(t){var e=q("exs");if(e)e.textContent=t}
function rd(b){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.readAsDataURL(b)})}
function mime(){
 var c=["video/mp4;codecs=avc1.640028,mp4a.40.2","video/mp4;codecs=avc1,mp4a.40.2","video/mp4","video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm"];
 for(var i=0;i<c.length;i++){try{if(window.MediaRecorder&&MediaRecorder.isTypeSupported(c[i]))return c[i]}catch(e){}}
 return "";
}
function dims(){
 var sw=stage.clientWidth||300,sh=stage.clientHeight||530,ar=sw/sh,s2=RES[opt.res][1],W,H;
 if(ar<=1){W=s2;H=Math.round(s2/ar)}else{H=s2;W=Math.round(s2*ar)}
 W+=W%2;H+=H%2;return{W:W,H:H,sw:sw,sh:sh};
}
function bitrate(d){return Math.round(Math.max(2e6,Math.min(60e6,8e6*(d.W*d.H)/(1920*1080)*Math.pow(opt.fps/30,.7)*QL[opt.q][1])))}

/* ---------- canvas helpers ---------- */
function fx(s){return s.replace(/(-?[\d.]+)px/g,function(m,n){return(n*S0)+"px"})}
function addF(c,s){if(!s||s==="none")return;c.filter=(c.filter&&c.filter!=="none"?c.filter+" ":"")+fx(s)}
function xf(c,el,x,y,w,h,nf){
 var cs=getComputedStyle(el),tm=cs.transform;
 if(tm&&tm!=="none"){
  var m=new DOMMatrix(tm),o=(cs.transformOrigin||"").split(" ").map(parseFloat),ox=isNaN(o[0])?w/2:o[0],oy=isNaN(o[1])?h/2:o[1];
  c.translate(x+ox,y+oy);c.transform(m.a,m.b,m.c,m.d,m.e,m.f);c.translate(-ox,-oy);
 }else c.translate(x,y);
 var op=parseFloat(cs.opacity);if(!isNaN(op))c.globalAlpha*=op;
 if(!nf)addF(c,cs.filter);
 return cs;
}
function clipCss(c,css,w,h){
 if(!css||css==="none")return false;
 var m;c.beginPath();
 if((m=/^inset\(([^)]*)\)/.exec(css))){
  var p=m[1].split("round")[0].trim().split(/\s+/).map(parseFloat),T,R,B,L;
  if(p.length===1){T=R=B=L=p[0]}else if(p.length===2){T=B=p[0];R=L=p[1]}else if(p.length===3){T=p[0];R=L=p[1];B=p[2]}else{T=p[0];R=p[1];B=p[2];L=p[3]}
  var x=L/100*w,y=T/100*h,ww=w-x-R/100*w,hh=h-y-B/100*h,rr=/round\s*([\d.]+)%/.exec(css),r=rr?rr[1]/100*Math.min(w,h):0;
  if(r&&c.roundRect)c.roundRect(x,y,ww,hh,r);else c.rect(x,y,ww,hh);
 }else if(/^polygon\(/.test(css)){
  var re=/(-?[\d.]+)%\s+(-?[\d.]+)%/g,pt,first=true;
  while((pt=re.exec(css))){var px=pt[1]/100*w,py=pt[2]/100*h;if(first){c.moveTo(px,py);first=false}else c.lineTo(px,py)}
  c.closePath();
 }else if(/^circle\(/.test(css)){
  c.arc(w/2,h/2,Math.min(w,h)/2,0,Math.PI*2);
 }else return false;
 c.clip();return true;
}
function stops(g,css){
 var re=/(rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}|transparent)\s*(-?[\d.]+)(%|deg)?/g,m,prev=0;
 while((m=re.exec(css))){
  var p=parseFloat(m[2]);p=m[3]==="deg"?p/360:p/100;
  p=Math.max(prev,Math.min(1,p));prev=p;
  g.addColorStop(p,m[1]==="transparent"?"rgba(0,0,0,0)":m[1]);
 }
}
function maskGrad(c,css,w,h){
 var m=/^(linear|radial|conic)-gradient\((.*)\)$/.exec(css.trim());if(!m)return null;
 var body=m[2],g;
 if(m[1]==="linear"){
  var a=/(-?[\d.]+)deg/.exec(body),th=((a?parseFloat(a[1]):180)*Math.PI)/180,dx=Math.sin(th),dy=-Math.cos(th),L=Math.abs(w*dx)+Math.abs(h*dy);
  g=c.createLinearGradient(w/2-dx*L/2,h/2-dy*L/2,w/2+dx*L/2,h/2+dy*L/2);
  stops(g,body.replace(/^-?[\d.]+deg,?/,""));
 }else if(m[1]==="radial"){
  var at=/at\s+([\d.]+)%\s+([\d.]+)%/.exec(body),cx=(at?parseFloat(at[1]):50)/100*w,cy=(at?parseFloat(at[2]):50)/100*h;
  var r=Math.max(Math.hypot(cx,cy),Math.hypot(w-cx,cy),Math.hypot(cx,h-cy),Math.hypot(w-cx,h-cy))||1;
  g=c.createRadialGradient(cx,cy,0,cx,cy,r);stops(g,body.replace(/^[^,]*at[^,]*,/,""));
 }else{
  if(!c.createConicGradient)return null;
  var a2=/at\s+([\d.]+)%\s+([\d.]+)%/.exec(body);
  g=c.createConicGradient(-Math.PI/2,(a2?parseFloat(a2[1]):50)/100*w,(a2?parseFloat(a2[2]):50)/100*h);
  stops(g,body.replace(/^from[^,]*,/,"").replace(/^[^,]*at[^,]*,/,""));
 }
 return g;
}
function maskWrap(css,w,h,draw){
 var t=tmpCv.getContext("2d");
 t.setTransform(1,0,0,1,0,0);t.globalCompositeOperation="source-over";t.globalAlpha=1;t.filter="none";t.clearRect(0,0,tmpCv.width,tmpCv.height);
 t.setTransform(ctx.getTransform());t.globalAlpha=ctx.globalAlpha;t.filter=ctx.filter;
 draw(t);
 var g=maskGrad(t,css,w,h);
 if(g){t.globalAlpha=1;t.filter="none";t.globalCompositeOperation="destination-in";t.fillStyle=g;t.fillRect(0,0,w,h);t.globalCompositeOperation="source-over"}
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.filter="none";ctx.drawImage(tmpCv,0,0);ctx.restore();
}
function paintMedia(c,el,w,h,crop){
 var iw=el.videoWidth||el.naturalWidth,ih=el.videoHeight||el.naturalHeight;
 if(!iw||!ih||(el.tagName==="VIDEO"&&el.readyState<2))return;
 var cr=crop||{l:0,t:0,r:0,b:0},sx=iw*cr.l/100,sy=ih*cr.t/100,sw2=iw*(1-(cr.l+cr.r)/100),sh2=ih*(1-(cr.t+cr.b)/100);
 var fit=getComputedStyle(el).objectFit,dw,dh,k;
 if(fit==="fill"){dw=w;dh=h}else{k=fit==="contain"?Math.min(w/sw2,h/sh2):Math.max(w/sw2,h/sh2);dw=sw2*k;dh=sh2*k}
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 c.drawImage(el,sx,sy,sw2,sh2,(w-dw)/2,(h-dh)/2,dw,dh);c.restore();
}

/* ---------- main ---------- */
function drawClipEl(el,co){
 ctx.save();
 var cs=xf(ctx,el,0,0,SW,SH),mk=cs.webkitMaskImage||cs.maskImage;
 var go=function(c){paintMedia(c,el,SW,SH,co&&co.crop)};
 if(mk&&mk!=="none")maskWrap(mk,SW,SH,go);else go(ctx);
 ctx.restore();
}
function drawMain(){
 ctx.save();
 var cs=xf(ctx,mw,0,0,SW,SH);
 clipCss(ctx,cs.clipPath,SW,SH);
 var cl=FFTL.clips();
 [].filter.call(mw.children,function(e){return(e.tagName==="VIDEO"||e.tagName==="IMG")&&e.style.display!=="none"&&e.id!=="vid"&&e.id!=="bg"})
 .map(function(e){return{e:e,z:parseInt(getComputedStyle(e).zIndex)||0}})
 .sort(function(a,b){return a.z-b.z})
 .forEach(function(o){
  var co=null;for(var i=0;i<cl.length;i++)if(cl[i].el===o.e){co=cl[i];break}
  drawClipEl(o.e,co);
 });
 ctx.restore();
}

/* ---------- captions (DOM ko tasveer banakar) ---------- */
function loadGF(){
 if(GFP)return GFP;
 GFP=Promise.all([].map.call(document.querySelectorAll('link[href*="fonts.googleapis.com"]'),function(l){
  return fetch(l.href).then(function(r){return r.text()}).catch(function(){return ""});
 })).then(function(arr){
  var faces=[];
  arr.forEach(function(css){
   (css.match(/@font-face\s*{[^}]*}/g)||[]).forEach(function(f){
    var fam=/font-family:\s*'?([^';]+)'?/.exec(f),u=/url\(([^)]+)\)/.exec(f);
    if(fam&&u)faces.push({fam:fam[1].trim(),css:f,url:u[1].replace(/['"]/g,"")});
   });
  });
  return faces;
 });
 return GFP;
}
function userFonts(){
 return new Promise(function(res){
  try{
   var r=indexedDB.open("frameflow_fonts",1);
   r.onsuccess=function(){try{var g=r.result.transaction("f","readonly").objectStore("f").getAll();g.onsuccess=function(){res(g.result||[])};g.onerror=function(){res([])}}catch(e){res([])}};
   r.onerror=function(){res([])};
  }catch(e){res([])}
 });
}
async function fontCSS(fams){
 var key=fams.join("|");if(FC[key]!==undefined)return FC[key];
 var out="";
 try{
  var faces=await loadGF();
  for(var i=0;i<faces.length;i++){
   var f=faces[i];if(fams.indexOf(f.fam)<0)continue;
   if(!FD[f.url]){try{FD[f.url]=await rd(await (await fetch(f.url)).blob())}catch(e){FD[f.url]=f.url}}
   out+=f.css.split(f.url).join(FD[f.url]);
  }
  var uf=await userFonts();
  for(var j=0;j<uf.length;j++){
   if(fams.indexOf(uf[j].name)<0)continue;
   out+="@font-face{font-family:'"+uf[j].name+"';src:url("+await rd(new Blob([uf[j].buf]))+")}";
  }
 }catch(e){}
 FC[key]=out;return out;
}
function famsOf(el){
 var s={};
 (function r(e){
  getComputedStyle(e).fontFamily.split(",").forEach(function(f){s[f.trim().replace(/^['"]|['"]$/g,"")]=1});
  [].forEach.call(e.children,r);
 })(el);
 return Object.keys(s);
}
function inl(s,d,root){
 var cs=getComputedStyle(s),t="";
 for(var i=0;i<cs.length;i++){
  var p=cs[i];
  if(/^(animation|transition|will-change|cursor|pointer-events|user-select|-webkit-user-select|-webkit-tap)/.test(p))continue;
  if(root&&/^(transform|opacity|margin|position|left|top|right|bottom)/.test(p))continue;
  t+=p+":"+cs.getPropertyValue(p)+";";
 }
 d.setAttribute("style",t);
 for(var k=0;k<s.children.length;k++)inl(s.children[k],d.children[k],false);
}
function raster(inn,iw,ih,key){
 var P=48,b={ready:false,P:P};
 BM.set(key,b);
 if(BM.size>80){BM.delete(BM.keys().next().value)}
 var fams=famsOf(inn),cl=inn.cloneNode(true);
 inl(inn,cl,true);
 fontCSS(fams).then(function(fc){
  var W2=iw+2*P,H2=ih+2*P,wrap=document.createElement("div");
  wrap.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
  wrap.setAttribute("style","position:relative;width:"+W2+"px;height:"+H2+"px;overflow:visible");
  cl.style.position="absolute";cl.style.left=P+"px";cl.style.top=P+"px";cl.style.margin="0";cl.style.animation="none";cl.style.transform="none";cl.style.opacity="1";
  wrap.appendChild(cl);
  var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+(W2*KS)+'" height="'+(H2*KS)+'" viewBox="0 0 '+W2+' '+H2+'"><style>'+fc.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</style><foreignObject x="0" y="0" width="'+W2+'" height="'+H2+'">'+new XMLSerializer().serializeToString(wrap)+'</foreignObject></svg>';
  var im=new Image();
  im.onload=function(){b.img=im;b.W=W2;b.H=H2;b.ready=true};
  im.onerror=function(){b.fail=true};
  im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
 });
}
function drawCaps(sr){
 var ws=caps.querySelectorAll(".w");
 for(var n=0;n<ws.length;n++){
  var w=ws[n],ln=w.parentNode;
  if(ln.style.display==="none")continue;
  var op=parseFloat(getComputedStyle(w).opacity);if(!(op>.01))continue;
  var inn=w.firstChild;if(!inn||!inn.offsetWidth)continue;
  var r=w.getBoundingClientRect(),iw=inn.offsetWidth,ih=inn.offsetHeight,ix=r.left-sr.left+(r.width-iw)/2,iy=r.top-sr.top+(r.height-ih)/2;
  var key=inn.textContent+"|"+inn.style.cssText.replace(/animation[^;]*;?/g,"")+"|"+inn.className+"|"+(w.classList.contains("on")?1:0)+"|"+caps.className+"|"+iw+"x"+ih;
  var b=BM.get(key);
  if(!b){raster(inn,iw,ih,key);continue}
  if(!b.ready)continue;
  ctx.save();ctx.globalAlpha*=op;
  xf(ctx,inn,ix,iy,iw,ih,true);
  ctx.drawImage(b.img,-b.P,-b.P,b.W,b.H);
  ctx.restore();
 }
}

/* ---------- layers ---------- */
function drawText(m,cs,w,h){
 ctx.font=cs.fontStyle+" "+cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
 ctx.fillStyle=cs.color;ctx.textAlign="center";ctx.textBaseline="middle";
 var sh=/(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/.exec(cs.textShadow||"");
 if(sh){ctx.shadowColor=sh[1];ctx.shadowOffsetX=sh[2]*S0;ctx.shadowOffsetY=sh[3]*S0;ctx.shadowBlur=sh[4]*S0}
 ctx.fillText(m.textContent,w/2,h/2);
}
function drawLayers(){
 var els=lay.querySelectorAll(".ly");
 for(var n=0;n<els.length;n++){
  var el=els[n];if(el.style.display==="none")continue;
  var c=el.firstChild,m=c&&c.firstChild;if(!m)continue;
  ctx.save();
  var cs=xf(ctx,el,el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight);
  var bm=cs.mixBlendMode;if(bm&&bm!=="normal")ctx.globalCompositeOperation=bm;
  var cc=xf(ctx,c,0,0,c.offsetWidth,c.offsetHeight);
  clipCss(ctx,cc.clipPath,c.offsetWidth,c.offsetHeight);
  var w=m.offsetWidth,h=m.offsetHeight,ms=xf(ctx,m,m.offsetLeft,m.offsetTop,w,h);
  clipCss(ctx,ms.clipPath,w,h);
  if(m.tagName==="DIV")drawText(m,ms,w,h);else paintMedia(ctx,m,w,h,null);
  ctx.restore();
 }
}
function frame(){
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.filter="none";ctx.shadowColor="transparent";
 var bg=getComputedStyle(stage).backgroundColor;
 ctx.fillStyle=(bg&&bg!=="rgba(0, 0, 0, 0)")?bg:"#000";ctx.fillRect(0,0,cv.width,cv.height);
 ctx.setTransform(S0,0,0,cv.height/SH,0,0);
 var sr=stage.getBoundingClientRect();
 try{drawMain()}catch(e){}
 try{drawCaps(sr)}catch(e){}
 try{drawLayers()}catch(e){}
}

/* ---------- awaaz ---------- */
function audioStream(){
 var Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return null;
 if(!AC)AC=new Ctx();
 try{AC.resume()}catch(e){}
 var d=AC.createMediaStreamDestination(),els=[],conn=[];
 FFTL.clips().forEach(function(c){if(c.type==="vid")els.push(c.el)});
 if(S.aud)els.push(S.aud);
 els.forEach(function(el){
  var s=srcMap.get(el);
  if(!s){try{s=AC.createMediaElementSource(el);s.connect(AC.destination);srcMap.set(el,s)}catch(e){return}}
  try{s.connect(d);conn.push(s)}catch(e){}
 });
 return{d:d,conn:conn};
}

/* ---------- UI ---------- */
ph.insertAdjacentHTML("beforeend",'<div id="exo" style="position:absolute;inset:0;background:rgba(0,0,0,.93);z-index:30;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:30px;text-align:center"><div id="exm" style="font-size:14px"></div><div style="width:100%;height:10px;background:#333;border-radius:6px;overflow:hidden"><div id="exp" style="height:100%;width:0;background:#ff4f81"></div></div><div style="font-size:11px;opacity:.7">Screen on rakho aur app mat chhodo</div><button class="exp" id="exc">✕ Cancel</button></div>');
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-exp" style="height:66%"><div class="sh">Export<button onclick="sheet()">✕</button></div><div class="sb" id="exb"></div></div>');
function bex(){
 var d=dims(),mt=mime(),dur=S.dur||0,mb=Math.round(bitrate(d)/8*dur/1048576);
 var h='<div class="lbl" style="color:#ffd24a">Output: '+d.W+' × '+d.H+' · '+opt.fps+' fps · '+(mt?mt.split(";")[0].replace("video/",""):"support nahi")+'</div>';
 h+='<div class="lbl">Resolution</div><div class="chips">'+RES.map(function(r,i){return '<button class="chip'+(i===opt.res?" on":"")+'" data-r="'+i+'">'+r[0]+'</button>'}).join("")+'</div>';
 h+='<div class="lbl">Frame rate</div><div class="chips">'+FPSL.map(function(f){return '<button class="chip'+(f===opt.fps?" on":"")+'" data-f="'+f+'">'+f+' fps</button>'}).join("")+'</div>';
 h+='<div class="lbl">Quality</div><div class="chips">'+QL.map(function(x,i){return '<button class="chip'+(i===opt.q?" on":"")+'" data-q="'+i+'">'+x[0]+'</button>'}).join("")+'</div>';
 h+='<div class="lbl">Lagbhag size: '+mb+' MB. Export mein video jitna hi samay lagta hai ('+Math.round(dur)+' second).'+(opt.res>=2?' 2K/4K bahut bhaari hai, kai phone par atak sakta hai ya fail ho sakta hai.':'')+'</div>';
 h+='<button class="exp" id="exg" style="width:100%;margin:8px 0">🚀 Export shuru karo</button><div class="lbl" id="exs" style="color:#ffd24a"></div>';
 if(res)h+='<div class="lbl" style="margin-top:10px">Pichla export taiyaar ('+Math.round(res.blob.size/1048576)+' MB)</div><video controls playsinline src="'+res.url+'" style="width:100%;max-height:220px;background:#000;border-radius:10px"></video><div class="chips" style="margin-top:8px"><button class="chip on" data-a="share">📤 Share / Save</button></div>';
 q("exb").innerHTML=h;
}
q("exb").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var d=b.dataset;
 if(d.r!==undefined){opt.res=+d.r;bex()}
 else if(d.f){opt.fps=+d.f;bex()}
 else if(d.q!==undefined){opt.q=+d.q;bex()}
 else if(d.a==="share")share();
 else if(b.id==="exg")start();
});
q("exc").onclick=function(){cancel=true};
var tb=ed.querySelector(".top .exp");
if(tb)tb.onclick=function(){window.sheet("exp")};
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="exp")bex()};

/* ---------- export chalao ---------- */
async function start(){
 if(busy)return;
 var cl=FFTL.clips&&FFTL.clips();
 if(!cl||!cl.length)return say("Pehle timeline mein clip jodo.");
 var mt=mime();if(!mt)return say("Is phone par video record nahi ho sakta.");
 var d=dims();SW=d.sw;SH=d.sh;
 cv=document.createElement("canvas");cv.width=d.W;cv.height=d.H;ctx=cv.getContext("2d");
 tmpCv=document.createElement("canvas");tmpCv.width=d.W;tmpCv.height=d.H;
 ctx.imageSmoothingQuality="high";S0=d.W/d.sw;KS=Math.min(3,S0);BM.clear();
 busy=true;cancel=false;
 if(res){try{URL.revokeObjectURL(res.url)}catch(e){}res=null}
 window.sheet();
 q("exo").style.display="flex";q("exp").style.width="0";q("exm").textContent="Taiyaari ho rahi hai...";
 var au=null,rec=null,wl=null,err="";
 try{
  au=audioStream();
  var stream=cv.captureStream(opt.fps);
  if(au)au.d.stream.getAudioTracks().forEach(function(t){stream.addTrack(t)});
  var chunks=[];
  rec=new MediaRecorder(stream,{mimeType:mt,videoBitsPerSecond:bitrate(d),audioBitsPerSecond:128000});
  rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
  var stopped=new Promise(function(r){rec.onstop=r});
  try{wl=await navigator.wakeLock.request("screen")}catch(e){}
  FFTL.pause();seekTo(0);
  await new Promise(function(r){setTimeout(r,700)});
  frame();rec.start(1000);
  window.togglePlay();
  await new Promise(function(done){
   var last=0,t0=performance.now();
   (function f(now){
    if(document.hidden){cancel=true;err="App background mein gaya, export cancel ho gaya."}
    if(cancel){done();return}
    if(now-last>=1000/opt.fps-4){last=now;frame()}
    var p=Math.min(1,curT()/(S.dur||1));
    q("exp").style.width=(p*100)+"%";
    q("exm").textContent="Export ho raha hai "+Math.round(p*100)+"% · "+d.W+"×"+d.H+" · "+opt.fps+" fps";
    if(!S.play&&curT()>=(S.dur||0)-.05){frame();done();return}
    if(!S.play&&performance.now()-t0>3000&&curT()<.05){err="Video chal nahi paya. Dobara try karo.";cancel=true;done();return}
    window.requestAnimationFrame(f);
   })(performance.now());
  });
  FFTL.pause();
  await new Promise(function(r){setTimeout(r,400)});
  try{rec.stop()}catch(e){}
  await stopped;
  if(!cancel){
   var blob=new Blob(chunks,{type:mt.split(";")[0]});
   if(!blob.size)err="Khaali file bani. Kam resolution try karo.";
   else{
    var ext=mt.indexOf("mp4")>-1?"mp4":"webm";
    res={blob:blob,url:URL.createObjectURL(blob),ext:ext,name:"FRAMEFLOW_"+Date.now()+"."+ext};
   }
  }
 }catch(e){err="Export fail: "+(e&&e.message?e.message:e)+". Kam resolution try karo."}
 try{if(rec&&rec.state!=="inactive")rec.stop()}catch(e){}
 if(au)au.conn.forEach(function(s){try{s.disconnect(au.d)}catch(e){}});
 try{if(wl)wl.release()}catch(e){}
 q("exo").style.display="none";
 busy=false;
 window.sheet("exp");
 say(err||(cancel?"Cancel kiya.":"Ho gaya! Neeche dekho aur Share / Save dabao."));
}
async function share(){
 if(!res)return;
 var P=window.Capacitor&&Capacitor.Plugins,FS=P&&P.Filesystem,SHR=P&&P.Share;
 if(!FS||!SHR){
  var a=document.createElement("a");a.href=res.url;a.download=res.name;document.body.appendChild(a);a.click();a.remove();
  return say("Share plugin nahi mila (Step 25A check karo). Download try kiya.");
 }
 try{
  say("File taiyaar ho rahi hai...");
  var o=0,first=true,CH=3*1024*1024;
  while(o<res.blob.size){
   var d64=(await rd(res.blob.slice(o,o+CH))).split(",")[1];
   if(first){await FS.writeFile({path:res.name,directory:"CACHE",data:d64,recursive:true});first=false}
   else await FS.appendFile({path:res.name,directory:"CACHE",data:d64});
   o+=CH;
  }
  var u=await FS.getUri({path:res.name,directory:"CACHE"});
  await SHR.share({title:"FRAMEFLOW video",files:[u.uri]});
  say("Share sheet khul gaya.");
 }catch(e){say("Share nahi hua: "+(e&&e.message?e.message:e))}
}
})();
