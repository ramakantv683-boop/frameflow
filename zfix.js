(function(){
var cache=new WeakMap();
var orig=Blob.prototype.arrayBuffer;
function pre(f){
 if(!f||cache.has(f))return;
 var p=orig.call(f).catch(function(){
  var u=URL.createObjectURL(f);
  return fetch(u).then(function(r){return r.arrayBuffer()});
 });
 cache.set(f,p);
}
Blob.prototype.arrayBuffer=function(){
 var p=cache.get(this);
 if(p)return p.then(function(b){return b.slice(0)});
 return orig.call(this);
};
["setVid","setAud"].forEach(function(n){
 var o=window[n];
 window[n]=function(i){
  if(i&&i.files&&i.files[0])pre(i.files[0]);
  return o(i);
 };
});
})();
