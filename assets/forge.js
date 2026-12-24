(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* ---------- nav: outside click closes ---------- */
var burger=$('#burger'), menu=$('#menu');
function setMenu(o){menu.classList.toggle('open',o);burger.setAttribute('aria-expanded',o?'true':'false');burger.setAttribute('aria-label',o?'Close menu':'Open menu');}
burger.addEventListener('click',function(e){e.stopPropagation();setMenu(!menu.classList.contains('open'));});
document.addEventListener('click',function(e){if(menu.classList.contains('open')&&!menu.contains(e.target)&&!burger.contains(e.target))setMenu(false);});
document.addEventListener('touchstart',function(e){if(menu.classList.contains('open')&&!menu.contains(e.target)&&!burger.contains(e.target))setMenu(false);},{passive:true});
document.addEventListener('keydown',function(e){if(e.key==='Escape')setMenu(false);});
$$('#menu a').forEach(function(a){a.addEventListener('click',function(){setMenu(false);});});
window.addEventListener('scroll',function(){if(menu.classList.contains('open'))setMenu(false);},{passive:true});
window.addEventListener('resize',function(){if(innerWidth>820)setMenu(false);});

/* ---------- section dots + reveal + active link ---------- */
var secs=$$('section.snap'), dots=$$('#dots button'), links=$$('#menu a[href^="#"]');
dots.forEach(function(d){d.addEventListener('click',function(){var t=document.getElementById(d.dataset.t);if(t)t.scrollIntoView({behavior:'smooth'});});});
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    if(en.isIntersecting){en.target.classList.add('in');var id=en.target.id;
      dots.forEach(function(d){d.classList.toggle('on',d.dataset.t===id);});
      links.forEach(function(a){a.classList.toggle('active',a.getAttribute('href')==='#'+id);});}
  });},{threshold:.12});
  secs.forEach(function(s){io.observe(s);});
}else{secs.forEach(function(s){s.classList.add('in');});}
// safety: never leave content hidden
secs.forEach(function(s){s.classList.add('in');});

})();
