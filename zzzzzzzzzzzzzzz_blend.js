(function(){
var q=function(id){return document.getElementById(id)};
var M=["normal","multiply","screen","overlay","darken","lighten","color-dodge","color-burn","hard-light","soft-light","difference","exclusion","hue","saturation","color","luminosity"];
q("ed").insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-bld" style="height:46%"><div class="sh">Blending<button onclick="sheet()">✕</button></div><div class="sb"><div class="lbl" id="bt" style="color:#ffd24a"></div><div class="chips" id="bc"></div><div class="lbl">Layer ko neeche wali video ke saath milane ka tareeka. Multiply gehra karta hai, Screen halka, Overlay aur Soft-light film jaisa, Difference ulta rang.</div></div></div>');
function target(){
 var l=[].filter.call(document.querySelectorAll("#lay .ly"),function(e){return e.style.outline.indexOf("dashed")>-1})[0];
 var useL=l&&!(window.FFTL&&FFTL.mode()==="clip");
 return useL?l:q("mw");
}
function bb(){
 var t=target(),cur=t.style.mixBlendMode||"normal";
 q("bt").textContent=(t.id==="mw"?"Main video/image par lagega":"Select ki hui layer par lagega");
 q("bc").innerHTML=M.map(function(m){return '<button class="chip'+(m===cur?" on":"")+'" data-m="'+m+'">'+m+'</button>'}).join("");
}
q("bc").addEventListener("click",function(e){
 var b=e.target.closest("[data-m]");if(!b)return;
 var t=target();t.style.mixBlendMode=b.dataset.m;
 toast("Blend: "+b.dataset.m);bb();
});
var bar=document.querySelector(".bar");
var nb=document.createElement("button");nb.className="hot";nb.innerHTML="<i>🎭</i>Blend";nb.onclick=function(){sheet("bld")};
bar.insertBefore(nb,bar.children[5]||null);
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="bld")bb()};
})();
