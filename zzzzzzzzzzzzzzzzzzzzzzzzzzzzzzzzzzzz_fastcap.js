(function(){
var q=function(id){return document.getElementById(id)};
var ed=q("ed"),stage=q("stage"),caps=q("caps"),lay=q("lay");
if(!ed||!stage||!caps||!lay||!window.Capacitor||!window.Capacitor.Plugins)return;
var real=window.Capacitor.Plugins.FastExport;
if(!real)return;
var cv=null,ctx=null,SX=1,SY=1,S0=1,KS=1,SIMPLE=false,pend=0,stopF=false,BB=null,skipVid=0,RUN=0,writes=[];
var BM=new Map(),FC={},FD={},GFP=null;
function LAYS(){return document.querySelectorAll("#lay .ly,#emj .ly")}
function rd(b){return new Promise(function(r){var fr=new FileReader();fr.onload=function(){r(fr.result)};fr.readAsDataURL(b)})}
function raf(){return new Promise(function(r){requestAnimationFrame(function(){r()})})}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms)})}
function px(v){var n=parseFloat(v);return isNaN(n)?0:n}
function dv(t,ref){var n=parseFloat(t);return /%$/.test(t)?n/100*ref:n}
function wordOf(o){var p=o.dataset.id.split("-");return S.lines[+p[0]]&&S.lines[+p[0]][+p[1]]}
function addBB(x,y,w,h){
 if(!BB)BB={a:x,b:y,c:x+w,d:y+h};
 else{BB.a=Math.min(BB.a,x);BB.b=Math.min(BB.b,y);BB.c=Math.max(BB.c,x+w);BB.d=Math.max(BB.d,y+h)}
}

