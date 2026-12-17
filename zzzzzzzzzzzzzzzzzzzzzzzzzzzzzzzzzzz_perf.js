(function(){
var q=function(id){return document.getElementById(id)};
var st=document.createElement("style");
st.textContent="*{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}"
+".sheet{background:#141722!important;transition:transform .5s cubic-bezier(.22,1,.36,1),visibility 0s linear .5s!important;visibility:hidden}"
+".sheet.on{visibility:visible;transition:transform .5s cubic-bezier(.22,1,.36,1),visibility 0s!important}"
+".sheet:not(.on) *{animation:none!important;transition:none!important}"
+"#toast,#xbn .bx,#fbn .bx,#svn .sv{background:rgba(20,23,34,.98)!important}"
+"body.pl #tools2 .t2 i,body.pl .tlb,body.pl .hd,body.pl #play,body.pl .fabb{box-shadow:none!important}";
document.head.appendChild(st);

var raf0=window.requestAnimationFrame.bind(window),lastT=0;
["pointerdown","pointermove","pointerup","touchstart","touchmove","wheel","click","scroll"].forEach(function(ev){
 window.addEventListener(ev,function(){lastT=performance.now()},{passive:true,capture:true});
});
function exporting(){
 var a=q("xov"),b=q("fxo");
 return(a&&a.style.display==="flex")||(b&&b.style.display==="flex");
}
window.requestAnimationFrame=function(cb){
 if(!S.play&&!exporting()&&performance.now()-lastT>900){
  return setTimeout(function(){raf0(cb)},90);
 }
 return raf0(cb);
};
setInterval(function(){document.body.classList.toggle("pl",!!S.play)},250);
})();
