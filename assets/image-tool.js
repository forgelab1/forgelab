(function(){
'use strict';
var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
/* ---------- image tool ---------- */
var state={mode:'convert',type:'image/png',items:[]};
var EXT={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'};
var NAME={'image/png':'PNG','image/jpeg':'JPG','image/webp':'WebP'};
var fileIn=$('#file'), drop=$('#drop'), queue=$('#queue'), actions=$('#actions'), go=$('#go'), dlAll=$('#dlAll');

function fmtBytes(n){if(n<1024)return n+' B';if(n<1048576)return (n/1024).toFixed(n<10240?1:0)+' KB';return (n/1048576).toFixed(2)+' MB';}
function show(el,on){el.classList.toggle('hide',!on);}

function refreshUI(){
  var m=state.mode;
  $$('.tab').forEach(function(t){t.setAttribute('aria-selected',t.dataset.mode===m?'true':'false');});
  $('#goLabel').textContent=m==='convert'?'Convert':m==='resize'?'Resize':'Compress';
  show($('#rzMode'),m==='resize'); show($('#cmax'),m==='compress');
  var rz=$('#rz').value;
  show($('#rzPct'),m==='resize'&&rz==='percent'); show($('#rzW'),m==='resize'&&rz!=='percent'); show($('#rzH'),m==='resize'&&rz==='both');
  show($('#qWrap'),state.type!=='image/png');
  $('#toFmt').textContent=NAME[state.type];
  $$('.fmt').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.f===state.type?'true':'false');});
  $('#fromHint').textContent=state.items.length?(state.items.length+' file'+(state.items.length>1?'s':'')):'JPG, PNG, WebP, GIF, BMP';
  var kinds=state.items.map(function(i){return (i.file.type.split('/')[1]||'img').replace('jpeg','jpg').replace('svg+xml','svg').toUpperCase();});
  var uniq=kinds.filter(function(k,i){return kinds.indexOf(k)===i;});
  $('#fromFmt').textContent=uniq.length===1?uniq[0]:(uniq.length?'MIXED':'ANY');
  show(actions,state.items.length>0);
  dlAll.disabled=!state.items.some(function(i){return i.out;});
}
$$('.tab').forEach(function(t){t.addEventListener('click',function(){
  state.mode=t.dataset.mode;
  if(state.mode==='compress'&&state.type==='image/png'){state.type='image/webp';}
  refreshUI();
});});
$$('.fmt').forEach(function(b){b.addEventListener('click',function(){state.type=b.dataset.f;refreshUI();});});
$('#q').addEventListener('input',function(){$('#qv').textContent=this.value;});
$('#pct').addEventListener('input',function(){$('#pctv').textContent=this.value;});
$('#rz').addEventListener('change',refreshUI);
/* tool cards jump to the right tab */
$$('.card[data-mode]').forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();state.mode=c.dataset.mode;if(state.mode==='compress'&&state.type==='image/png')state.type='image/webp';refreshUI();document.getElementById('home').scrollIntoView({behavior:'smooth'});});});

