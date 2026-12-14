(function(){
var q=function(id){return document.getElementById(id)};
q("ed").insertAdjacentHTML("beforeend",'<div class="sheet" id="sh-bgr" style="height:44%"><div class="sh">Background hatao<button onclick="sheet()">✕</button></div><div class="sb"><div class="lbl" id="bgs" style="color:#ffd24a"></div><button class="exp" id="bgb" style="width:100%;margin:8px 0">✂️ Background hatao</button><div class="lbl">Pehli baar AI model download hota hai, internet on rakho. Har image mein 20 se 60 second lag sakte hain, screen band mat karna. Bareek baal jaisi cheezein perfect nahi kat-ti.</div></div></div>');
function dashed(e){return e.style.outline.indexOf("dashed")>-1}
function target(){
 var mode=window.FFTL?FFTL.mode():"layer";
 var c=window.FFTL?FFTL.sel():null;
 if(mode==="clip"&&c&&c.type==="img")return{k:"clip",c:c,src:c.src};
 var l=[].filter.call(document.querySelectorAll("#lay .ly"),dashed)[0];
 var im=l&&l.querySelector("img");
 if(im)return{k:"layer",img:im,src:im.src};
 if(c&&c.type==="img")return{k:"clip",c:c,src:c.src};
 return null;
}
function status(){
 var t=target();
 q("bgs").textContent=t?(t.k==="clip"?"Timeline ki select image clip par chalega":"Select ki hui layer image par chalega"):"Pehle ek image select karo (timeline ya Layers/PiP mein). Video par ye nahi chalta.";
}
var P=null,busy=false;
function say(t){q("bgs").textContent=t}
async function run(){
 var t=target();if(!t)return status();
 if(busy)return;busy=true;
 try{
  var T=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2");
  if(!P){
   say("Model download ho raha hai...");
   var prog=function(p){if(p.status==="progress")say("Model download: "+Math.round(p.progress)+"%")};
   var model;
   try{model=await T.AutoModel.from_pretrained("briaai/RMBG-1.4",{config:{model_type:"custom"},dtype:"q8",progress_callback:prog})}
   catch(e){model=await T.AutoModel.from_pretrained("briaai/RMBG-1.4",{config:{model_type:"custom"},progress_callback:prog})}
   var proc=await T.AutoProcessor.from_pretrained("briaai/RMBG-1.4",{config:{do_normalize:true,do_pad:false,do_rescale:true,do_resize:true,image_mean:[0.5,0.5,0.5],feature_extractor_type:"ImageFeatureExtractor",image_std:[1,1,1],resample:2,rescale_factor:0.00392156862745098,size:{width:1024,height:1024}}});
   P={model:model,proc:proc};
  }
  say("Image par kaam ho raha hai. Screen band mat karna...");
  var image=await T.RawImage.fromURL(t.src);
  var MAX=1600,mx=Math.max(image.width,image.height);
  if(mx>MAX){var r=MAX/mx;image=await image.resize(Math.round(image.width*r),Math.round(image.height*r))}
  var inp=await P.proc(image);
  var out=await P.model({input:inp.pixel_values});
  var mask=await T.RawImage.fromTensor(out.output[0].mul(255).to("uint8")).resize(image.width,image.height);
  var el=await new Promise(function(res,rej){var i=new Image();i.onload=function(){res(i)};i.onerror=rej;i.src=t.src});
  var cv=document.createElement("canvas");cv.width=image.width;cv.height=image.height;
  var x=cv.getContext("2d");x.drawImage(el,0,0,cv.width,cv.height);
  var id=x.getImageData(0,0,cv.width,cv.height);
  for(var i=0;i<mask.data.length;i++)id.data[4*i+3]=mask.data[i];
  x.putImageData(id,0,0);
  var blob=await new Promise(function(res){cv.toBlob(res,"image/png")});
  if(t.k==="layer")t.img.src=URL.createObjectURL(blob);
  else FFTL.replaceImage(t.c,blob);
  say("Ho gaya! Background hat gaya.");toast("Background hat gaya");
 }catch(e){say("Error: "+(e&&e.message?e.message:e))}
 busy=false;
}
q("bgb").onclick=run;
var bar=document.querySelector(".bar");
var nb=document.createElement("button");nb.className="hot";nb.innerHTML="<i>✂️</i>BG hatao";nb.onclick=function(){sheet("bgr")};
bar.insertBefore(nb,bar.children[6]||null);
var sh0=window.sheet;
window.sheet=function(n){sh0(n);if(n==="bgr")status()};
})();
