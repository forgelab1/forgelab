(function(){var $=FL.$,esc=FL.esc;
var inr=function(n){return '\u20B9'+(+n).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})};
var r2=function(n){return Math.round((n+Number.EPSILON)*100)/100};
// GST
function gst(){
  var rs=$('#grate').value;$('#gcust').hidden=rs!=='c';
  var rate=rs==='c'?(+$('#gcust').value||0):+rs,amt=+$('#gamt').value||0,mode=$('#gmode').value,inter=document.querySelector('input[name=gtype]:checked').value==='inter';
  var base,tax,tot;
  if(mode==='ex'){base=amt;tax=r2(amt*rate/100);tot=r2(base+tax)}else{tot=amt;base=r2(amt/(1+rate/100));tax=r2(tot-base)}
  var st=function(l,v){return '<div class="stat"><small>'+l+'</small><b>'+v+'</b></div>'};
  var h=st('Amount before GST',inr(base));
  if(inter)h+=st('IGST @ '+rate+'%',inr(tax));else h+=st('CGST @ '+rate/2+'%',inr(tax/2))+st('SGST @ '+rate/2+'%',inr(tax-r2(tax/2)));
  h+=st('Total GST',inr(tax))+st('Total with GST',inr(tot));
  $('#gres').innerHTML=h;
}
['gamt','grate','gcust','gmode'].forEach(function(i){$('#'+i).addEventListener('input',gst)});document.querySelectorAll('input[name=gtype]').forEach(function(x){x.onchange=gst});
// EMI
function emiCalc(P,annual,n){var r=annual/12/100;if(r===0)return P/n;var f=Math.pow(1+r,n);return P*r*f/(f-1)}
window.__emi=emiCalc;
function emi(){
  var P=+$('#eamt').value||0,ar=+$('#erate').value||0,t=+$('#eten').value||0,n=Math.round($('#eunit').value==='y'?t*12:t);
  if(P<=0||n<=0){$('#eres').innerHTML='<div class="out">Enter loan amount and tenure.</div>';return}
  var E=emiCalc(P,ar,n),tot=E*n,ti=tot-P,r=ar/12/100;
  var st=function(l,v){return '<div class="stat"><small>'+l+'</small><b>'+v+'</b></div>'};
  $('#eres').innerHTML=st('Monthly EMI',inr(E))+st('Total interest',inr(ti))+st('Total payment',inr(tot))+st('Months',n);
  $('#ebarp').style.width=(P/tot*100)+'%';$('#ebari').style.width=(ti/tot*100)+'%';
  var bal=P,h='<tr><th>Month</th><th>EMI</th><th>Principal</th><th>Interest</th><th>Balance</th></tr>';
  for(var i=1;i<=n&&i<=600;i++){var it=bal*r,pr=E-it;bal=Math.max(0,bal-pr);if(i===n)bal=0;h+='<tr><td>'+i+'</td><td>'+inr(E)+'</td><td>'+inr(pr)+'</td><td>'+inr(it)+'</td><td>'+inr(bal)+'</td></tr>'}
  $('#esched').innerHTML=h;
}
['eamt','erate','eten','eunit'].forEach(function(i){$('#'+i).addEventListener('input',emi)});
// Invoice
var tbody=$('#itab tbody');
function row(d){var tr=document.createElement('tr');
  tr.innerHTML='<td><input type="text" class="in" placeholder="Item" value="'+esc(d.d||'')+'"></td><td><input type="number" class="in" min="0" step="any" value="'+(d.q||1)+'" inputmode="decimal"></td><td><input type="number" class="in" min="0" step="any" value="'+(d.r||'')+'" inputmode="decimal"></td><td><select class="in"><option>0</option><option>5</option><option>12</option><option>18</option><option>28</option><option>40</option></select></td><td><button class="btn ghost sm" aria-label="Remove item" style="padding:6px 10px">&times;</button></td>';
  tr.querySelector('select').value=d.g||'18';
  tr.querySelector('button').onclick=function(){tr.remove();inv()};
  tr.addEventListener('input',inv);tr.addEventListener('change',inv);tbody.appendChild(tr)}
