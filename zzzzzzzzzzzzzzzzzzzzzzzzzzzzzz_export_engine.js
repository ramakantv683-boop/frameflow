(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),stage=q("stage"),mw=q("mw"),caps=q("caps"),lay=q("lay");
if(!ed||!stage||!mw||!caps||!lay)return;
var RES=[["720p",720],["1080p",1080],["2K",1440],["4K",2160]],FPSL=[24,30,60],QL=[["Normal",1],["High",1.6],["Max",2.4]];
var SR=44100,opt={res:1,fps:30,q:1},busy=false,cancelF=false;
var cv=null,ctx=null,tmpCv=null,S0=1,SW=1,SH=1,KS=1,SIMPLE=false,pend=0,wl=null;
var BM=new Map(),FC={},FD={},GFP=null;

function VE(){var P=window.Capacitor&&window.Capacitor.Plugins;return P&&P.VideoExporter}
function rd(b){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.readAsDataURL(b)})}
function b64(u8){var s="",CH=0x8000;for(var i=0;i<u8.length;i+=CH)s+=String.fromCharCode.apply(null,u8.subarray(i,i+CH));return btoa(s)}
function raf(){return new Promise(function(r){requestAnimationFrame(function(){r()})})}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
function dims(){
 var sw=stage.clientWidth||300,sh=stage.clientHeight||530,ar=sw/sh,s2=RES[opt.res][1],W,H;
 if(ar<=1){W=s2;H=Math.round(s2/ar)}else{H=s2;W=Math.round(s2*ar)}
 W+=W%2;H+=H%2;return{W:W,H:H,sw:sw,sh:sh};
}
function bitrate(d){return Math.round(Math.max(2e6,Math.min(60e6,8e6*(d.W*d.H)/(1920*1080)*Math.pow(opt.fps/30,.7)*QL[opt.q][1])))}

/* ================= drawing helpers ================= */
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

/* ---------- captions ---------- */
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
 BM.set(key,b);pend++;
 if(BM.size>80)BM.delete(BM.keys().next().value);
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
  im.onload=function(){b.img=im;b.W=W2;b.H=H2;b.ready=true;pend--};
  im.onerror=function(){b.fail=true;pend--};
  im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
 }).catch(function(){b.fail=true;pend--});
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
function px(v){var n=parseFloat(v);return isNaN(n)?0:n}
function drawCapsSimple(sr){
 var ws=caps.querySelectorAll(".w");
 for(var n=0;n<ws.length;n++){
  var w=ws[n],ln=w.parentNode;if(ln.style.display==="none")continue;
  var op=parseFloat(getComputedStyle(w).opacity);if(!(op>.01))continue;
  var inn=w.firstChild;if(!inn||!inn.offsetWidth)continue;
  var ci=getComputedStyle(inn),r=w.getBoundingClientRect(),iw=inn.offsetWidth,ih=inn.offsetHeight,ix=r.left-sr.left+(r.width-iw)/2,iy=r.top-sr.top+(r.height-ih)/2;
  var tx="";for(var k=0;k<inn.childNodes.length;k++)if(inn.childNodes[k].nodeType===3)tx+=inn.childNodes[k].nodeValue;
  var tt=ci.textTransform;if(tt==="uppercase")tx=tx.toUpperCase();else if(tt==="lowercase")tx=tx.toLowerCase();
  ctx.save();ctx.globalAlpha*=op;
  xf(ctx,inn,ix,iy,iw,ih,true);
  var bgc=ci.backgroundColor;
  if(bgc&&bgc!=="rgba(0, 0, 0, 0)"&&bgc!=="transparent"){
   ctx.fillStyle=bgc;ctx.beginPath();var rr=Math.min(px(ci.borderTopLeftRadius),ih/2);
   if(ctx.roundRect)ctx.roundRect(0,0,iw,ih,rr);else ctx.rect(0,0,iw,ih);ctx.fill();
  }
  ctx.font=ci.fontStyle+" "+ci.fontWeight+" "+ci.fontSize+" "+ci.fontFamily;
  try{ctx.letterSpacing=ci.letterSpacing==="normal"?"0px":ci.letterSpacing}catch(e){}
  ctx.textAlign="center";ctx.textBaseline="middle";
  var cx=iw/2,cy=ih/2,sh=/(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/.exec(ci.textShadow||"");
  var sw=px(ci.webkitTextStrokeWidth),fill=ci.webkitTextFillColor||ci.color,clear=/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)|transparent/.test(fill);
  if(clear&&!sw)fill="#ffffff";
  if(sh){ctx.shadowColor=sh[1];ctx.shadowOffsetX=sh[2]*S0;ctx.shadowOffsetY=sh[3]*S0;ctx.shadowBlur=sh[4]*S0}
  if(sw){ctx.lineJoin="round";ctx.lineWidth=sw*2;ctx.strokeStyle=ci.webkitTextStrokeColor;ctx.strokeText(tx,cx,cy);ctx.shadowColor="transparent"}
  if(!clear||!sw){ctx.fillStyle=fill;ctx.fillText(tx,cx,cy)}
  ctx.restore();
 }
}
function testTaint(){
 return new Promise(function(res){
  try{
   var im=new Image(),c=document.createElement("canvas");c.width=8;c.height=8;
   im.onload=function(){try{var x=c.getContext("2d");x.drawImage(im,0,0);c.toBlob(function(b){res(!b)},"image/jpeg",.5);x.getImageData(0,0,1,1)}catch(e){res(true)}};
   im.onerror=function(){res(true)};
   im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><foreignObject width="8" height="8"><div xmlns="http://www.w3.org/1999/xhtml">A</div></foreignObject></svg>');
  }catch(e){res(true)}
 });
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
 ctx.setTransform(cv.width/SW,0,0,cv.height/SH,0,0);
 var sr=stage.getBoundingClientRect();
 try{drawMain()}catch(e){}
 try{if(SIMPLE)drawCapsSimple(sr);else drawCaps(sr)}catch(e){}
 try{drawLayers()}catch(e){}
}

