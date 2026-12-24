/* ForgeLab QR encoder: byte mode (UTF-8), versions 1-10, EC L/M/Q/H. */
(function(root){
'use strict';
var EXP=new Array(512),LOG=new Array(256);
(function(){var x=1;for(var i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&256)x^=0x11d}for(i=255;i<512;i++)EXP[i]=EXP[i-255]})();
function gmul(a,b){return a&&b?EXP[LOG[a]+LOG[b]]:0}
function rsGen(n){var g=[1];for(var i=0;i<n;i++){var ng=new Array(g.length+1).fill(0);for(var j=0;j<g.length;j++){ng[j]^=g[j];ng[j+1]^=gmul(g[j],EXP[i])}g=ng}return g}
function rsEnc(data,n){var g=rsGen(n),r=new Array(n).fill(0);
  data.forEach(function(b){var f=b^r.shift();r.push(0);for(var i=0;i<n;i++)r[i]^=gmul(g[i+1],f)});return r}
// [ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data]
var T={
L:[null,[7,1,19,0,0],[10,1,34,0,0],[15,1,55,0,0],[20,1,80,0,0],[26,1,108,0,0],[18,2,68,0,0],[20,2,78,0,0],[24,2,97,0,0],[30,2,116,0,0],[18,2,68,2,69]],
M:[null,[10,1,16,0,0],[16,1,28,0,0],[26,1,44,0,0],[18,2,32,0,0],[24,2,43,0,0],[16,4,27,0,0],[18,4,31,0,0],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44]],
Q:[null,[13,1,13,0,0],[22,1,22,0,0],[18,2,17,0,0],[26,2,24,0,0],[18,2,15,2,16],[24,4,19,0,0],[18,2,14,4,15],[22,4,18,2,19],[20,4,16,4,17],[24,6,19,2,20]],
H:[null,[17,1,9,0,0],[28,1,16,0,0],[22,2,13,0,0],[16,4,9,0,0],[22,2,11,2,12],[28,4,15,0,0],[26,4,13,1,14],[26,4,14,2,15],[24,4,12,4,13],[28,6,15,2,16]]};
var FMT={L:1,M:0,Q:3,H:2};
var ALIGN=[null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50]];
function dataCap(v,e){var t=T[e][v];return t[1]*t[2]+t[3]*t[4]}
function utf8(s){return Array.prototype.slice.call(new TextEncoder().encode(s))}
function pickVersion(len,e){for(var v=1;v<=10;v++){var bits=4+(v<10?8:16)+8*len;if(bits<=dataCap(v,e)*8)return v}return 0}
function encode(text,ecl){
  ecl=ecl||'M';var bytes=utf8(text),v=pickVersion(bytes.length,ecl);
  if(!v)throw new Error('Text is too long for this QR generator (max about '+(dataCap(10,ecl)-3)+' bytes at level '+ecl+').');
  var bb=[];function put(val,n){for(var i=n-1;i>=0;i--)bb.push((val>>>i)&1)}
  put(4,4);put(bytes.length,v<10?8:16);bytes.forEach(function(b){put(b,8)});
  var cap=dataCap(v,ecl)*8;put(0,Math.min(4,cap-bb.length));while(bb.length%8)bb.push(0);
  var cw=[];for(var i=0;i<bb.length;i+=8){var x=0;for(var j=0;j<8;j++)x=x*2+bb[i+j];cw.push(x)}
  for(var pad=0xEC;cw.length<dataCap(v,ecl);pad^=0xEC^0x11)cw.push(pad);
  var t=T[ecl][v],blocks=[],pos=0,k;
  for(k=0;k<t[1]+t[3];k++){var n=k<t[1]?t[2]:t[4];blocks.push({d:cw.slice(pos,pos+n)});pos+=n}
  blocks.forEach(function(b){b.e=rsEnc(b.d,t[0])});
  var out=[],maxd=Math.max(t[2],t[4]);
  for(i=0;i<maxd;i++)blocks.forEach(function(b){if(i<b.d.length)out.push(b.d[i])});
  for(i=0;i<t[0];i++)blocks.forEach(function(b){out.push(b.e[i])});
  var size=17+4*v,M=[],F=[];
  for(i=0;i<size;i++){M.push(new Array(size).fill(false));F.push(new Array(size).fill(false))}
  function setF(x,y,d){M[y][x]=!!d;F[y][x]=true}
  for(i=0;i<size;i++){setF(6,i,i%2===0);setF(i,6,i%2===0)}
  function finder(cx,cy){for(var dy=-4;dy<=4;dy++)for(var dx=-4;dx<=4;dx++){var d=Math.max(Math.abs(dx),Math.abs(dy)),x=cx+dx,y=cy+dy;if(x>=0&&x<size&&y>=0&&y<size)setF(x,y,d!==2&&d!==4)}}
  finder(3,3);finder(size-4,3);finder(3,size-4);
  var ap=ALIGN[v];
  ap.forEach(function(ax,a){ap.forEach(function(ay,b){var last=ap.length-1;if((a===0&&b===0)||(a===0&&b===last)||(a===last&&b===0))return;
    for(var dy=-2;dy<=2;dy++)for(var dx=-2;dx<=2;dx++)setF(ax+dx,ay+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1)})});
  function fmt(mask){var d=(FMT[ecl]<<3)|mask,r=d;for(var q=0;q<10;q++)r=(r<<1)^((r>>>9)*0x537);var bits=((d<<10)|r)^0x5412,bit=function(n){return ((bits>>>n)&1)===1};
    for(var q=0;q<=5;q++)setF(8,q,bit(q));setF(8,7,bit(6));setF(8,8,bit(7));setF(7,8,bit(8));for(q=9;q<15;q++)setF(14-q,8,bit(q));
    for(q=0;q<8;q++)setF(size-1-q,8,bit(q));for(q=8;q<15;q++)setF(8,size-15+q,bit(q));setF(8,size-8,true)}
  fmt(0);
  if(v>=7){var r=v;for(i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25);var vb=(v<<12)|r;
    for(i=0;i<18;i++){var c=((vb>>>i)&1)===1,a=size-11+i%3,b=Math.floor(i/3);setF(a,b,c);setF(b,a,c)}}
  // place data
  var bi=0,total=out.length*8;
  for(var right=size-1;right>=1;right-=2){if(right===6)right=5;
    for(var vert=0;vert<size;vert++)for(var j=0;j<2;j++){var x=right-j,up=((right+1)&2)===0,y=up?size-1-vert:vert;
      if(!F[y][x]&&bi<total){M[y][x]=((out[bi>>>3]>>>(7-(bi&7)))&1)===1;bi++}}}
  var MASK=[function(x,y){return (x+y)%2===0},function(x,y){return y%2===0},function(x,y){return x%3===0},function(x,y){return (x+y)%3===0},function(x,y){return (Math.floor(x/3)+Math.floor(y/2))%2===0},function(x,y){return x*y%2+x*y%3===0},function(x,y){return (x*y%2+x*y%3)%2===0},function(x,y){return ((x+y)%2+x*y%3)%2===0}];
  function applyMask(m){for(var y=0;y<size;y++)for(var x=0;x<size;x++)if(!F[y][x]&&MASK[m](x,y))M[y][x]=!M[y][x]}
  function penalty(){var p=0,x,y,run,i;
    function lines(get){for(var a=0;a<size;a++){run=1;for(var b=1;b<size;b++){if(get(a,b)===get(a,b-1)){run++;if(run===5)p+=3;else if(run>5)p++}else run=1}
      for(b=0;b+10<size;b++){var s=[1,0,1,1,1,0,1,0,0,0,0],s2=[0,0,0,0,1,0,1,1,1,0,1],m1=true,m2=true;for(var q=0;q<11;q++){var vv=get(a,b+q)?1:0;if(vv!==s[q])m1=false;if(vv!==s2[q])m2=false}if(m1)p+=40;if(m2)p+=40}}}
    lines(function(a,b){return M[a][b]});lines(function(a,b){return M[b][a]});
    for(y=0;y<size-1;y++)for(x=0;x<size-1;x++){var c=M[y][x];if(c===M[y][x+1]&&c===M[y+1][x]&&c===M[y+1][x+1])p+=3}
    var dark=0;for(y=0;y<size;y++)for(x=0;x<size;x++)if(M[y][x])dark++;
    p+=(Math.ceil(Math.abs(dark*20-size*size*10)/(size*size))-1)*10;return p}
  var best=-1,bp=1e9;
  for(var m=0;m<8;m++){applyMask(m);fmt(m);var pn=penalty();if(pn<bp){bp=pn;best=m}applyMask(m)}
  applyMask(best);fmt(best);
  return{version:v,size:size,mask:best,ecl:ecl,get:function(x,y){return M[y][x]}};
}
function toSVG(qr,o){o=o||{};var q=o.margin===undefined?4:o.margin,fg=o.fg||'#000',bg=o.bg||'#fff',n=qr.size+2*q,d='';
  for(var y=0;y<qr.size;y++){var x=0;while(x<qr.size){if(qr.get(x,y)){var s=x;while(x<qr.size&&qr.get(x,y))x++;d+='M'+(s+q)+' '+(y+q)+'h'+(x-s)+'v1h-'+(x-s)+'z'}else x++}}
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+n+' '+n+'" width="'+(o.px||n*8)+'" height="'+(o.px||n*8)+'" shape-rendering="crispEdges"><rect width="'+n+'" height="'+n+'" fill="'+bg+'"/><path d="'+d+'" fill="'+fg+'"/></svg>'}
function toCanvas(qr,cv,o){o=o||{};var q=o.margin===undefined?4:o.margin,n=qr.size+2*q,px=o.px||512,cell=Math.max(1,Math.floor(px/n)),W=cell*n;
  cv.width=W;cv.height=W;var c=cv.getContext('2d');c.fillStyle=o.bg||'#fff';c.fillRect(0,0,W,W);c.fillStyle=o.fg||'#000';
  for(var y=0;y<qr.size;y++)for(var x=0;x<qr.size;x++)if(qr.get(x,y))c.fillRect((x+q)*cell,(y+q)*cell,cell,cell)}
function wifi(o){var e=function(s){return String(s).replace(/([\\;,:"])/g,'\\$1')},t=o.sec==='nopass'?'nopass':o.sec;
  return 'WIFI:T:'+t+';S:'+e(o.ssid)+';'+(t==='nopass'?'':'P:'+e(o.pass||'')+';')+(o.hidden?'H:true;':'')+';'}
var API={encode:encode,toSVG:toSVG,toCanvas:toCanvas,wifi:wifi,_T:T};
if(typeof module!=='undefined')module.exports=API;else root.QR=API;
})(typeof window!=='undefined'?window:this);