/* ---------- canvas helpers ---------- */
function fx(s){return s.replace(/(-?[\d.]+)px/g,function(m,n){return(n*S0)+"px"})}
function addF(c,s){if(!s||s==="none")return;c.filter=(c.filter&&c.filter!=="none"?c.filter+" ":"")+fx(s)}
function xf(c,el,x,y,w,h,nf){
 var cs=getComputedStyle(el),tm=cs.transform,rt=cs.rotate;
 var o=(cs.transformOrigin||"").split(" ").map(parseFloat),ox=isNaN(o[0])?w/2:o[0],oy=isNaN(o[1])?h/2:o[1];
 var hasT=tm&&tm!=="none",hasR=rt&&rt!=="none";
 if(hasT||hasR){
  c.translate(x+ox,y+oy);
  if(hasR)c.rotate(parseFloat(rt)*Math.PI/180);
  if(hasT){var m=new DOMMatrix(tm);c.transform(m.a,m.b,m.c,m.d,m.e,m.f)}
  c.translate(-ox,-oy);
 }else{c.translate(x,y)}
 var op=parseFloat(cs.opacity);if(!isNaN(op))c.globalAlpha*=op;
 if(!nf)addF(c,cs.filter);
 return cs;
}
function clipCss(c,css,w,h){
 if(!css||css==="none")return false;
 var m;c.beginPath();
 if((m=/^inset\(([^)]*)\)/.exec(css))){
  var pr=m[1].split("round"),p=pr[0].trim().split(/\s+/),T,R,B,L;
  if(p.length===1){T=R=B=L=p[0]}else if(p.length===2){T=B=p[0];R=L=p[1]}else if(p.length===3){T=p[0];R=L=p[1];B=p[2]}else{T=p[0];R=p[1];B=p[2];L=p[3]}
  var x=dv(L,w),y=dv(T,h),ww=Math.max(0,w-x-dv(R,w)),hh=Math.max(0,h-y-dv(B,h)),rr=pr[1]?dv(pr[1].trim().split(/\s+/)[0],Math.min(w,h)):0;
  if(rr&&c.roundRect)c.roundRect(x,y,ww,hh,rr);else c.rect(x,y,ww,hh);
 }else if(/^polygon\(/.test(css)){
  var re=/(-?[\d.]+)(%|px)?\s+(-?[\d.]+)(%|px)?/g,pt,first=true,inner=css.slice(css.indexOf("(")+1);
  while((pt=re.exec(inner))){
   var qx=dv(pt[1]+(pt[2]||""),w),qy=dv(pt[3]+(pt[4]||""),h);
   if(first){c.moveTo(qx,qy);first=false}else c.lineTo(qx,qy);
  }
  c.closePath();
 }else if((m=/^circle\(([^)]*)\)/.exec(css))){
  var b2=m[1],at=/at\s+(\S+)\s+(\S+)/.exec(b2),cx=at?dv(at[1],w):w/2,cy=at?dv(at[2],h):h/2,rad;
  if(/closest-side/.test(b2)||!/^\s*[\d.]/.test(b2))rad=Math.min(w,h)/2;
  else{var rm=/^\s*([\d.]+)(%|px)?/.exec(b2);rad=rm[2]==="px"?parseFloat(rm[1]):parseFloat(rm[1])/100*Math.sqrt((w*w+h*h)/2)}
  c.arc(cx,cy,Math.max(0,rad),0,Math.PI*2);
 }else return false;
 c.clip();return true;
}
function paintImg(el,w,h){
 var iw=el.naturalWidth,ih=el.naturalHeight;if(!iw||!ih)return;
 var fit=getComputedStyle(el).objectFit,dw=w,dh=h,k;
 if(fit!=="fill"){k=fit==="contain"?Math.min(w/iw,h/ih):Math.max(w/iw,h/ih);dw=iw*k;dh=ih*k}
 ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.drawImage(el,(w-dw)/2,(h-dh)/2,dw,dh);ctx.restore();
}
function drawText(m,cs,w,h){
 ctx.font=cs.fontStyle+" "+cs.fontWeight+" "+cs.fontSize+" "+cs.fontFamily;
 ctx.fillStyle=cs.color;ctx.textAlign="center";ctx.textBaseline="middle";
 var sh=/(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/.exec(cs.textShadow||"");
 if(sh){ctx.shadowColor=sh[1];ctx.shadowOffsetX=sh[2]*S0;ctx.shadowOffsetY=sh[3]*S0;ctx.shadowBlur=sh[4]*S0}
 ctx.fillText(m.textContent,w/2,h/2);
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
 if(BM.size>400)BM.delete(BM.keys().next().value);
 var fams=famsOf(inn),cl=inn.cloneNode(true);
 inl(inn,cl,true);
 fontCSS(fams).then(function(fc){
  var W2=iw+2*P,H2=ih+2*P,wrap=document.createElement("div");
  wrap.setAttribute("xmlns","http://www.w3.org/1999/xhtml");
  wrap.setAttribute("style","position:relative;width:"+W2+"px;height:"+H2+"px;overflow:visible");
  cl.style.position="absolute";cl.style.left=P+"px";cl.style.top=P+"px";cl.style.margin="0";
  cl.style.animation="none";cl.style.transform="none";cl.style.opacity="1";
  cl.style.filter="none";cl.style.clipPath="none";cl.style.setProperty("-webkit-clip-path","none");cl.style.rotate="none";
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
  var r=w.getBoundingClientRect(),ri=inn.getBoundingClientRect(),iw=inn.offsetWidth,ih=inn.offsetHeight,ix=r.left-sr.left+(r.width-iw)/2,iy=r.top-sr.top+(r.height-ih)/2;
  addBB(r.left-sr.left-60,r.top-sr.top-60,r.width+120,r.height+120);
  addBB(ri.left-sr.left-60,ri.top-sr.top-60,ri.width+120,ri.height+120);
  var key=inn.textContent+"|"+inn.style.cssText.replace(/animation[^;]*;?/g,"")+"|"+inn.className+"|"+(w.classList.contains("on")?1:0)+"|"+caps.className+"|"+iw+"x"+ih+"|"+getComputedStyle(inn).letterSpacing;
  var b=BM.get(key);
  if(!b){raster(inn,iw,ih,key);continue}
  if(!b.ready)continue;
  ctx.save();ctx.globalAlpha*=op;
  var cs=xf(ctx,inn,ix,iy,iw,ih,false);
  clipCss(ctx,cs.clipPath,iw,ih);
  ctx.drawImage(b.img,-b.P,-b.P,b.W,b.H);
  ctx.restore();
 }
}
function drawCapsSimple(sr){
 var ws=caps.querySelectorAll(".w");
 for(var n=0;n<ws.length;n++){
  var w=ws[n],ln=w.parentNode;if(ln.style.display==="none")continue;
  var op=parseFloat(getComputedStyle(w).opacity);if(!(op>.01))continue;
  var inn=w.firstChild;if(!inn||!inn.offsetWidth)continue;
  var ci=getComputedStyle(inn),r=w.getBoundingClientRect(),ri=inn.getBoundingClientRect(),iw=inn.offsetWidth,ih=inn.offsetHeight,ix=r.left-sr.left+(r.width-iw)/2,iy=r.top-sr.top+(r.height-ih)/2;
  addBB(r.left-sr.left-60,r.top-sr.top-60,r.width+120,r.height+120);
  addBB(ri.left-sr.left-60,ri.top-sr.top-60,ri.width+120,ri.height+120);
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
   im.onload=function(){try{var x=c.getContext("2d");x.drawImage(im,0,0);c.toBlob(function(b){res(!b)},"image/png");x.getImageData(0,0,1,1)}catch(e){res(true)}};
   im.onerror=function(){res(true)};
   im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><foreignObject width="8" height="8"><div xmlns="http://www.w3.org/1999/xhtml">A</div></foreignObject></svg>');
  }catch(e){res(true)}
 });
}

