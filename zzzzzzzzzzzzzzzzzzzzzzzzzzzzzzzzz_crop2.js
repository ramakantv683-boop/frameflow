(function(){
var q=function(id){return document.getElementById(id)};
if(!q("ed")||!window.FFTL)return;
var RT=[["Free",0],["Original",-1],["1:1",1],["4:5",.8],["5:4",1.25],["3:4",.75],["4:3",4/3],["9:16",9/16],["16:9",16/9],["2:3",2/3],["3:2",1.5]];
var MIN=40,C={x:0,y:0,w:0,h:0,ix:0,iy:0,iw:0,ih:0,nw:1,nh:1,r:0,ri:0},T=null,D=null,SRC=null;
function cl(v,a,b){return Math.max(a,Math.min(b,v))}

var st=document.createElement("style");
st.textContent="#cro{position:fixed;inset:0;z-index:88;background:#050609;display:none;flex-direction:column;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}"
+"#cro .ct{display:flex;align-items:center;justify-content:space-between;padding:calc(12px + env(safe-area-inset-top,0px)) 14px 10px}#cro .ct b{font-size:16px}"
+"#cro .cb{width:42px;height:42px;border-radius:14px;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:20px;color:#fff;border:0}#cro .cb.ok{background:linear-gradient(135deg,#8b6cff,#ff4f9a)}"
+"#crs{flex:1;position:relative;overflow:hidden;margin:0 12px;min-height:0}#crs canvas{position:absolute}"
+"#crf{position:absolute;border:2px solid #fff;box-sizing:border-box;box-shadow:0 0 0 9999px rgba(0,0,0,.62)}"
+"#crf .g1,#crf .g2{position:absolute;pointer-events:none;border:0 solid rgba(255,255,255,.35)}#crf .g1{left:33.33%;right:33.33%;top:0;bottom:0;border-left-width:1px;border-right-width:1px}#crf .g2{top:33.33%;bottom:33.33%;left:0;right:0;border-top-width:1px;border-bottom-width:1px}"
+".chd{position:absolute;width:44px;height:44px;touch-action:none}.chd i{position:absolute;width:22px;height:22px;border:4px solid #fff}"
+".chd.tl{left:-22px;top:-22px}.chd.tl i{left:22px;top:22px;border-right:0;border-bottom:0}.chd.tr{right:-22px;top:-22px}.chd.tr i{left:0;top:22px;border-left:0;border-bottom:0}"
+".chd.bl{left:-22px;bottom:-22px}.chd.bl i{left:22px;top:0;border-right:0;border-top:0}.chd.br{right:-22px;bottom:-22px}.chd.br i{left:0;top:0;border-left:0;border-top:0}"
+".ced{position:absolute;touch-action:none}.ced.t{left:22px;right:22px;top:-14px;height:28px}.ced.b{left:22px;right:22px;bottom:-14px;height:28px}.ced.l{top:22px;bottom:22px;left:-14px;width:28px}.ced.r{top:22px;bottom:22px;right:-14px;width:28px}"
+"#crf.lk .ced{display:none}"
+"#cro .cbar{padding:10px 12px calc(14px + env(safe-area-inset-bottom,0px));display:flex;gap:8px;align-items:center}#crr{display:flex;gap:6px;overflow-x:auto;flex:1}#crr .chip{flex:none}";
document.head.appendChild(st);
document.body.insertAdjacentHTML("beforeend",'<div id="cro"><div class="ct"><button class="cb" id="crx" type="button">✕</button><b>Crop</b><button class="cb ok" id="crk" type="button">✓</button></div><div id="crs"><canvas id="crc"></canvas><div id="crf"><div class="g1"></div><div class="g2"></div><div class="ced t" data-h="t"></div><div class="ced b" data-h="b"></div><div class="ced l" data-h="l"></div><div class="ced r" data-h="r"></div><div class="chd tl" data-h="tl"><i></i></div><div class="chd tr" data-h="tr"><i></i></div><div class="chd bl" data-h="bl"><i></i></div><div class="chd br" data-h="br"><i></i></div></div></div><div class="cbar"><div id="crr"></div><button class="chip" id="crz" type="button">Reset</button></div></div>');

/* ---------- target ---------- */
function dashed(){return[].filter.call(document.querySelectorAll("#lay .ly"),function(e){return e.style.outline.indexOf("dashed")>-1})[0]}
var KM=[["l","cl"],["t","ct"],["r","cr"],["b","cb"]];
function readL(){var o={};KM.forEach(function(a){var i=document.querySelector('#lb input[data-k="'+a[1]+'"]');o[a[0]]=i?+i.value:0});return o}
function writeL(cr){KM.forEach(function(a){var i=document.querySelector('#lb input[data-k="'+a[1]+'"]');if(i){i.value=Math.min(45,cr[a[0]]);i.dispatchEvent(new Event("input",{bubbles:true}))}})}
function target(){
 var c=FFTL.sel&&FFTL.sel(),ly=dashed(),mode=FFTL.mode&&FFTL.mode();
 if(ly&&(mode==="layer"||!c)){var m=ly.querySelector("img,video");if(m)return{u:1,el:m,crop:readL()}}
 if(!c){var cs=FFTL.clips(),t=curT();for(var i=0;i<cs.length;i++){var len=cs[i].type==="vid"?cs[i].out-cs[i].in:cs[i].len;if(t<cs[i].start+len-1e-6){c=cs[i];break}}if(!c)c=cs[cs.length-1]}
 if(c)return{u:0,c:c,el:c.el,crop:c.crop||{l:0,t:0,r:0,b:0}};
 return null;
}
function seekV(v,t){return new Promise(function(res){var d=false,to=setTimeout(f,2500);function f(){if(d)return;d=true;clearTimeout(to);v.removeEventListener("seeked",f);res()}v.addEventListener("seeked",f);try{v.currentTime=t}catch(e){f()}})}
async function snapshot(){
 var el=T.el;
 if(el.tagName==="VIDEO"&&T.c)await seekV(el,Math.min((T.c.in||0)+.15,(T.c.out||1)-.05));
 var w=el.videoWidth||el.naturalWidth,h=el.videoHeight||el.naturalHeight;
 if(!w||!h)return false;
 var k=Math.min(1,1600/Math.max(w,h));
 SRC=document.createElement("canvas");SRC.width=Math.round(w*k);SRC.height=Math.round(h*k);
 try{SRC.getContext("2d").drawImage(el,0,0,SRC.width,SRC.height)}catch(e){return false}
 C.nw=w;C.nh=h;return true;
}

/* ---------- layout / frame ---------- */
function chips(){q("crr").innerHTML=RT.map(function(r,i){return '<button class="chip'+(i===C.ri?" on":"")+'" type="button" data-i="'+i+'">'+r[0]+'</button>'}).join("")}
function frame(){
 var f=q("crf");
 f.style.left=C.x+"px";f.style.top=C.y+"px";f.style.width=C.w+"px";f.style.height=C.h+"px";
 f.classList.toggle("lk",!!C.r);
}
function layout(init){
 var s=q("crs"),W=s.clientWidth,H=s.clientHeight;
 var k=Math.min(W/C.nw,H/C.nh);C.iw=C.nw*k;C.ih=C.nh*k;C.ix=(W-C.iw)/2;C.iy=(H-C.ih)/2;
 var cv=q("crc"),d=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round(C.iw*d);cv.height=Math.round(C.ih*d);
 cv.style.width=C.iw+"px";cv.style.height=C.ih+"px";cv.style.left=C.ix+"px";cv.style.top=C.iy+"px";
 cv.getContext("2d").drawImage(SRC,0,0,cv.width,cv.height);
 if(init){
  var c0=T.crop||{l:0,t:0,r:0,b:0};
  C.x=C.ix+c0.l/100*C.iw;C.y=C.iy+c0.t/100*C.ih;C.w=C.iw*(1-(c0.l+c0.r)/100);C.h=C.ih*(1-(c0.t+c0.b)/100);
  C.r=0;C.ri=0;chips();
 }
 frame();
}
function reset(){C.x=C.ix;C.y=C.iy;C.w=C.iw;C.h=C.ih;C.r=0;C.ri=0;chips();frame()}
function ratio(i){
 var r=RT[i][1];C.ri=i;
 if(r===-1)r=C.nw/C.nh;
 C.r=r;
 if(r){
  var cx=C.x+C.w/2,cy=C.y+C.h/2,w=Math.min(C.iw,C.ih*r),h=w/r;
  C.w=w;C.h=h;C.x=cl(cx-w/2,C.ix,C.ix+C.iw-w);C.y=cl(cy-h/2,C.iy,C.iy+C.ih-h);
 }
 chips();frame();
}

/* ---------- drag ---------- */
function corner(h,dx,dy,F){
 var left=h[1]==="l",top=h[0]==="t";
 var ox=left?F.x+F.w:F.x,oy=top?F.y+F.h:F.y;
 var px=(left?F.x:F.x+F.w)+dx,py=(top?F.y:F.y+F.h)+dy;
 var maxW=left?ox-C.ix:C.ix+C.iw-ox,maxH=top?oy-C.iy:C.iy+C.ih-oy;
 var w=cl(left?ox-px:px-ox,MIN,maxW),hh=cl(top?oy-py:py-oy,MIN,maxH);
 if(C.r){
  w=Math.min(Math.max(w,hh*C.r),maxW,maxH*C.r);hh=w/C.r;
  if(hh<MIN){hh=MIN;w=Math.min(hh*C.r,maxW)}
 }
 C.w=w;C.h=hh;C.x=left?ox-w:ox;C.y=top?oy-hh:oy;
}
function edge(h,dx,dy,F){
 var x=F.x,y=F.y,w=F.w,hh=F.h;
 if(h==="l"){var nx=cl(F.x+dx,C.ix,F.x+F.w-MIN);w=F.x+F.w-nx;x=nx}
 else if(h==="r"){w=cl(F.w+dx,MIN,C.ix+C.iw-F.x)}
 else if(h==="t"){var ny=cl(F.y+dy,C.iy,F.y+F.h-MIN);hh=F.y+F.h-ny;y=ny}
 else if(h==="b"){hh=cl(F.h+dy,MIN,C.iy+C.ih-F.y)}
 C.x=x;C.y=y;C.w=w;C.h=hh;
}
var cs0=q("crs");
cs0.addEventListener("pointerdown",function(e){
 var h=e.target.closest&&e.target.closest("[data-h]"),inF=e.target.closest&&e.target.closest("#crf");
 if(!h&&!inF)return;
 if(h&&h.dataset.h.length===1&&C.r)return;
 D={h:h?h.dataset.h:"m",sx:e.clientX,sy:e.clientY,F:{x:C.x,y:C.y,w:C.w,h:C.h}};
 try{cs0.setPointerCapture(e.pointerId)}catch(x){}
 e.preventDefault();
});
cs0.addEventListener("pointermove",function(e){
 if(!D)return;
 var dx=e.clientX-D.sx,dy=e.clientY-D.sy,F=D.F,h=D.h;
 if(h==="m"){C.x=cl(F.x+dx,C.ix,C.ix+C.iw-F.w);C.y=cl(F.y+dy,C.iy,C.iy+C.ih-F.h);C.w=F.w;C.h=F.h}
 else if(h.length===2)corner(h,dx,dy,F);
 else edge(h,dx,dy,F);
 frame();
});
function endD(){D=null}
cs0.addEventListener("pointerup",endD);cs0.addEventListener("pointercancel",endD);

/* ---------- buttons ---------- */
q("crr").addEventListener("click",function(e){var b=e.target.closest("[data-i]");if(b)ratio(+b.dataset.i)});
q("crz").onclick=reset;
q("crx").onclick=function(){q("cro").style.display="none"};
q("crk").onclick=function(){
 var f=function(v){v=Math.max(0,Math.min(95,v));return v<.5?0:v};
 var cr={l:f((C.x-C.ix)/C.iw*100),t:f((C.y-C.iy)/C.ih*100),r:f((C.ix+C.iw-(C.x+C.w))/C.iw*100),b:f((C.iy+C.ih-(C.y+C.h))/C.ih*100)};
 if(T.u)writeL(cr);
 else if(window.FFCROP)window.FFCROP(T.c,cr);
 q("cro").style.display="none";
 toast("Crop laga diya");
};
async function openCrop(){
 try{FFTL.pause()}catch(e){}
 T=target();
 if(!T||!T.el)return toast("Pehle timeline mein clip ya layer (image/video) select karo");
 toast("Crop khul raha hai...");
 if(!await snapshot())return toast("Is clip ka frame nahi mila");
 q("cro").style.display="flex";
 setTimeout(function(){layout(true)},40);
}
var sh0=window.sheet;
window.sheet=function(n){
 if(n==="crp"){sh0();openCrop();return}
 sh0(n);
};
})();
