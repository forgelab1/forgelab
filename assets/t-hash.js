(function(){var $=FL.$,esc=FL.esc;
// MD5 on Uint8Array
function md5(bytes){
  var K=[],S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
  for(var i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*4294967296)>>>0;
  var len=bytes.length,total=((len+8)>>6)+1<<6;
  var buf=new Uint8Array(total);buf.set(bytes);buf[len]=0x80;
  var dv=new DataView(buf.buffer);dv.setUint32(total-8,(len<<3)>>>0,true);dv.setUint32(total-4,Math.floor(len/536870912),true);
  var a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  for(var o=0;o<total;o+=64){
    var M=[];for(var j=0;j<16;j++)M[j]=dv.getUint32(o+j*4,true);
    var A=a0,B=b0,C=c0,D=d0;
    for(var i=0;i<64;i++){var F,g;
      if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=(7*i)%16}
      F=(F+A+K[i]+M[g])>>>0;A=D;D=C;C=B;B=(B+((F<<S[i])|(F>>>(32-S[i]))))>>>0}
    a0=(a0+A)>>>0;b0=(b0+B)>>>0;c0=(c0+C)>>>0;d0=(d0+D)>>>0}
  var r=new Uint8Array(16),rv=new DataView(r.buffer);rv.setUint32(0,a0,true);rv.setUint32(4,b0,true);rv.setUint32(8,c0,true);rv.setUint32(12,d0,true);
  return r}
window.__md5=md5;
function hex(u){var s='';for(var i=0;i<u.length;i++)s+=(u[i]<16?'0':'')+u[i].toString(16);return s}
var ALGS=[['MD5',null],['SHA-1','SHA-1'],['SHA-256','SHA-256'],['SHA-384','SHA-384'],['SHA-512','SHA-512']];
var current=null,token=0;
async function compute(bytes){
  var my=++token,res={};
  res['MD5']=hex(md5(bytes));
  for(var i=1;i<ALGS.length;i++){var d=await crypto.subtle.digest(ALGS[i][1],bytes);res[ALGS[i][0]]=hex(new Uint8Array(d))}
  if(my!==token)return;current=res;render();
}
function render(){
  var box=$('#hres');if(!current){box.innerHTML='<div class="out">Type text or choose a file.</div>';$('#hmatch').hidden=true;return}
  var up=$('#hupper').checked,h='';
  ALGS.forEach(function(a,i){var v=up?current[a[0]].toUpperCase():current[a[0]];
    h+='<div class="kv"><b>'+a[0]+'</b><span class="out" style="padding:8px 10px" id="hv'+i+'">'+v+'</span><button class="btn ghost sm" data-copy="#hv'+i+'">Copy</button></div>'});
  box.innerHTML=h;match();
}
function match(){
  var m=$('#hmatch'),e=$('#hcmp').value.trim().toLowerCase().replace(/\s+/g,'');
  if(!e||!current){m.hidden=true;return}
  var found=null;for(var k in current){if(current[k]===e){found=k}}
  m.hidden=false;
  if(found){m.className='out mt ok';m.textContent='Match. The expected checksum equals the '+found+' hash.'}
  else{m.className='out mt bad';m.textContent='No match. The expected value does not equal any hash shown. The file or text is different, or you picked the wrong algorithm.'}
}
var enc=new TextEncoder();
function fromText(){var t=$('#htin').value;if(!t){current=null;render();return}compute(enc.encode(t))}
$('#htin').addEventListener('input',fromText);
$('#hupper').addEventListener('change',render);$('#hcmp').addEventListener('input',match);
$('#hfin').addEventListener('change',async function(){
  var f=this.files[0];if(!f)return;
  if(f.size>1.5*1024*1024*1024){$('#hfinfo').innerHTML='<span class="bad">File is too large for the browser to hash in memory (limit about 1.5 GB).</span>';return}
  $('#hfinfo').textContent='Reading '+f.name+' ('+FL.fmtBytes(f.size)+')...';
  try{var buf=new Uint8Array(await f.arrayBuffer());await compute(buf);$('#hfinfo').textContent=f.name+' ('+FL.fmtBytes(f.size)+')'}catch(e){$('#hfinfo').innerHTML='<span class="bad">Could not read the file.</span>'}
});
// switching tabs resets view source
document.querySelectorAll('[data-tabs] .tab').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.p==='h-text')fromText();else{current=null;render()}})});
render();
})();
