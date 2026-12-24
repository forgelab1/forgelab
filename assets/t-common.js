window.FL=(function(){
var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fmtBytes(n){if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(1)+' KB';return (n/1048576).toFixed(2)+' MB'}
function save(blob,name){var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500)}
function copy(text,btn){
  function done(){if(btn){var o=btn.dataset.o||btn.textContent;btn.dataset.o=o;btn.textContent='Copied';setTimeout(function(){btn.textContent=o},1200)}}
  if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(done,fb)}else fb();
  function fb(){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(e){}t.remove();done()}
}
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;var el=document.querySelector(b.getAttribute('data-copy'));if(!el)return;copy(el.value!==undefined&&el.tagName!=='DIV'&&el.tagName!=='PRE'?el.value:el.textContent,b)});
// generic tabs: .tabs[data-tabs] buttons with data-p => panels .tp-panel#id
$$('[data-tabs]').forEach(function(g){var bs=$$('.tab',g);bs.forEach(function(b){b.addEventListener('click',function(){bs.forEach(function(x){x.setAttribute('aria-selected',x===b?'true':'false')});$$('.tpanel',g.parentNode).forEach(function(p){p.hidden=p.id!==b.dataset.p})})})});
return{$:$,$$:$$,esc:esc,fmtBytes:fmtBytes,save:save,copy:copy};
})();