/* ================= offline engine ================= */
function seekEl(v,time){
 return new Promise(function(res){
  if(!isFinite(time))return res();
  var d=v.duration;if(isFinite(d))time=Math.max(0,Math.min(d-.02,time));
  try{v.pause()}catch(e){}
  if(Math.abs(v.currentTime-time)<.002&&!v.seeking)return res();
  var done=false,to=setTimeout(fin,4000);
  function fin(){if(done)return;done=true;clearTimeout(to);v.removeEventListener("seeked",fin);res()}
  v.addEventListener("seeked",fin);
  v.currentTime=time;
 });
}
function wordOf(o){var p=o.dataset.id.split("-");return S.lines[+p[0]]&&S.lines[+p[0]][+p[1]]}
function fixAnims(t){
 document.getAnimations().forEach(function(a){
  var tg=a.effect&&a.effect.target;if(!tg)return;
  var ms=null;
  if(tg===mw)ms=t*1000;
  else if(caps.contains(tg)){var o=tg.closest&&tg.closest(".w"),w=o&&wordOf(o);ms=Math.max(0,(t-(w&&w.ts!==undefined?w.ts:t-1))*1000)}
  else if(lay.contains(tg))ms=t*1000;
  if(ms!==null){try{a.pause();a.currentTime=ms}catch(e){}}
 });
}
function compose(t){
 var pl=S.play;S.play=true;
 try{window.mark()}catch(e){}
 S.play=pl;
 [].forEach.call(caps.querySelectorAll(".w"),function(o){
  var w=wordOf(o);
  if(w&&w.tx)o.style.opacity=(+o.dataset.n<=S.act)?"1":"0";
 });
 fixAnims(t);
 frame();
}
async function renderAt(t){
 FFTL.setT(t);
 await raf();await raf();
 var jobs=[];
 FFTL.clips().forEach(function(c){
  if(c.type==="vid"&&c.el.style.display!=="none")jobs.push(seekEl(c.el,c.in+(t-c.start)));
 });
 var LTm=FFTL.LT?FFTL.LT():{};
 [].forEach.call(lay.querySelectorAll(".ly video"),function(v){
  var ly=v.closest(".ly"),lt=LTm[ly.dataset.id]||{s:0},d=v.duration;
  jobs.push(seekEl(v,isFinite(d)&&d>0?(((t-lt.s)%d)+d)%d:0));
 });
 await Promise.all(jobs);
 await raf();
 compose(t);
 if(pend>0){
  var t0=performance.now();
  while(pend>0&&performance.now()-t0<2500)await new Promise(function(r){setTimeout(r,40)});
  compose(t);
 }
}
function jpeg(){return new Promise(function(res,rej){cv.toBlob(function(b){b?res(b):rej(new Error("frame JPEG nahi bana"))},"image/jpeg",0.92)})}
async function frameData(){
 var b;
 try{b=await jpeg()}catch(e){
  if(SIMPLE)throw e;
  SIMPLE=true;frame();b=await jpeg();
 }
 return (await rd(b)).split(",")[1];
}

