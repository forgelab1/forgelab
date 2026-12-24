(function(){var $=FL.$,esc=FL.esc;
var CH=[['.','Any character except newline'],['\\d','Digit 0-9'],['\\D','Not a digit'],['\\w','Letter, digit or underscore'],['\\W','Not a word character'],['\\s','Whitespace'],['\\S','Not whitespace'],['\\b','Word boundary'],['^','Start of text (or line with m)'],['$','End of text (or line with m)'],['[abc]','Any one of a, b, c'],['[^abc]','Anything except a, b, c'],['[a-z]','Range a to z'],['a|b','a or b'],['(...)','Capture group'],['(?:...)','Non-capturing group'],['(?<name>...)','Named group'],['a*','Zero or more'],['a+','One or more'],['a?','Zero or one'],['a{3}','Exactly 3'],['a{2,5}','2 to 5'],['a+?','Lazy (as few as possible)'],['(?=...)','Lookahead'],['(?!...)','Negative lookahead'],['(?<=...)','Lookbehind'],['\\1','Back-reference to group 1'],['[0-9]{10}','Ten digits (e.g. phone)'],['[\\w.+-]+@[\\w-]+\\.[\\w.]+','Simple email'],['https?:\\/\\/[^\\s]+','Simple URL']];
var tb=$('#rcheat');CH.forEach(function(r){var tr=document.createElement('tr');tr.style.cursor='pointer';tr.innerHTML='<td><code>'+esc(r[0])+'</code></td><td>'+esc(r[1])+'</td>';tr.onclick=function(){var e=$('#rx');e.value+=r[0];e.focus();run()};tb.appendChild(tr)});
function run(){
  var src=$('#rx').value,fl=$('#rf').value.replace(/[^dgimsuvy]/g,''),text=$('#rt').value,err=$('#rxerr'),hl=$('#rhl'),det=$('#rdet'),rep=$('#rrout');
  err.hidden=true;
  if(!src){hl.textContent=text;det.textContent='Enter a pattern.';rep.textContent='';$('#rcount').textContent='';return}
  var re;try{re=new RegExp(src,fl.indexOf('g')<0?fl+'g':fl)}catch(e){err.hidden=false;err.textContent=e.message;hl.textContent=text;det.textContent='';rep.textContent='';$('#rcount').textContent='';return}
  var hasG=fl.indexOf('g')>=0,ms=[],m,guard=0;
  if(fl.indexOf('d')<0){}
  re.lastIndex=0;
  while((m=re.exec(text))!==null&&guard++<5000){ms.push(m);if(m[0]===''){re.lastIndex++}if(!hasG)break}
  var h='',last=0;
  ms.forEach(function(x,i){var s=x.index,e=s+x[0].length;h+=esc(text.slice(last,s))+'<mark class="'+(i%2?'hl2':'hl')+'">'+(x[0]===''?'&#8203;':esc(x[0]))+'</mark>';last=e});
  h+=esc(text.slice(last));hl.innerHTML=h||'&nbsp;';
  $('#rcount').textContent='('+ms.length+(ms.length===1?' match)':' matches)');
  if(!ms.length)det.innerHTML='<span class="warn">No matches.</span>';
  else det.innerHTML=ms.slice(0,200).map(function(x,i){var s='<b>#'+(i+1)+'</b> at '+x.index+': <span class="ok">'+esc(JSON.stringify(x[0]))+'</span>';
    for(var g=1;g<x.length;g++)s+='\n   group '+g+': '+(x[g]===undefined?'<span class="small">(no match)</span>':esc(JSON.stringify(x[g])));
    if(x.groups)Object.keys(x.groups).forEach(function(k){s+='\n   '+esc(k)+': '+esc(JSON.stringify(x.groups[k]))});return s}).join('\n\n')+(ms.length>200?'\n\n... first 200 shown':'');
  try{var r2=new RegExp(src,fl);rep.textContent=$('#rrep').value===''&&!$('#rrep').dataset.t?'':text.replace(r2,$('#rrep').value)}catch(e){rep.textContent=''}
}
['rx','rf','rt','rrep'].forEach(function(id){$('#'+id).addEventListener('input',function(){if(id==='rrep')this.dataset.t='1';run()})});
run();
})();
