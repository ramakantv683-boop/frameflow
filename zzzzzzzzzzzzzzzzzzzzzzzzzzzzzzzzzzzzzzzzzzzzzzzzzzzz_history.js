(function(){
var q=function(id){return document.getElementById(id)};
if(!q("ed")||typeof S==="undefined")return;
var stack=[],idx=-1,busy=false,timer=null,lastSnap="",TBL=[],TMAP={};

function enc(){
 return JSON.stringify({l:S.lines,t:S.tpl,s:S.style,g:S.lang,m:S.mode},function(k,v){
  if(k==="c"&&typeof v==="string"&&v.length>40){
   var i=TMAP[v];if(i===undefined){i=TBL.length;TBL.push(v);TMAP[v]=i}
   return "@@"+i;
  }
  return v;
 });
}
function dec(js){
 return JSON.parse(js,function(k,v){
  if(k==="c"&&typeof v==="string"&&v.indexOf("@@")===0)return TBL[+v.slice(2)];
  return v;
 });
}
function reset0(){stack=[enc()];idx=0;lastSnap=stack[0];btn()}
function cap(){
 var s=enc();
 if(s===lastSnap)return;
 if(idx<stack.length-1)stack.length=idx+1;
 stack.push(s);if(stack.length>40)stack.shift();
 idx=stack.length-1;lastSnap=s;btn();
}
function sched(){clearTimeout(timer);timer=setTimeout(cap,600)}
function apply(js){
 var o=dec(js);
 busy=true;
 S.lines=o.l;S.tpl=o.t;S.style=o.s;S.lang=o.g;S.mode=o.m;S.picked.clear();
 render();
 try{syncTa()}catch(e){}
 busy=false;
 lastSnap=js;
}
function undo(){
 clearTimeout(timer);cap();
 if(idx<=0)return toast("Aur peeche kuch nahi");
 idx--;apply(stack[idx]);btn();
}
function redo(){
 clearTimeout(timer);
 if(idx>=stack.length-1)return toast("Aage kuch nahi");
 idx++;apply(stack[idx]);btn();
}
function btn(){
 var u=q("und"),r=q("red");
 if(u)u.style.opacity=idx>0?"1":".35";
 if(r)r.style.opacity=idx<stack.length-1?"1":".35";
}
var r0=window.render;
window.render=function(){r0();if(!busy)sched()};
var caps=q("caps");
if(caps)caps.addEventListener("pointerup",sched,true);

var ctl=document.querySelector(".ctl");
if(ctl&&!q("und")){
 ctl.insertAdjacentHTML("beforeend",
  '<button id="und" type="button" style="font-size:20px;padding:0 8px;display:flex;align-items:center;color:#cfd3e4"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5M4 9h9a6 6 0 010 12h-2"/></svg></button>'+
  '<button id="red" type="button" style="font-size:20px;padding:0 8px;display:flex;align-items:center;color:#cfd3e4"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14l5-5-5-5M20 9h-9a6 6 0 000 12h2"/></svg></button>');
}
if(q("und"))q("und").onclick=undo;
if(q("red"))q("red").onclick=redo;

function clearLayers(){
 for(var n=0;n<60;n++){
  var c=document.querySelector("#lb [data-sel^='L']");
  if(!c)break;
  c.click();
  var d=document.querySelector("#lb [data-act='del']");
  if(!d)break;
  d.click();
 }
}
function newProject(){
 busy=true;
 S.lines=[];S.tpl=null;S.picked.clear();S.act=-2;S.img="";
 if(S.aud){try{S.aud.pause()}catch(e){}S.aud=null}
 try{if(q("gt"))q("gt").value="";if(q("ta"))q("ta").value=""}catch(e){}
 try{if(window.FFFX&&FFFX.clear)FFFX.clear()}catch(e){}
 try{clearLayers()}catch(e){}
 r0();
 busy=false;
}
var oe=window.openEd;
window.openEd=function(m,sh){
 if(sh!==null&&sh!==undefined)newProject();
 var r=oe(m,sh);
 setTimeout(reset0,300);
 return r;
};
setTimeout(reset0,1500);
})();