/* ---------- awaaz ---------- */
async function mixAudio(total){
 var Oc=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!Oc)return null;
 var N=Math.min(Math.ceil(total*SR),SR*900);
 var oc=new Oc(2,N,SR),cache=new Map(),any=false,cs=FFTL.clips();
 for(var i=0;i<cs.length;i++){
  var c=cs[i];if(c.type!=="vid")continue;
  var buf=cache.get(c.blob);
  if(buf===undefined){try{buf=await oc.decodeAudioData(await c.blob.arrayBuffer())}catch(e){buf=null}cache.set(c.blob,buf)}
  if(!buf)continue;
  var off=Math.max(0,c.in),dur=Math.min(c.out-c.in,Math.max(0,buf.duration-off));
  if(dur<=0)continue;
  var s=oc.createBufferSource();s.buffer=buf;s.connect(oc.destination);s.start(c.start,off,dur);any=true;
 }
 if(S.aud&&S.aud.src){
  try{
   var mb=await oc.decodeAudioData(await (await fetch(S.aud.src)).arrayBuffer());
   var ms=oc.createBufferSource();ms.buffer=mb;ms.loop=true;ms.connect(oc.destination);ms.start(0);any=true;
  }catch(e){}
 }
 if(!any)return null;
 var out=await oc.startRendering();
 return{L:out.getChannelData(0),R:out.getChannelData(1)};
}
async function sendAudio(au,ve){
 var CH=SR*2;
 for(var o=0;o<au.L.length;o+=CH){
  if(cancelF)return;
  var n=Math.min(CH,au.L.length-o),i16=new Int16Array(n*2);
  for(var k=0;k<n;k++){
   var a=Math.max(-1,Math.min(1,au.L[o+k])),b=Math.max(-1,Math.min(1,au.R[o+k]));
   i16[2*k]=a<0?a*32768:a*32767;i16[2*k+1]=b<0?b*32768:b*32767;
  }
  await ve.audio({data:b64(new Uint8Array(i16.buffer))});
 }
}