/* ---------- layers ---------- */
function drawLayers(sr){
 var els=LAYS();
 for(var n=0;n<els.length;n++){
  var el=els[n];if(el.style.display==="none")continue;
  var c=el.firstChild,m=c&&c.firstChild;if(!m)continue;
  if(m.tagName==="VIDEO"){skipVid++;continue}
  var r=el.getBoundingClientRect(),pad=Math.max(24,.2*Math.max(r.width,r.height));
  addBB(r.left-sr.left-pad,r.top-sr.top-pad,r.width+2*pad,r.height+2*pad);
  ctx.save();
  var cs=xf(ctx,el,el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight);
  var bm=cs.mixBlendMode;if(bm&&bm!=="normal")ctx.globalCompositeOperation=bm;
  var cc=xf(ctx,c,0,0,c.offsetWidth,c.offsetHeight);
  clipCss(ctx,cc.clipPath,c.offsetWidth,c.offsetHeight);
  var w=m.offsetWidth,h=m.offsetHeight,ms=xf(ctx,m,m.offsetLeft,m.offsetTop,w,h);
  clipCss(ctx,ms.clipPath,w,h);
  if(m.tagName==="DIV")drawText(m,ms,w,h);else paintImg(m,w,h);
  ctx.restore();
 }
}
function paint(sr){
 BB=null;
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";ctx.filter="none";ctx.shadowColor="transparent";
 ctx.clearRect(0,0,cv.width,cv.height);
 ctx.setTransform(SX,0,0,SY,0,0);
 try{if(SIMPLE)drawCapsSimple(sr);else drawCaps(sr)}catch(e){}
 try{drawLayers(sr)}catch(e){}
}