$('#iadd').onclick=function(){row({});inv()};
row({d:'Sample service',q:1,r:1000,g:'18'});
$('#idate').value=new Date().toISOString().slice(0,10);
function inv(){
  var items=[],sub=0,tax=0,byRate={};
  Array.prototype.forEach.call(tbody.rows,function(tr){var f=tr.querySelectorAll('input,select'),q=+f[1].value||0,r=+f[2].value||0,g=+f[3].value||0,amt=r2(q*r),t=r2(amt*g/100);
    if(f[0].value||amt){items.push({d:f[0].value,q:q,r:r,g:g,amt:amt,t:t});sub+=amt;tax+=t;byRate[g]=(byRate[g]||0)+t}});
  var inter=$('#iinter').checked,gs=$('#igst').value.trim().toUpperCase();
  var h='<div class="out" style="white-space:normal;font-family:Inter,sans-serif;background:#fff;color:#111;border-radius:12px;padding:20px">';
  h+='<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px"><div><h2 style="font-size:24px;margin:0 0 6px;color:#111">'+(gs?'TAX INVOICE':'INVOICE')+'</h2><div style="white-space:pre-line">'+esc($('#ifrom').value)+(gs?'\nGSTIN: '+esc(gs):'')+'</div></div><div style="text-align:right"><b>'+esc($('#inum').value)+'</b><br>'+esc($('#idate').value)+'</div></div>';
  h+='<div style="margin:16px 0"><b>Bill to</b><div style="white-space:pre-line">'+esc($('#ito').value)+'</div></div>';
  h+='<table style="width:100%;border-collapse:collapse;font-size:14px"><tr style="background:#f1f3f6;text-align:left"><th style="padding:8px">Description</th><th>Qty</th><th>Rate</th><th>GST</th><th style="text-align:right">Amount</th></tr>';
  items.forEach(function(x){h+='<tr style="border-bottom:1px solid #e3e6ea"><td style="padding:8px">'+esc(x.d)+'</td><td>'+x.q+'</td><td>'+inr(x.r)+'</td><td>'+x.g+'%</td><td style="text-align:right">'+inr(x.amt)+'</td></tr>'});
  h+='</table><div style="margin-top:14px;text-align:right;line-height:1.7">Subtotal: '+inr(sub)+'<br>';
  Object.keys(byRate).sort(function(a,b){return a-b}).forEach(function(g){if(+g===0)return;var t=byRate[g];h+=inter?'IGST @ '+g+'%: '+inr(t)+'<br>':'CGST @ '+g/2+'%: '+inr(t/2)+'<br>SGST @ '+g/2+'%: '+inr(t-r2(t/2))+'<br>'});
  h+='<b style="font-size:18px">Total: '+inr(sub+tax)+'</b></div>';
  if($('#inote').value)h+='<div style="margin-top:14px;white-space:pre-line;border-top:1px solid #e3e6ea;padding-top:10px">'+esc($('#inote').value)+'</div>';
  $('#ipre').innerHTML=h+'</div>';
  window.__inv={sub:sub,tax:tax,total:sub+tax};
}
['ifrom','ito','inum','idate','igst','inote'].forEach(function(i){$('#'+i).addEventListener('input',inv)});$('#iinter').onchange=inv;
$('#iprint').onclick=function(){
  document.body.classList.add('printing-inv');window.print();setTimeout(function(){document.body.classList.remove('printing-inv')},500)};
var st=document.createElement('style');st.textContent='@media print{body.printing-inv .panel>.tabs,body.printing-inv .tpanel:not(#c-inv),body.printing-inv #c-inv>*:not(#ipre){display:none!important}body.printing-inv .eyebrow,body.printing-inv h1,body.printing-inv .sub,body.printing-inv .crumbs{display:none!important}body.printing-inv .tp{padding:0}}';document.head.appendChild(st);
gst();emi();inv();
})();
