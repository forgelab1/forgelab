(function(){var $=FL.$,esc=FL.esc;
function b64uToBytes(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';var bin=atob(s),u=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u}
function utf8(u){return new TextDecoder('utf-8',{fatal:true}).decode(u)}
function toB64(str,urlsafe){var u=new TextEncoder().encode(str),b='';for(var i=0;i<u.length;i++)b+=String.fromCharCode(u[i]);var s=btoa(b);return urlsafe?s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):s}
function fromB64(s){s=s.replace(/\s+/g,'');return utf8(b64uToBytes(s))}
// JWT
function dt(n){if(typeof n!=='number')return '';var d=new Date(n*1000);return isNaN(d)?'':d.toLocaleString()+' ('+d.toISOString()+')'}
function decodeJwt(){
  var t=$('#jwt').value.trim().replace(/^Bearer\s+/i,''),box=$('#jwtres');
  if(!t){box.innerHTML='<div class="out">Paste a token first.</div>';return}
  var parts=t.split('.');
  if(parts.length<2||parts.length>3){box.innerHTML='<div class="out bad">This does not look like a JWT. It needs 2 or 3 parts separated by dots.</div>';return}
  try{
    var h=JSON.parse(utf8(b64uToBytes(parts[0]))),p=JSON.parse(utf8(b64uToBytes(parts[1])));
    var html='<div class="stat" style="margin-bottom:12px"><small>Algorithm</small><b>'+esc(h.alg||'?')+'</b>'+(h.alg==='none'?' <span class="bad">(unsigned token)</span>':'')+'</div>';
    var now=Date.now()/1000,s='';
    if(typeof p.exp==='number')s+='<div class="out '+(p.exp<now?'bad':'ok')+'">'+(p.exp<now?'Expired':'Not expired')+': exp = '+esc(dt(p.exp))+'</div>';
    if(typeof p.nbf==='number'&&p.nbf>now)s+='<div class="out warn mt">Not valid yet: nbf = '+esc(dt(p.nbf))+'</div>';
    if(typeof p.iat==='number')s+='<div class="small mt">Issued at (iat): '+esc(dt(p.iat))+'</div>';
    html+=s+'<div class="field mt"><label>Header</label><pre class="out" id="jh">'+esc(JSON.stringify(h,null,2))+'</pre></div><div class="field"><label>Payload</label><pre class="out" id="jp">'+esc(JSON.stringify(p,null,2))+'</pre></div>';
    html+='<div class="btns"><button class="btn green sm" data-copy="#jp">Copy payload</button><button class="btn ghost sm" data-copy="#jh">Copy header</button></div>';
    html+='<div class="out warn mt">Signature not verified. '+(parts.length===3&&parts[2]?'The token has a signature part, but this tool cannot check it.':'This token has no signature part.')+'</div>';
    box.innerHTML=html;
  }catch(e){box.innerHTML='<div class="out bad">Could not decode: the header or payload is not valid Base64URL JSON.</div>'}
}
$('#jwtgo').onclick=decodeJwt;
$('#jwtex').onclick=function(){
  var now=Math.floor(Date.now()/1000);
  var h=toB64(JSON.stringify({alg:'HS256',typ:'JWT'}),true),p=toB64(JSON.stringify({sub:'1234567890',name:'ForgeLab Demo',iat:now,exp:now+3600}),true);
  $('#jwt').value=h+'.'+p+'.'+'c2lnbmF0dXJlLW5vdC1yZWFs';decodeJwt()};
// Base64
$('#b64e').onclick=function(){$('#b64msg').textContent='';$('#b64out').value=toB64($('#b64in').value,$('#b64u').checked)};
$('#b64d').onclick=function(){try{$('#b64out').value=fromB64($('#b64in').value);$('#b64msg').textContent=''}catch(e){$('#b64out').value='';$('#b64msg').innerHTML='<span class="bad">Not valid Base64, or the bytes are not UTF-8 text (it may be a file).</span>'}};
$('#b64swap').onclick=function(){$('#b64in').value=$('#b64out').value;$('#b64out').value=''};
// URL
$('#ure').onclick=function(){$('#urlmsg').textContent='';var v=$('#urlin').value;$('#urlout').value=$('#urfull').checked?encodeURI(v):encodeURIComponent(v)};
$('#urd').onclick=function(){try{var v=$('#urlin').value;$('#urlout').value=$('#urfull').checked?decodeURI(v):decodeURIComponent(v);$('#urlmsg').textContent=''}catch(e){$('#urlout').value='';$('#urlmsg').innerHTML='<span class="bad">Malformed percent-encoding (a % sign is not followed by two hex digits).</span>'}};
})();