/* ================= UI ================= */
var st=document.createElement("style");
st.textContent="#xov{position:fixed;inset:0;background:rgba(5,6,10,.97);z-index:90;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:32px;text-align:center;color:#fff}"
+"#xov .pb{width:100%;max-width:340px;height:10px;border-radius:8px;background:rgba(255,255,255,.12);overflow:hidden}#xov .pb i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8b6cff,#ff4f9a);transition:width .2s}"
+"#xov b{font-size:18px}#xov small{font-size:12px;opacity:.7;line-height:1.5}"
+"#xbn{position:fixed;left:14px;right:14px;top:calc(14px + env(safe-area-inset-top,0px));z-index:95;display:none}"
+"#xbn .bx{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:rgba(22,25,36,.96);border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 50px rgba(0,0,0,.55);color:#fff}"
+"#xbn .si{width:38px;height:38px;flex:none;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;background:rgba(255,255,255,.08)}"
+"#xbn .ok .si{background:rgba(52,211,153,.2);color:#34d399}#xbn .err .si{background:rgba(248,113,113,.2);color:#f87171}#xbn .warn .si{background:rgba(251,191,36,.2);color:#fbbf24}"
+"#xbn .st{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}#xbn b{font-size:14px}#xbn small{font-size:11.5px;opacity:.75;line-height:1.35}"
+"#xbn .x{flex:none;width:30px;height:30px;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:15px}";
document.head.appendChild(st);
document.body.insertAdjacentHTML("beforeend",'<div id="xov"><b id="xm">Taiyaari...</b><div class="pb"><i id="xp"></i></div><small id="xd"></small><small>Screen on rakho. Export frame-by-frame banta hai, isliye video poori lambai ki banegi.</small><button type="button" class="exp" id="xc" style="padding:10px 22px">✕ Cancel</button></div><div id="xbn"></div>');
var hideT=null;
function banner(state,title,sub,keep){
 clearTimeout(hideT);
 var b=q("xbn");b.style.display="block";
 b.innerHTML='<div class="bx '+state+'"><span class="si">'+(state==="ok"?"✓":"!")+'</span><div class="st"><b>'+title+'</b><small>'+sub+'</small></div><button class="x" type="button">✕</button></div>';
 b.querySelector(".x").onclick=function(){b.style.display="none"};
 if(!keep&&state==="ok")hideT=setTimeout(function(){b.style.display="none"},10000);
}
ed.insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-xp" style="height:62%"><div class="sh"><span>Export</span><button type="button" onclick="sheet()">✕</button></div><div class="sb" id="xpb"></div></div>');
function bxp(){
 var d=dims(),dur=S.dur||0,mb=Math.round(bitrate(d)/8*dur/1048576);
 var h='<div class="lbl" style="color:#ffd24a">Output: '+d.W+' × '+d.H+' · '+opt.fps+' fps · MP4 (H.264 + AAC)</div>';
 h+='<div class="lbl">Resolution</div><div class="chips">'+RES.map(function(r,i){return '<button class="chip'+(i===opt.res?" on":"")+'" data-r="'+i+'">'+r[0]+'</button>'}).join("")+'</div>';
 h+='<div class="lbl">Frame rate</div><div class="chips">'+FPSL.map(function(f){return '<button class="chip'+(f===opt.fps?" on":"")+'" data-f="'+f+'">'+f+' fps</button>'}).join("")+'</div>';
 h+='<div class="lbl">Quality</div><div class="chips">'+QL.map(function(x,i){return '<button class="chip'+(i===opt.q?" on":"")+'" data-q="'+i+'">'+x[0]+'</button>'}).join("")+'</div>';
 h+='<div class="lbl">Lagbhag size: '+mb+' MB · Video: '+fmt(dur)+'. Export hone par video seedha Gallery ke Movies/FRAMEFLOW album mein save hoti hai.'+(opt.res>=2?' 2K/4K mein bahut zyada samay lagta hai aur kai phone par fail ho sakta hai.':'')+'</div>';
 h+='<button class="exp" id="xg" style="width:100%;margin:10px 0">Export shuru karo</button><div class="lbl" id="xs" style="color:#ffd24a"></div>';
 q("xpb").innerHTML=h;
}
q("xpb").addEventListener("click",function(e){
 var b=e.target.closest("button");if(!b)return;
 var d=b.dataset;
 if(d.r!==undefined){opt.res=+d.r;bxp()}
 else if(d.f){opt.fps=+d.f;bxp()}
 else if(d.q!==undefined){opt.q=+d.q;bxp()}
 else if(b.id==="xg")start();
});
q("xc").onclick=function(){cancelF=true;q("xm").textContent="Cancel ho raha hai..."};
var tb=ed.querySelector(".top .exp");
if(tb)tb.onclick=function(){window.sheet("xp")};
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="xp")bxp()};
function say(t){var e=q("xs");if(e)e.textContent=t}

