(function(){var $=FL.$;
function rnd(n){if(n<=0)return 0;var lim=Math.floor(4294967296/n)*n,b=new Uint32Array(1);do{crypto.getRandomValues(b)}while(b[0]>=lim);return b[0]%n}
function pick(set,len){var s='';for(var i=0;i<len;i++)s+=set[rnd(set.length)];return s}
// password
var L='abcdefghijklmnopqrstuvwxyz',U='ABCDEFGHIJKLMNOPQRSTUVWXYZ',D='0123456789',S='!@#$%^&*()-_=+[]{};:,.?/';
function pw(){
  var len=+$('#pwlen').value;$('#pwlenv').textContent=len;
  var amb=$('#pwa').checked,strip=function(x){return amb?x.replace(/[O0lI1|]/g,''):x};
  var sets=[];if($('#pwl').checked)sets.push(strip(L));if($('#pwu').checked)sets.push(strip(U));if($('#pwd').checked)sets.push(strip(D));if($('#pws').checked)sets.push(S);
  if(!sets.length){$('#pwout').textContent='Select at least one character type';$('#pwinfo').textContent='';$('#pwbar').style.width='0';return}
  var all=sets.join(''),chars=[];
  sets.forEach(function(s){chars.push(s[rnd(s.length)])});
  while(chars.length<len)chars.push(all[rnd(all.length)]);
  chars=chars.slice(0,Math.max(len,sets.length));
  for(var i=chars.length-1;i>0;i--){var j=rnd(i+1),t=chars[i];chars[i]=chars[j];chars[j]=t}
  $('#pwout').textContent=chars.join('');
  var bits=Math.round(chars.length*Math.log2(all.length)),lab=bits<45?'Weak':bits<65?'Fair':bits<90?'Strong':'Very strong';
  $('#pwinfo').textContent=lab+': about '+bits+' bits of entropy, '+all.length+' possible characters.';
  var b=$('#pwbar');b.style.width=Math.min(100,bits/1.28)+'%';b.style.background=bits<45?'#ff7b7b':bits<65?'#f0a030':'#ffe9a8';
}
$('#pwgen').onclick=pw;$('#pwlen').oninput=pw;['pwl','pwu','pwd','pws','pwa'].forEach(function(i){$('#'+i).onchange=pw});
// uuid
function uuid(){var b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;var h=Array.prototype.map.call(b,function(x){return(x<16?'0':'')+x.toString(16)}).join('');return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20)}
window.__uuid=uuid;
function ug(){var n=+$('#ucount').value,a=[];for(var i=0;i<n;i++){var u=uuid();if($('#uno').checked)u=u.replace(/-/g,'');if($('#uup').checked)u=u.toUpperCase();a.push(u)}$('#uout').value=a.join('\n')}
$('#ugen').onclick=ug;['ucount','uup','uno'].forEach(function(i){$('#'+i).onchange=ug});
// key
function kg(){
  var len=Math.max(8,Math.min(128,+$('#klen').value||32)),f=$('#kfmt').value,set=f==='hex'?'0123456789abcdef':f==='b62'?D+U+L:U+L+D+'-_';
  $('#kout').textContent=$('#kpre').value+pick(set,len);
  $('#kinfo').textContent='Random part: about '+Math.round(len*Math.log2(set.length))+' bits ('+len+' characters, '+set.length+' symbols).';
}
$('#kgen').onclick=kg;['klen','kfmt','kpre'].forEach(function(i){$('#'+i).oninput=kg});
document.querySelectorAll('[data-tabs] .tab').forEach(function(b){b.addEventListener('click',function(){if(b.dataset.p==='g-uuid'&&!$('#uout').value)ug()})});
pw();kg();ug();
})();
