(function(){
var add=FormData.prototype.append;
FormData.prototype.append=function(n,v,f){
 if(n==="file"&&v instanceof Blob&&!(v instanceof File)&&v.type==="audio/wav"&&!f)return add.call(this,n,v,"audio.wav");
 return add.apply(this,arguments);
};
})();