/* ---------- state ---------- */
function sig(){
 var a=[],ws=caps.querySelectorAll(".w"),n;
 for(n=0;n<ws.length;n++){
  var w=ws[n];if(w.parentNode.style.display==="none")continue;
  var cw=getComputedStyle(w),op=parseFloat(cw.opacity);if(!(op>.01))continue;
  var inn=w.firstChild;if(!inn||!inn.offsetWidth)continue;
  var ci=getComputedStyle(inn);
  a.push(w.dataset.id+"|"+op.toFixed(2)+"|"+ci.transform+"|"+ci.opacity+"|"+ci.filter+"|"+ci.clipPath+"|"+ci.rotate+"|"+ci.letterSpacing+"|"+(w.classList.contains("on")?1:0)+"|"+cw.transform);
 }
 var els=LAYS();
 for(n=0;n<els.length;n++){
  var e=els[n];if(e.style.display==="none")continue;
  var c=e.firstChild,m=c&&c.firstChild;if(!m||m.tagName==="VIDEO")continue;
  var r=e.getBoundingClientRect(),a1=getComputedStyle(e),a2=getComputedStyle(c),a3=getComputedStyle(m);
  a.push("L"+e.dataset.id+"|"+a1.opacity+"|"+a2.opacity+"|"+a2.transform+"|"+a3.transform+"|"+Math.round(r.left)+","+Math.round(r.top)+","+Math.round(r.width)+","+Math.round(r.height));
 }
 return a.join(";");
}
function fixAnims(t){
 document.getAnimations().forEach(function(a){
  var tg=a.effect&&a.effect.target;if(!tg)return;
  var ms=null;
  if(caps.contains(tg)){
   var o=tg.closest&&tg.closest(".w"),w=o&&wordOf(o);
   if(w){
    var rev=false;
    try{rev=a.effect.getTiming().direction==="reverse"}catch(e){}
    var s0=(w.ts!==undefined)?w.ts:t-1;
    if(rev&&w.te!==undefined)s0=w.te-.35;
    ms=Math.max(0,(t-s0)*1000);
   }
  }else if(lay.contains(tg))ms=t*1000;
  if(ms!==null){try{a.pause();a.currentTime=ms}catch(e){}}
 });
}
async function settle(t){
 FFTL.setT(t);
 await raf();await raf();
 var pl=S.play;S.play=true;
 try{window.mark()}catch(e){}
 S.play=pl;
 [].forEach.call(caps.querySelectorAll(".w"),function(o){
  var w=wordOf(o);
  if(w&&w.tx)o.style.opacity=(+o.dataset.n<=S.act)?"1":"0";
 });
 fixAnims(t);
}
async function savePng(n){
 var x0=Math.max(0,Math.floor(BB.a*SX)),y0=Math.max(0,Math.floor(BB.b*SY)),x1=Math.min(cv.width,Math.ceil(BB.c*SX)),y1=Math.min(cv.height,Math.ceil(BB.d*SY));
 var w=x1-x0,h=y1-y0;if(w<2||h<2)return null;
 var oc=document.createElement("canvas");oc.width=w;oc.height=h;
 oc.getContext("2d").drawImage(cv,x0,y0,w,h,0,0,w,h);
 var blob=await new Promise(function(r){oc.toBlob(r,"image/png")});
 if(!blob)throw new Error("PNG nahi bana");
 var d64=(await rd(blob)).split(",")[1],name="ov"+RUN+"_"+n+".png";
 var p=window.Capacitor.Plugins.Filesystem.writeFile({path:"ffx/"+name,directory:"CACHE",data:d64,recursive:true});
 writes.push(p);
 if(writes.length>=6)await writes.shift();
 return{f:name,ax:(x0+w/2)/cv.width*2-1,ay:1-(y0+h/2)/cv.height*2};
}

/* ---------- main ---------- */
async function build(W,H,total){
 var hasCap=S.lines&&S.lines.length>0,hasLay=LAYS().length>0;
 if(!hasCap&&!hasLay)return null;
 var sw=stage.clientWidth||300,sh=stage.clientHeight||530;
 SX=W/sw;SY=H/sh;S0=SX;KS=Math.min(3,S0);RUN=Date.now()%100000000;skipVid=0;writes=[];
 cv=document.createElement("canvas");cv.width=W;cv.height=H;ctx=cv.getContext("2d");
 BM.clear();pend=0;SIMPLE=await testTaint();
 var T0=curT(),C=new Set([0]),an=!!(S.tpl&&S.mode==="reel"),idn=0,tot=Math.max(1,S.tot||1),nw=0;
 S.lines.forEach(function(l){nw+=l.length});
 var dt=nw>250?1/15:1/30;
 function win(a,b){for(var t=Math.max(0,a);t<=b+1e-6;t+=dt)C.add(Math.round(t*1000)/1000)}
 S.lines.forEach(function(l){l.forEach(function(w){
  var ts=(w.ts!==undefined)?w.ts:(idn/tot)*total;idn++;
  var a=w.an||{};
  C.add(ts);
  if(w.tx||a.in!==undefined||an)win(ts,ts+.8);
  if(a.loop!==undefined)win(ts,(w.te!==undefined?w.te:ts+1)+.1);
  if(a.out!==undefined&&w.te!==undefined)win(w.te-.4,w.te+.05);
  if(w.te!==undefined)C.add(w.te+.95);
 })});
 var LTm=FFTL.LT?FFTL.LT():{},LA=window.FFLA||{};
 [].forEach.call(LAYS(),function(e){
  var id=e.dataset.id,lt=LTm[id]||{s:0,e:null},en=(lt.e===null||lt.e===undefined)?total:lt.e;
  C.add(lt.s);C.add(en);
  var la=LA[id];
  if(la){
   if(la.in)win(lt.s,lt.s+la.in.d);
   if(la.out)win(en-la.out.d,en);
  }
 });
 var times=Array.from(C).filter(function(t){return t>=0&&t<total}).sort(function(a,b){return a-b});
 var out=[],cur=null,nf=0,sr=stage.getBoundingClientRect(),m=q("fxm"),d=q("fxd"),p=q("fxp");
 for(var i=0;i<times.length;i++){
  if(stopF)throw new Error("cancel");
  var t=times[i];
  await settle(t);
  if(m)m.textContent="Captions aur layers taiyaar ho rahi hain";
  if(d)d.textContent=(i+1)+" / "+times.length+" · "+out.length+" tasveer";
  if(p)p.style.width=((i+1)/times.length*100)+"%";
  var sg=sig();
  if(!sg){if(cur){cur.e=t;cur=null}continue}
  if(cur&&sg===cur.sig)continue;
  if(cur)cur.e=t;
  sr=stage.getBoundingClientRect();
  paint(sr);
  if(pend>0){
   var w0=performance.now();
   while(pend>0&&performance.now()-w0<2500)await sleep(30);
   paint(sr);
  }
  if(!BB){cur=null;continue}
  var res;
  try{res=await savePng(nf)}
  catch(e){
   if(SIMPLE)throw e;
   SIMPLE=true;paint(sr);res=await savePng(nf);
  }
  if(!res){cur=null;continue}
  nf++;
  cur={s:t,e:total,f:res.f,ax:res.ax,ay:res.ay,sig:sg};
  out.push(cur);
 }
 if(cur)cur.e=total;
 await Promise.all(writes);writes=[];
 document.getAnimations().forEach(function(a){try{if(a.playState==="paused")a.play()}catch(e){}});
 try{FFTL.setT(T0)}catch(e){}
 if(skipVid>0)try{toast("PiP video abhi tez export mein nahi aati")}catch(e){}
 return out.map(function(o){return{s:Math.round(o.s*1000),e:Math.round(o.e*1000),f:o.f,ax:o.ax,ay:o.ay}});
}