function addFiles(list){
  var arr=Array.prototype.slice.call(list).filter(function(f){return /^image\//.test(f.type)||/\.(jpe?g|png|webp|gif|bmp|svg|avif)$/i.test(f.name);});
  if(!arr.length){return;}
  arr.slice(0,30).forEach(function(f){
    var it={file:f,url:URL.createObjectURL(f),out:null,outUrl:null,err:null};
    state.items.push(it);
  });
  renderQueue(); refreshUI();
}
fileIn.addEventListener('change',function(){addFiles(fileIn.files);fileIn.value='';});
['dragenter','dragover'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add('over');});});
['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove('over');});});
drop.addEventListener('drop',function(e){if(e.dataTransfer&&e.dataTransfer.files)addFiles(e.dataTransfer.files);});
document.addEventListener('paste',function(e){var fs=[];if(e.clipboardData&&e.clipboardData.items){for(var i=0;i<e.clipboardData.items.length;i++){var f=e.clipboardData.items[i].getAsFile();if(f)fs.push(f);}}if(fs.length)addFiles(fs);});

function renderQueue(){
  queue.innerHTML='';
  state.items.forEach(function(it){
    var row=document.createElement('div');row.className='row';
    var img=document.createElement('img');img.alt='';img.src=it.outUrl||it.url;
    var mid=document.createElement('div');
    var nm=document.createElement('div');nm.className='nm';nm.textContent=it.out?it.outName:it.file.name;
    var meta=document.createElement('div');meta.className='meta';
    if(it.err){meta.innerHTML='<span class="err"></span>';meta.firstChild.textContent=it.err;}
    else if(it.out){var d=Math.round((1-it.out.size/it.file.size)*100);meta.innerHTML=fmtBytes(it.file.size)+' &rarr; <b>'+fmtBytes(it.out.size)+'</b> ('+(d>=0?'-'+d:'+'+(-d))+'%) &middot; '+it.w+'&times;'+it.h;}
    else meta.textContent=fmtBytes(it.file.size)+' &middot; ready';
    if(!it.out&&!it.err)meta.innerHTML=fmtBytes(it.file.size)+' &middot; ready';
    mid.appendChild(nm);mid.appendChild(meta);
    row.appendChild(img);row.appendChild(mid);
    if(it.out){var a=document.createElement('a');a.className='btn green';a.style.padding='10px 14px';a.href=it.outUrl;a.download=it.outName;a.innerHTML='<svg class="i"><use href="#i-download"/></svg>';a.setAttribute('aria-label','Download '+it.outName);row.appendChild(a);}
    else{var x=document.createElement('button');x.className='btn ghost';x.style.padding='10px 14px';x.textContent='\u2715';x.setAttribute('aria-label','Remove');x.onclick=function(){URL.revokeObjectURL(it.url);state.items.splice(state.items.indexOf(it),1);renderQueue();refreshUI();};row.appendChild(x);}
    queue.appendChild(row);
  });
}

function loadBitmap(file,url){
  if(window.createImageBitmap){
    return createImageBitmap(file,{imageOrientation:'from-image'}).catch(function(){return createImageBitmap(file);}).catch(function(){return viaImg(url);});
  }
  return viaImg(url);
}
function viaImg(url){return new Promise(function(res,rej){var im=new Image();im.onload=function(){res(im);};im.onerror=function(){rej(new Error('Cannot open this image'));};im.src=url;});}
function dims(bw,bh){
  var m=state.mode,w=bw,h=bh;
  if(m==='resize'){
    var how=$('#rz').value;
    if(how==='percent'){var p=+$('#pct').value/100;w=Math.round(bw*p);h=Math.round(bh*p);}
    else{var tw=parseInt($('#w').value,10),th=parseInt($('#h').value,10);
      if(how==='width'){if(tw>0){w=tw;h=Math.round(bh*tw/bw);}}
      else{if(tw>0&&th>0){w=tw;h=th;}else if(tw>0){w=tw;h=Math.round(bh*tw/bw);}else if(th>0){h=th;w=Math.round(bw*th/bh);}}}
  }else if(m==='compress'){
    var mx=+$('#maxd').value;if(mx>0&&Math.max(bw,bh)>mx){var s=mx/Math.max(bw,bh);w=Math.round(bw*s);h=Math.round(bh*s);}
  }
  return {w:Math.max(1,Math.min(w,12000)),h:Math.max(1,Math.min(h,12000))};
}
function toBlob(cv,type,q){return new Promise(function(res){cv.toBlob(function(b){res(b);},type,q);});}

function runOne(it){
  var type=state.type, q=(+$('#q').value)/100;
  if(it.outUrl){URL.revokeObjectURL(it.outUrl);it.outUrl=null;it.out=null;}
  it.err=null;
  return loadBitmap(it.file,it.url).then(function(bm){
    var bw=bm.width||bm.naturalWidth,bh=bm.height||bm.naturalHeight,d=dims(bw,bh);
    var cv=document.createElement('canvas');cv.width=d.w;cv.height=d.h;var ctx=cv.getContext('2d');
    if(type==='image/jpeg'){ctx.fillStyle='#fff';ctx.fillRect(0,0,d.w,d.h);}
    ctx.imageSmoothingQuality='high';ctx.drawImage(bm,0,0,d.w,d.h);
    if(bm.close)bm.close();
    return toBlob(cv,type,type==='image/png'?undefined:q).then(function(b){
      if(!b)throw new Error('This browser cannot create '+NAME[type]);
      if(b.type&&b.type!==type)throw new Error('This browser cannot create '+NAME[type]+'. Try PNG or JPG.');
      it.out=b;it.w=d.w;it.h=d.h;it.outUrl=URL.createObjectURL(b);
      var base=it.file.name.replace(/\.[^.]+$/,'');
      it.outName=base+(state.mode==='convert'?'':state.mode==='resize'?'-resized':'-compressed')+'.'+EXT[type];
    });
  }).catch(function(e){it.err=(e&&e.message)||'Could not process this file';});
}
go.addEventListener('click',function(){
  if(!state.items.length)return;
  go.disabled=true;var label=$('#goLabel').textContent;$('#goLabel').textContent='Working...';
  var chain=Promise.resolve();
  state.items.forEach(function(it){chain=chain.then(function(){return runOne(it);}).then(function(){renderQueue();});});
  chain.then(function(){go.disabled=false;$('#goLabel').textContent=label;refreshUI();});
});
dlAll.addEventListener('click',function(){
  var outs=state.items.filter(function(i){return i.out;});
  outs.forEach(function(it,idx){setTimeout(function(){var a=document.createElement('a');a.href=it.outUrl;a.download=it.outName;document.body.appendChild(a);a.click();a.remove();},idx*350);});
});
$('#clear').addEventListener('click',function(){state.items.forEach(function(i){URL.revokeObjectURL(i.url);if(i.outUrl)URL.revokeObjectURL(i.outUrl);});state.items=[];renderQueue();refreshUI();});
window.__forge=state; /* handy for debugging */
refreshUI();
})();
