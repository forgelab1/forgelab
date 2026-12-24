(function(){var $=FL.$;var cv=$('#qc'),cur=null,tab='q-txt';
function text(){return tab==='q-wifi'?QR.wifi({ssid:$('#wn').value,pass:$('#wp').value,sec:$('#ws').value,hidden:$('#wh').checked}):$('#qt').value}
function lum(h){var n=parseInt(h.slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255;return .2126*r+.7152*g+.0722*b}
function draw(){
  var m=$('#qmsg');m.className='small';m.textContent='';
  if(tab==='q-wifi'&&!$('#wn').value){cur=null;cv.getContext('2d').clearRect(0,0,cv.width,cv.height);$('#qinfo').textContent='Enter the network name.';return}
  var t=text();if(!t){cur=null;$('#qinfo').textContent='Type something to make a QR code.';return}
  try{cur=QR.encode(t,$('#qe').value)}catch(e){cur=null;m.className='small bad';m.textContent=e.message;return}
  QR.toCanvas(cur,cv,{px:420,fg:$('#qf').value,bg:$('#qb').value});
  $('#qinfo').textContent='Version '+cur.version+' ('+cur.size+' x '+cur.size+' dots), level '+cur.ecl;
  if(lum($('#qf').value)>=lum($('#qb').value)-60){m.className='small warn';m.textContent='Low contrast or inverted colours: many scanners will fail. Use dark dots on a light background.'}
}
['qt','wn','wp','ws','wh','qe','qf','qb'].forEach(function(i){$('#'+i).addEventListener('input',draw);$('#'+i).addEventListener('change',draw)});
document.querySelectorAll('[data-tabs] .tab').forEach(function(b){b.addEventListener('click',function(){tab=b.dataset.p;draw()})});
function opts(){return{fg:$('#qf').value,bg:$('#qb').value}}
$('#qpng').onclick=function(){if(!cur)return;var c=document.createElement('canvas');QR.toCanvas(cur,c,{px:+$('#qs').value,fg:$('#qf').value,bg:$('#qb').value});c.toBlob(function(b){FL.save(b,'forgelab-qr.png')},'image/png')};
$('#qsvg').onclick=function(){if(!cur)return;var o=opts();o.px=+$('#qs').value;FL.save(new Blob([QR.toSVG(cur,o)],{type:'image/svg+xml'}),'forgelab-qr.svg')};
window.__qrcur=function(){return cur};
draw();
})();