/* ================= export chalao ================= */
async function start(){
 if(busy)return;
 var ve=VE();
 if(!ve||!ve.begin)return say("Export engine nahi mila. Naya APK banao (Step 29B, 29C, 29D check karo).");
 var cl=FFTL.clips&&FFTL.clips();
 if(!cl||!cl.length)return say("Pehle timeline mein clip jodo.");
 if(!FFTL.setT)return say("build.yml purana hai (Step 29D).");
 busy=true;cancelF=false;
 window.sheet();
 try{FFTL.pause()}catch(e){}
 S.picked.clear();render();
 var d=dims();SW=d.sw;SH=d.sh;
 cv=document.createElement("canvas");cv.width=d.W;cv.height=d.H;ctx=cv.getContext("2d");
 tmpCv=document.createElement("canvas");tmpCv.width=d.W;tmpCv.height=d.H;
 ctx.imageSmoothingQuality="high";S0=d.W/d.sw;KS=Math.min(3,S0);BM.clear();pend=0;
 q("xov").style.display="flex";q("xp").style.width="0";q("xd").textContent="";
 var total=S.dur||1,fps=opt.fps,N=Math.max(1,Math.round(total*fps)),began=false,ok=false,res=null,err="",hadAudio=false;
 try{
  try{wl=await navigator.wakeLock.request("screen")}catch(e){}
  SIMPLE=await testTaint();
  q("xm").textContent="Awaaz taiyaar ho rahi hai...";
  var au=null;
  try{au=await mixAudio(total)}catch(e){au=null}
  hadAudio=!!au;
  var name="FRAMEFLOW_"+new Date().toISOString().replace(/[-:T]/g,"").slice(0,14)+".mp4";
  await ve.begin({width:d.W,height:d.H,fps:fps,bitrate:bitrate(d),audio:!!au,name:name});
  began=true;
  if(au){q("xm").textContent="Awaaz encode ho rahi hai...";await sendAudio(au,ve)}
  au=null;
  var t0=performance.now(),inflight=null;
  for(var i=0;i<N&&!cancelF;i++){
   await renderAt(i/fps);
   var data=await frameData();
   if(inflight)await inflight;
   inflight=ve.frame({data:data,index:i});
   var p=(i+1)/N,el=(performance.now()-t0)/1000,eta=el/p-el;
   q("xp").style.width=(p*100)+"%";
   q("xm").textContent="Export ho raha hai "+Math.round(p*100)+"%";
   q("xd").textContent="Frame "+(i+1)+" / "+N+" · "+d.W+"×"+d.H+" · beet gaya "+fmt(el)+" · baaki lagbhag "+fmt(eta);
  }
  if(inflight)await inflight;
  if(!cancelF){
   q("xm").textContent="Video band ho rahi hai...";q("xd").textContent="Gallery mein likha ja raha hai";
   res=await ve.finish();ok=true;
  }
 }catch(e){err=(e&&e.message)?e.message:String(e)}
 if(!ok&&began){try{await ve.abort()}catch(e){}}
 try{if(wl)wl.release()}catch(e){}
 document.getAnimations().forEach(function(a){try{if(a.playState==="paused")a.play()}catch(e){}});
 q("xov").style.display="none";
 busy=false;
 try{FFTL.setT(0);seekTo(0);render()}catch(e){}
 if(ok&&res){
  var got=(res.ms||0)/1000,mb=(res.bytes/1048576).toFixed(1);
  banner(got<total*.97?"warn":"ok","Gallery mein save ho gaya","Movies/FRAMEFLOW · "+fmt(got)+" / "+fmt(total)+" · "+mb+" MB · "+(hadAudio&&res.audio?"awaaz ke saath":"bina awaaz")+(SIMPLE?" · saada captions":""),got<total*.97);
 }else if(cancelF){banner("warn","Export cancel kiya","Kuch save nahi hua.",false)}
 else banner("err","Export nahi hua",err||"Anjaan error. Kam resolution ya 24 fps try karo.",true);
}
})();