/* ---------- plugin wrapper ---------- */
var W_={
 start:async function(o){
  stopF=false;
  o.totalMs=Math.round((S.dur||1)*1000);
  try{
   var ov=await build(o.width,o.height,S.dur||1);
   if(ov&&ov.length)o.overlays=ov;
  }catch(e){
   if(String(e&&e.message)==="cancel")throw e;
   try{toast("Captions nahi jud paye: "+(e&&e.message?e.message:e))}catch(x){}
  }
  return real.start(o);
 },
 status:function(){return real.status()},
 cancel:function(){stopF=true;return real.cancel()}
};
Object.defineProperty(window.Capacitor.Plugins,"FastExport",{configurable:true,enumerable:true,get:function(){return W_}});

/* ---------- panel ka text ---------- */
var xfb=q("xfb");
if(xfb){
 var fixT=function(){
  [].forEach.call(xfb.querySelectorAll(".lbl"),function(l){
   if(l.textContent.indexOf("Is tez export mein")===0&&l.dataset.cx!=="2"){
    l.dataset.cx="2";
    l.textContent="Is tez export mein: clips, trim, crop, canvas size, music, captions (template, rang, jagah, animation IN/OUT/LOOP), text, emoji aur image layers aate hain. Caption animation ki wajah se export mein zyada samay lag sakta hai. PiP video, filters, effects aur transitions abhi nahi aate.";
   }
  });
 };
 new MutationObserver(fixT).observe(xfb,{childList:true});
 fixT();
}

/* ---------- preview mein animation ka shuru hone ka samay shabd ke samay se milana ---------- */
var BT=[],lastFire=-1;
function rebuildBT(){
 var a=[];
 S.lines.forEach(function(l){l.forEach(function(w){
  if(w.ts!==undefined){a.push(w.ts);if(w.te!==undefined){a.push(w.te);a.push(w.te-.35)}}
 })});
 a.sort(function(x,y){return x-y});BT=a;
}
setInterval(rebuildBT,1000);
(function loop(){
 if(S.play&&BT.length&&!document.hidden){
  var t=curT();
  if(t<lastFire-.1)lastFire=-1;
  for(var i=0;i<BT.length;i++){
   if(BT[i]>t+.03)break;
   if(BT[i]>=t-.03&&BT[i]!==lastFire){lastFire=BT[i];try{window.mark()}catch(e){}break}
  }
 }
 requestAnimationFrame(loop);
})();
})();
