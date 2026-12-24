(function(){var $=FL.$,esc=FL.esc;
var inp=$('#jin'),out=$('#jout'),st=$('#jstatus');
function indent(){var v=document.querySelector('input[name=ind]:checked').value;return v==='t'?'\t':+v}
function lc(text,pos){var l=1,c=1;for(var i=0;i<pos&&i<text.length;i++){if(text[i]==='\n'){l++;c=1}else c++}return{l:l,c:c}}
function parse(t){
  try{return{v:JSON.parse(t)}}catch(e){
    var m=/position (\d+)/.exec(e.message),msg=e.message,loc='';
    if(m){var p=lc(t,+m[1]);loc=' (line '+p.l+', column '+p.c+')'}
    else{var m2=/line (\d+) column (\d+)/.exec(e.message);if(m2)loc=' (line '+m2[1]+', column '+m2[2]+')'}
    return{err:msg+loc}}}
function sortKeys(v){if(Array.isArray(v))return v.map(sortKeys);if(v&&typeof v==='object'){var o={};Object.keys(v).sort().forEach(function(k){o[k]=sortKeys(v[k])});return o}return v}
function count(v){var o=0,a=0,k=0;(function w(x){if(Array.isArray(x)){a++;x.forEach(w)}else if(x&&typeof x==='object'){o++;Object.keys(x).forEach(function(q){k++;w(x[q])})}})(v);return o+' objects, '+a+' arrays, '+k+' keys'}
function run(mode){
  var t=inp.value;if(!t.trim()){st.className='out mt';st.textContent='Paste JSON above.';out.value='';return}
  var r=parse(t);
  if(r.err){st.className='out mt bad';st.textContent='Invalid JSON: '+r.err;out.value='';return}
  var v=r.v;if(mode==='sort')v=sortKeys(v);
  out.value=mode==='min'?JSON.stringify(v):JSON.stringify(v,null,indent());
  st.className='out mt ok';st.textContent='Valid JSON. '+count(r.v)+'. Output '+out.value.length+' characters.';
}
$('#jf').onclick=function(){run('fmt')};$('#jm').onclick=function(){run('min')};$('#js').onclick=function(){run('sort')};
$('#jclr').onclick=function(){inp.value='';out.value='';st.className='out mt';st.textContent='Paste JSON above.'};
$('#jdl').onclick=function(){if(out.value)FL.save(new Blob([out.value],{type:'application/json'}),'forgelab.json')};
inp.addEventListener('input',function(){if(inp.value.length<200000)run('fmt')});
// diff
function type(x){return x===null?'null':Array.isArray(x)?'array':typeof x}
function diff(a,b,path,res){
  var ta=type(a),tb=type(b);
  if(ta!==tb){res.push({k:'chg',p:path,a:a,b:b});return}
  if(ta==='object'){var keys={};Object.keys(a).concat(Object.keys(b)).forEach(function(k){keys[k]=1});
    Object.keys(keys).forEach(function(k){var np=path?path+'.'+k:k;
      if(!(k in a))res.push({k:'add',p:np,b:b[k]});else if(!(k in b))res.push({k:'del',p:np,a:a[k]});else diff(a[k],b[k],np,res)})}
  else if(ta==='array'){var n=Math.max(a.length,b.length);for(var i=0;i<n;i++){var np=path+'['+i+']';
      if(i>=a.length)res.push({k:'add',p:np,b:b[i]});else if(i>=b.length)res.push({k:'del',p:np,a:a[i]});else diff(a[i],b[i],np,res)}}
  else if(a!==b)res.push({k:'chg',p:path,a:a,b:b});
}
var short=function(v){var s=JSON.stringify(v);return s&&s.length>120?s.slice(0,117)+'...':s};
$('#dgo').onclick=function(){
  var A=parse($('#da').value),B=parse($('#db').value),box=$('#dres');
  if(A.err||B.err){box.innerHTML='<div class="out bad">'+(A.err?'JSON A: '+esc(A.err)+'\n':'')+(B.err?'JSON B: '+esc(B.err):'')+'</div>';return}
  var res=[];diff(A.v,B.v,'',res);
  if(!res.length){box.innerHTML='<div class="out ok">Both JSON values are identical.</div>';return}
  var c={add:0,del:0,chg:0};res.forEach(function(r){c[r.k]++});
  var h='<div class="out mt"><span class="ok">'+c.add+' added</span> &middot; <span class="bad">'+c.del+' removed</span> &middot; <span class="warn">'+c.chg+' changed</span></div><table class="tb mt"><tr><th>Path</th><th>Change</th><th>A</th><th>B</th></tr>';
  res.forEach(function(r){var lab=r.k==='add'?'<span class="ok">added</span>':r.k==='del'?'<span class="bad">removed</span>':'<span class="warn">changed</span>';
    h+='<tr><td><code>'+esc(r.p||'(root)')+'</code></td><td>'+lab+'</td><td>'+(r.k==='add'?'':'<code>'+esc(short(r.a))+'</code>')+'</td><td>'+(r.k==='del'?'':'<code>'+esc(short(r.b))+'</code>')+'</td></tr>'});
  box.innerHTML=h+'</table>';
};
})();
