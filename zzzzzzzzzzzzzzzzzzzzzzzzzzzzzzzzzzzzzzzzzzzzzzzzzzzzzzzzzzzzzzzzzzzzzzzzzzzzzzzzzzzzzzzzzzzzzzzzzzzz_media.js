(function(){
var ed=document.getElementById("ed");
if(!ed||typeof window.sheet!=="function")return;

/* neela Clip icon aur Media chuno panel chhupao,
   aur band panel ki animation roko (garmi kam karne ke liye) */
var css=document.createElement("style");
css.textContent='#sh-media,#tools2 .t2[data-s="media"]{display:none!important}'+
'.sheet:not(.on) *{animation-play-state:paused!important}';
document.head.appendChild(css);

var pk=document.createElement("input");
pk.type="file";pk.accept="video/*,image/*";pk.style.display="none";
document.body.appendChild(pk);

function inp(k){return document.querySelector('#sh-media input[accept*="'+k+'"]')}
function isVid(f){return /^video\//.test(f.type)||/\.(mp4|mov|mkv|webm|3gp)$/i.test(f.name)}

/* chuni file purane Video/Image button ko de do, baaki kaam pehle jaisa */
function give(k,list){
 if(!list.length)return;
 var t=inp(k);
 if(!t){toast("File nahi jud payi");return}
 var d=new DataTransfer();
 list.forEach(function(f){d.items.add(f)});
 t.files=d.files;
 t.dispatchEvent(new Event("change",{bubbles:true}));
}
pk.onchange=function(){
 var all=[].slice.call(pk.files);
 give("video",all.filter(isVid));
 give("image",all.filter(function(f){return !isVid(f)}));
};

var old=window.sheet;
window.sheet=function(n){
 if(n==="media"){
  old();
  var v=inp("video");
  pk.value="";pk.multiple=!!(v&&v.multiple);
  pk.click();
  return;
 }
 return old(n);
};
})();
