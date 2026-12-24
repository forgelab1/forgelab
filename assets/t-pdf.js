(function(){var $=FL.$,esc=FL.esc,PD=PDFLib.PDFDocument;
function msg(id,t,cls){var e=$(id);e.className='small mt '+(cls||'');e.textContent=t}
function readBuf(f){return f.arrayBuffer()}
function stem(n){return n.replace(/\.[^.]+$/,'')}
function openPdf(buf){return PD.load(buf)}
function errText(e){return /encrypt/i.test(e.message)?'This PDF is password-protected. Remove the password first.':'Could not read this PDF ('+e.message+').'}
function listUI(box,arr,render){
  box.innerHTML=arr.map(function(it,i){return '<div class="kv" style="grid-template-columns:1fr auto"><span style="word-break:break-all">'+(i+1)+'. '+esc(it.file.name)+' <span class="small">'+FL.fmtBytes(it.file.size)+(it.extra||'')+'</span></span><span class="btns" style="margin:0"><button class="btn ghost sm" data-a="up" data-i="'+i+'" aria-label="Move up">&uarr;</button><button class="btn ghost sm" data-a="dn" data-i="'+i+'" aria-label="Move down">&darr;</button><button class="btn ghost sm" data-a="rm" data-i="'+i+'" aria-label="Remove">&times;</button></span></div>'}).join('');
  box.onclick=function(e){var b=e.target.closest('button');if(!b)return;var i=+b.dataset.i,a=b.dataset.a;
    if(a==='rm')arr.splice(i,1);else if(a==='up'&&i>0){var t=arr[i];arr[i]=arr[i-1];arr[i-1]=t}else if(a==='dn'&&i<arr.length-1){var t2=arr[i];arr[i]=arr[i+1];arr[i+1]=t2}render()}
}
// merge
var M=[];
function mr(){listUI($('#mlist'),M,mr);$('#mgo').disabled=M.length<2}
$('#mfiles').onchange=function(){Array.prototype.forEach.call(this.files,function(f){M.push({file:f})});this.value='';mr()};
$('#mgo').onclick=async function(){
  try{msg('#mmsg','Merging...');var out=await PD.create(),pages=0;
    for(var i=0;i<M.length;i++){var d=await openPdf(await readBuf(M[i].file));var ps=await out.copyPages(d,d.getPageIndices());ps.forEach(function(p){out.addPage(p)});pages+=ps.length}
    var bytes=await out.save();FL.save(new Blob([bytes],{type:'application/pdf'}),'merged.pdf');msg('#mmsg','Done: '+pages+' pages, '+FL.fmtBytes(bytes.length)+'.','ok')
  }catch(e){msg('#mmsg',errText(e),'bad')}};
// split
var S=null;
function parseRanges(t,n){var set=[],seen={};t.split(',').forEach(function(p){p=p.trim();if(!p)return;var m=/^(\d+)(?:\s*-\s*(\d+))?$/.exec(p);if(!m)throw new Error('Cannot understand "'+p+'"');var a=+m[1],b=m[2]?+m[2]:a;if(a<1||b<a||b>n)throw new Error('"'+p+'" is outside 1-'+n);for(var i=a;i<=b;i++)if(!seen[i]){seen[i]=1;set.push(i-1)}});return set}
window.__ranges=parseRanges;
$('#sfile').onchange=async function(){var f=this.files[0];S=null;$('#sgo').disabled=$('#sall').disabled=true;if(!f)return;
  try{var d=await openPdf(await readBuf(f));S={f:f,d:d,n:d.getPageCount()};$('#sinfo').textContent=f.name+': '+S.n+' pages';$('#sgo').disabled=$('#sall').disabled=false;msg('#smsg','')}catch(e){$('#sinfo').textContent='';msg('#smsg',errText(e),'bad')}};
$('#sgo').onclick=async function(){
  try{var idx=parseRanges($('#sranges').value,S.n);if(!idx.length)throw new Error('Enter page numbers like 1-3, 5');
    var out=await PD.create(),ps=await out.copyPages(S.d,idx);ps.forEach(function(p){out.addPage(p)});var bytes=await out.save();
    FL.save(new Blob([bytes],{type:'application/pdf'}),stem(S.f.name)+'-pages.pdf');msg('#smsg','Done: '+idx.length+' pages extracted.','ok')}catch(e){msg('#smsg',e.message,'bad')}};
$('#sall').onclick=async function(){
  try{msg('#smsg','Splitting...');var z=new JSZip(),pad=String(S.n).length;
    for(var i=0;i<S.n;i++){var o=await PD.create(),p=await o.copyPages(S.d,[i]);o.addPage(p[0]);z.file(stem(S.f.name)+'-page-'+String(i+1).padStart(pad,'0')+'.pdf',await o.save())}
    var blob=await z.generateAsync({type:'blob'});FL.save(blob,stem(S.f.name)+'-pages.zip');msg('#smsg','Done: '+S.n+' PDFs in a ZIP file.','ok')}catch(e){msg('#smsg',e.message,'bad')}};
// images
var I=[];
function ir(){listUI($('#ilist'),I,ir);$('#igo').disabled=!I.length}
$('#ifiles').onchange=function(){Array.prototype.forEach.call(this.files,function(f){I.push({file:f})});this.value='';ir()};
function toCanvasBlob(f,type){return createImageBitmap(f).then(function(bm){var c=document.createElement('canvas');c.width=bm.width;c.height=bm.height;var x=c.getContext('2d');if(type==='image/jpeg'){x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height)}x.drawImage(bm,0,0);return new Promise(function(r){c.toBlob(function(b){r({blob:b,w:c.width,h:c.height})},type,.92)})})}
$('#igo').onclick=async function(){
  try{msg('#imsg','Creating PDF...');var out=await PD.create(),sz=$('#ipage').value,PS={a4:[595.28,841.89],letter:[612,792]};
    for(var i=0;i<I.length;i++){var f=I[i].file,img,t=f.type;
      if(t==='image/jpeg')img=await out.embedJpg(await readBuf(f));
      else if(t==='image/png')img=await out.embedPng(await readBuf(f));
      else{var r=await toCanvasBlob(f,'image/jpeg');img=await out.embedJpg(await readBuf(r.blob))}
      var w=img.width,h=img.height,page;
      if(sz==='fit'){page=out.addPage([w,h]);page.drawImage(img,{x:0,y:0,width:w,height:h})}
      else{var P=PS[sz],pw=P[0],ph=P[1];if(w>h){var tmp=pw;pw=ph;ph=tmp}page=out.addPage([pw,ph]);var m=28,s=Math.min((pw-2*m)/w,(ph-2*m)/h),dw=w*s,dh=h*s;page.drawImage(img,{x:(pw-dw)/2,y:(ph-dh)/2,width:dw,height:dh})}}
    var bytes=await out.save();FL.save(new Blob([bytes],{type:'application/pdf'}),'images.pdf');msg('#imsg','Done: '+I.length+' pages, '+FL.fmtBytes(bytes.length)+'.','ok')
  }catch(e){msg('#imsg','Could not create the PDF: '+e.message,'bad')}};
})();
