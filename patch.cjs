const fs = require("fs");

function find(re) {
  if (!fs.existsSync("www")) return null;
  const f = fs.readdirSync("www").filter((x) => re.test(x))[0];
  return f ? "www/" + f : null;
}

function patch(file, pairs) {
  if (!file || !fs.existsSync(file)) {
    console.log("FILE NAHI MILI");
    return;
  }
  let s = fs.readFileSync(file, "utf8");
  for (const [a, b] of pairs) {
    if (s.includes(a)) s = s.split(a).join(b);
    else console.log("ANCHOR NAHI MILA: " + a.slice(0, 60));
  }
  fs.writeFileSync(file, s);
  console.log("PATCH HO GAYA: " + file);
}

const INS = String.raw`var SIMPLE=false,recDied="",szTot=0;
function testTaint(){return new Promise(function(res){try{var im=new Image(),c=document.createElement("canvas");c.width=8;c.height=8;im.onload=function(){try{var x=c.getContext("2d");x.drawImage(im,0,0);x.getImageData(0,0,1,1);res(false)}catch(e){res(true)}};im.onerror=function(){res(true)};im.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><foreignObject width="8" height="8"><div xmlns="http://www.w3.org/1999/xhtml">A</div></foreignObject></svg>')}catch(e){res(true)}})}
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
`;

const exp = find(/_export\.js$/);
patch(exp, [
  ["function frame(){", INS + "function frame(){window.__fr=(window.__fr||0)+1;"],
  ["try{drawCaps(sr)}catch(e){}", "try{if(SIMPLE)drawCapsSimple(sr);else drawCaps(sr)}catch(e){}"],
  [
    'ctx.imageSmoothingQuality="high";S0=d.W/d.sw;KS=Math.min(3,S0);BM.clear();',
    'ctx.imageSmoothingQuality="high";S0=d.W/d.sw;KS=Math.min(3,S0);BM.clear();SIMPLE=await testTaint();',
  ],
  ["busy=true;cancel=false;", 'busy=true;cancel=false;recDied="";szTot=0;'],
  [
    "rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};",
    'rec.ondataavailable=function(e){if(e.data&&e.data.size){chunks.push(e.data);szTot+=e.data.size}};rec.onerror=function(e){recDied="Recorder error: "+((e&&e.error&&e.error.name)||"?")+" @"+curT().toFixed(1)+"s"};',
  ],
  ["FFTL.pause();seekTo(0);", "FFTL.pause();seekTo(0);window.__w0=performance.now();window.__fr=0;"],
  [
    "if(cancel){done();return}",
    'if(!cancel&&rec&&rec.state==="inactive"&&!recDied)recDied="Recorder "+curT().toFixed(1)+"s par ruk gaya";if(recDied&&!cancel){err=recDied;cancel=true}if(cancel){done();return}',
  ],
  [
    'say(err||(cancel?"Cancel kiya.":"Ho gaya! Neeche dekho aur Share / Save dabao."));',
    'window.__ffDiag="[wall "+Math.round((performance.now()-(window.__w0||0))/1000)+"s · T "+curT().toFixed(1)+"s · "+window.__fr+" frames · "+(SIMPLE?"simple":"svg")+" captions · "+(szTot/1048576).toFixed(1)+" MB]";say((err||(cancel?"Cancel kiya.":"Ho gaya! Neeche dekho aur Share / Save dabao."))+" "+window.__ffDiag);',
  ],
]);

const auto = find(/_autosave\.js$/);
patch(auto, [
  [
    '"Phone ke recorder ne beech mein rok diya. 720p · 24 fps · Normal ke saath dobara export karo."',
    '"Phone ke recorder ne beech mein rok diya. "+(window.__ffDiag||"")',
  ],
  ['+mb+" MB · "+ext.toUpperCase()', '+mb+" MB · "+ext.toUpperCase()+" "+(window.__ffDiag||"")'],
]);
