(function(){var $=FL.$,esc=FL.esc;
function attr(s){return String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function meta(){
  var t=$('#mt').value,d=$('#md').value,u=$('#mu').value,im=$('#mi').value.trim(),sn=$('#ms').value,tw=$('#mtw').value.trim(),kw=$('#mk').value.trim(),rb=$('#mr').value;
  var c=function(el,n,max){el.textContent=n+'/'+max;el.className='small '+(n>max?'warn':'')};c($('#mtc'),t.length,60);c($('#mdc'),d.length,155);
  var L=['<meta charset="UTF-8">','<meta name="viewport" content="width=device-width, initial-scale=1">','<title>'+esc(t)+'</title>','<meta name="description" content="'+attr(d)+'">'];
  if(kw)L.push('<meta name="keywords" content="'+attr(kw)+'">');
  L.push('<meta name="robots" content="'+rb+'">');
  if(u)L.push('<link rel="canonical" href="'+attr(u)+'">');
  L.push('','<!-- Open Graph -->','<meta property="og:type" content="website">','<meta property="og:title" content="'+attr(t)+'">','<meta property="og:description" content="'+attr(d)+'">');
  if(u)L.push('<meta property="og:url" content="'+attr(u)+'">');
  if(sn)L.push('<meta property="og:site_name" content="'+attr(sn)+'">');
  if(im)L.push('<meta property="og:image" content="'+attr(im)+'">');
  L.push('','<!-- Twitter / X -->','<meta name="twitter:card" content="'+(im?'summary_large_image':'summary')+'">','<meta name="twitter:title" content="'+attr(t)+'">','<meta name="twitter:description" content="'+attr(d)+'">');
  if(im)L.push('<meta name="twitter:image" content="'+attr(im)+'">');
  if(tw)L.push('<meta name="twitter:site" content="'+attr(tw.charAt(0)==='@'?tw:'@'+tw)+'">');
  $('#mout').value=L.join('\n');
  var host='';try{host=new URL(u).hostname}catch(e){}
  var cut=function(s,n){return s.length>n?s.slice(0,n-1).trim()+'...':s};
  $('#mpg').innerHTML='<div style="color:#bdc1c6;font-size:12.5px">'+esc(host||'example.com')+'</div><div style="color:#8ab4f8;font-size:19px;margin:2px 0">'+esc(cut(t,60)||'Title')+'</div><div style="color:#bdc1c6;font-size:13.5px">'+esc(cut(d,155))+'</div>';
  $('#mps').innerHTML=(im?'<img src="'+attr(im)+'" alt="" style="width:100%;display:block;aspect-ratio:1.91/1;object-fit:cover;background:#222" onerror="this.style.display=\'none\'">':'<div style="aspect-ratio:1.91/1;background:linear-gradient(135deg,#f5c54255,#ffe9a844);display:grid;place-items:center;color:#fff9;font-size:13px">Add an image URL</div>')+'<div style="padding:12px 14px"><div class="small">'+esc((host||'example.com').toUpperCase())+'</div><div style="font-weight:600;margin:2px 0">'+esc(cut(t,70))+'</div><div class="small">'+esc(cut(d,110))+'</div></div>';
}
['mt','md','mu','mi','ms','mtw','mk','mr'].forEach(function(i){$('#'+i).addEventListener('input',meta);$('#'+i).addEventListener('change',meta)});
function utm(){
  var u=$('#uu').value.trim(),f=function(id){var v=$('#'+id).value.trim();return $('#ulow').checked?v.toLowerCase().replace(/\s+/g,'_'):v};
  var o=$('#uout');
  if(!u){o.className='out mt';o.textContent='Enter your website URL.';return}
  if(!/^https?:\/\//i.test(u))u='https://'+u;
  var url;try{url=new URL(u)}catch(e){o.className='out mt bad';o.textContent='This URL is not valid.';return}
  var P={utm_source:f('usrc'),utm_medium:f('umed'),utm_campaign:f('ucam'),utm_term:f('uter'),utm_content:f('ucon')};
  Object.keys(P).forEach(function(k){if(P[k])url.searchParams.set(k,P[k]);else url.searchParams.delete(k)});
  var miss=!P.utm_source||!P.utm_medium||!P.utm_campaign;
  o.className='out mt'+(miss?' warn':'');o.textContent=url.toString();
  if(miss)o.textContent+='\n\n(Source, medium and campaign are required for a complete UTM link.)';
}
['uu','usrc','umed','ucam','uter','ucon'].forEach(function(i){$('#'+i).addEventListener('input',utm)});$('#ulow').onchange=utm;
meta();utm();
})();
