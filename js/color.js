(function(){
"use strict";
var W=1240,H=1754,N=W*H,PAGES=window.PP_PAGES,ROOT=window.PP_ROOT;
var cv=document.getElementById('paint'),li=document.getElementById('lines');
if(!cv||!li||!Array.isArray(PAGES))return;
var cx=cv.getContext('2d',{willReadFrequently:true}),lx=li.getContext('2d',{willReadFrequently:true});
cv.width=li.width=W;cv.height=li.height=H;
var tool='fill',color='#FF765E',size=10,undo=[],redo=[],lineLum=null,drawing=false,last=null,loaded=false,loadToken=0;
var BC={},status=document.getElementById('studio-status');
var INK='#26334D',HOT={fill:'4 28',pencil:'3 29',brush:'4 28',eraser:'16 16'};
var SVGS={
 pencil:function(c){return '<path d="M5 21l6 6 16-16-6-6z" fill="'+c+'"/><path d="M3 29l2-8 6 6z" fill="#FFE3D2"/><path d="M21 5l6 6 4-4-6-6z" fill="#FF8CC6"/><path d="M3 29l1.2-4.8 3.6 3.6z" fill="'+INK+'" stroke="none"/>'},
 brush:function(c){return '<path d="M13 19L28 4" stroke="#C68642" stroke-width="5" stroke-linecap="round"/><path d="M9 23l5-5" stroke="#9AA0A6" stroke-width="7" stroke-linecap="round"/><path d="M3 29c0-5 3-8 6-7s3 4 0 6c-2 2-4 3-6 1z" fill="'+c+'"/>'},
 fill:function(c){return '<path d="M8 14l8-9 11 10-9 9z" fill="#4DABF7"/><path d="M9 13c-2-6 4-11 9-9" fill="none"/><path d="M5 22c1.8 2.8 2.4 4 2.4 5.2a2.4 2.4 0 1 1-4.8 0c0-1.2.6-2.4 2.4-5.2z" fill="'+c+'"/>'},
 eraser:function(){return '<g transform="rotate(-35 16 16)"><rect x="4" y="9" width="24" height="14" rx="3" fill="#FF8CC6"/><rect x="4" y="9" width="9" height="14" rx="3" fill="#FFFFFF"/></g>'}
};
function say(message,state){if(status){status.textContent=message;status.dataset.state=state||'info'}}
function setCursor(){
 var s='<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32" stroke="'+INK+'" stroke-width="2" stroke-linejoin="round">'+SVGS[tool](color)+'</svg>';
 var v='url("data:image/svg+xml,'+encodeURIComponent(s)+'") '+HOT[tool]+', crosshair';
 document.querySelector('.stage').style.cursor=v;cv.style.cursor=v;
}
function white(){cx.fillStyle='#fff';cx.fillRect(0,0,W,H)}
white();
var sel=document.getElementById('pagesel');
if(!sel)return;
PAGES.forEach(function(g){
 var o=document.createElement('optgroup');o.label=g.t;
 g.p.forEach(function(p){var op=document.createElement('option');op.value=g.k+'/'+p[0];op.textContent=p[1];o.appendChild(op)});
 sel.appendChild(o);
});
function realUI(id){
 var box=document.getElementById('real'),R=window.PP_REAL||{},pal=R[id];
 if(!box)return;
 var pi=document.getElementById('peekimg'),pb=document.getElementById('peek'),rs=document.getElementById('realsw');
 if(pi)pi.hidden=true;if(pb)pb.setAttribute('aria-expanded','false');
 if(!pal||!pal.length){box.hidden=true;return}
 box.hidden=false;if(!rs)return;rs.innerHTML='';
 pal.forEach(function(c){
  var b=document.createElement('button');b.type='button';b.className='sw';b.style.background=c;
  b.setAttribute('aria-label','Suggested color '+c);
  b.addEventListener('click',function(){color=c;setCursor();var custom=document.getElementById('custom');if(custom)custom.value=c});
  rs.appendChild(b);
 });
 if(pi)pi.src=ROOT+'assets/col/'+id+'.webp';
}
var peek=document.getElementById('peek');
if(peek)peek.addEventListener('click',function(){
 var pi=document.getElementById('peekimg');if(!pi)return;pi.hidden=!pi.hidden;this.setAttribute('aria-expanded',String(!pi.hidden));
});
function sync(){var u=document.getElementById('undo'),r=document.getElementById('redo');if(u)u.disabled=!undo.length;if(r)r.disabled=!redo.length}
function load(id){
 var token=++loadToken,img=new Image();loaded=false;lineLum=null;BC={};undo=[];redo=[];sync();
 say('Loading '+id.split('/').pop().replace(/-/g,' ')+'…','info');
 img.onload=function(){
  if(token!==loadToken)return;
  lx.clearRect(0,0,W,H);lx.fillStyle='#fff';lx.fillRect(0,0,W,H);lx.drawImage(img,0,0,W,H);
  try{
   var d=lx.getImageData(0,0,W,H).data;lineLum=new Uint8Array(N);
   for(var i=0;i<N;i++)lineLum[i]=d[i*4];
   loaded=true;white();say('Ready! '+sel.options[sel.selectedIndex].textContent+' — choose a color and start.','success');sync();
  }catch(e){say('This browser could not prepare the coloring page. Please reload or try another browser.','error')}
 };
 img.onerror=function(){if(token!==loadToken)return;loaded=false;say('This coloring page could not be loaded. Check the connection and choose another page.','error')};
 img.src=ROOT+'assets/p/'+id+'.webp';realUI(id);
}
function pos(e){var r=cv.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
function hex(c){return[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)]}
function dil(src,r){
 var o=new Uint8Array(N),t=new Uint8Array(N),p=new Int32Array(Math.max(W,H)+1),x,y;
 for(y=0;y<H;y++){p[0]=0;for(x=0;x<W;x++)p[x+1]=p[x]+src[y*W+x];for(x=0;x<W;x++){var l=Math.max(0,x-r),h=Math.min(W,x+r+1);t[y*W+x]=p[h]-p[l]>0?1:0}}
 for(x=0;x<W;x++){p[0]=0;for(y=0;y<H;y++)p[y+1]=p[y]+t[y*W+x];for(y=0;y<H;y++){var l2=Math.max(0,y-r),h2=Math.min(H,y+r+1);o[y*W+x]=p[h2]-p[l2]>0?1:0}}
 return o;
}
function barrier(r){
 if(BC[r])return BC[r];
 var b=new Uint8Array(N);for(var i=0;i<N;i++)b[i]=lineLum[i]<150?1:0;
 // Close tiny discontinuities in the fill-only mask; original line art stays unchanged.
 var expanded=dil(b,2),inv=new Uint8Array(N);
 for(var j=0;j<N;j++)inv[j]=1-expanded[j];
 var er=dil(inv,2);
 for(var j=0;j<N;j++)b[j]=b[j]||!er[j]?1:0;
 return BC[r]=r?dil(b,r):b;
}
/* Queue-based flood fill: each pixel is enqueued at most once, avoiding a huge JS array of coordinate pairs. */
function flood(x,y,bar){
 var seen=new Uint8Array(N),queue=new Int32Array(N),head=0,tail=0,seed=y*W+x;
 if(seed<0||seed>=N||bar[seed])return{seen:seen,n:0};
 seen[seed]=1;queue[tail++]=seed;
 while(head<tail){
  var i=queue[head++],xx=i%W;
  var a=i-W,b=i+W,c=i-1,d=i+1;
  if(i>=W&&!seen[a]&&!bar[a]){seen[a]=1;queue[tail++]=a}
  if(i<N-W&&!seen[b]&&!bar[b]){seen[b]=1;queue[tail++]=b}
  if(xx>0&&!seen[c]&&!bar[c]){seen[c]=1;queue[tail++]=c}
  if(xx<W-1&&!seen[d]&&!bar[d]){seen[d]=1;queue[tail++]=d}
 }
 return{seen:seen,n:tail};
}
function seed(x,y,bar,r){
 var start=y*W+x;if(!bar[start])return[x,y];
 for(var d=1;d<=r+3;d++)for(var dy=-d;dy<=d;dy++)for(var dx=-d;dx<=d;dx++){
  if(Math.max(Math.abs(dx),Math.abs(dy))!==d)continue;
  var xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=W||yy>=H)continue;
  if(!bar[yy*W+xx])return[xx,yy];
 }
 return null;
}
function fill(x,y){
 x=x|0;y=y|0;if(x<0||y<0||x>=W||y>=H||!loaded)return;
 var b0=barrier(0);if(b0[y*W+x])return;
 var best=flood(x,y,b0),grow=0;
 if(best.n>0.12*N){
  var f0=best.n;
  [5,9,14,20,28].some(function(r){
   var bb=barrier(r),s=seed(x,y,bb,r);if(!s)return false;
   var f=flood(s[0],s[1],bb);
   if(f.n<0.5*f0){best=f;grow=r;return true}
   return false;
  });
 }
 var mask=best.seen;
 if(grow){
  var dm=dil(mask,grow);
  for(var j=0;j<N;j++)mask[j]=(dm[j]&&!b0[j])?1:0;
 }
 var img=cx.getImageData(0,0,W,H),data=img.data,c=hex(color);
 for(var k=0;k<N;k++)if(mask[k]){var q=k*4;data[q]=c[0];data[q+1]=c[1];data[q+2]=c[2];data[q+3]=255}
 cx.putImageData(img,0,0);
}
function record(a){undo.push(a);redo=[];sync()}
function replay(){
 var t=tool,c=color,z=size;white();
 try{undo.forEach(function(a){if(a.kind==='clear'){white();return}tool=a.tool;color=a.color;size=a.size;if(a.kind==='fill'){fill(a.x,a.y);return}for(var i=0;i<a.points.length;i++)stroke(a.points[Math.max(0,i-1)],a.points[i])})}finally{tool=t;color=c;size=z;sync()}
}
function stroke(a,b){
 cx.lineCap=cx.lineJoin='round';cx.strokeStyle=tool==='eraser'?'#fff':color;
 cx.lineWidth=tool==='pencil'?Math.max(3,size*.45):tool==='eraser'?Math.max(90,size*6):size*1.6;
 cx.globalAlpha=tool==='brush'?.85:1;cx.beginPath();cx.moveTo(a[0],a[1]);cx.lineTo(b[0],b[1]+.01);cx.stroke();cx.globalAlpha=1;
}
var start=new URLSearchParams(location.search).get('p');
if(!start||![].some.call(sel.options,function(o){return o.value===start}))start='birds/owl';
sel.value=start;load(start);
var tsel=document.getElementById('topicsel'),th=document.getElementById('thumbs');
PAGES.forEach(function(g){var o=document.createElement('option');o.value=g.k;o.textContent=g.t+' ('+g.p.length+')';tsel.appendChild(o)});
function thumbs(k){
 th.dataset.k=k;th.innerHTML='';var g=PAGES.filter(function(x){return x.k===k})[0];if(!g)return;
 g.p.forEach(function(p){
  var b=document.createElement('button');b.type='button';b.className='th';b.dataset.id=k+'/'+p[0];b.setAttribute('aria-label',p[1]);b.setAttribute('aria-pressed',sel.value===k+'/'+p[0]);
  var im=document.createElement('img');im.src=ROOT+'assets/t/'+k+'/'+p[0]+'.webp';im.alt='';im.loading='lazy';im.width=360;im.height=509;
  var label=document.createElement('span');label.textContent=p[1];b.appendChild(im);b.appendChild(label);
  b.addEventListener('click',function(){sel.value=b.dataset.id;sel.dispatchEvent(new Event('change'));document.getElementById('page-picker').open=false});th.appendChild(b);
 });
}
tsel.value=start.split('/')[0];thumbs(tsel.value);
tsel.addEventListener('change',function(){thumbs(tsel.value);document.getElementById('page-picker').open=true});
sel.addEventListener('change',function(){
 load(sel.value);history.replaceState(null,'','?p='+sel.value);tsel.value=sel.value.split('/')[0];
 if(th.dataset.k!==tsel.value)thumbs(tsel.value);th.dataset.k=tsel.value;
 [].forEach.call(th.querySelectorAll('.th'),function(x){x.setAttribute('aria-pressed',x.dataset.id===sel.value)});
});
cv.addEventListener('pointerdown',function(e){
 e.preventDefault();if(!loaded)return;var p=pos(e);
 if(tool==='fill'){var px=Math.max(0,Math.min(W-1,Math.floor(p[0]))),py=Math.max(0,Math.min(H-1,Math.floor(p[1])));if(!barrier(0)[py*W+px]){record({kind:"fill",tool:tool,color:color,size:size,x:px,y:py});fill(px,py)}return}
 record({kind:"stroke",tool:tool,color:color,size:size,points:[p]});drawing=true;last=p;cv.setPointerCapture(e.pointerId);stroke(p,p);
});
cv.addEventListener('pointermove',function(e){if(!drawing)return;var p=pos(e);stroke(last,p);if(undo.length)undo[undo.length-1].points.push(p);last=p});
['pointerup','pointercancel','lostpointercapture'].forEach(function(n){cv.addEventListener(n,function(){drawing=false})});
document.querySelectorAll('.tb').forEach(function(b){
 b.addEventListener('click',function(){tool=b.dataset.tool;setCursor();document.querySelectorAll('.tb').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})});
});
var sw=document.getElementById('swatches');
['#FF765E','#F4A64D','#FFC857','#FFF3B0','#65C9A5','#1E9E5A','#65BCE5','#1B6EE0','#A99AE8','#7A4FD6','#F4A9C6','#E0338A','#8B5A2B','#C68642','#F2C9A0','#FFFFFF','#9AA0A6','#26334D'].forEach(function(c,i){
 var b=document.createElement('button');b.type='button';b.className='sw';b.style.background=c;b.setAttribute('aria-label','Color '+c);b.setAttribute('aria-pressed',String(i===0));
 b.addEventListener('click',function(){color=c;setCursor();sw.querySelectorAll('.sw').forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});document.getElementById('custom').value=c});
 sw.appendChild(b);
});
document.getElementById('custom').addEventListener('input',function(e){color=e.target.value;setCursor();sw.querySelectorAll('.sw').forEach(function(x){x.setAttribute('aria-pressed','false')})});
document.getElementById('size').addEventListener('input',function(e){size=+e.target.value});
document.getElementById('undo').addEventListener('click',function(){
 if(!undo.length)return;
 drawing=false;redo.push(undo.pop());replay()
});
document.getElementById('redo').addEventListener('click',function(){
 if(!redo.length)return;
 drawing=false;undo.push(redo.pop());replay()
});
document.getElementById('clear').addEventListener('click',function(){if(!loaded)return;record({kind:"clear"});white()});
document.getElementById('save').addEventListener('click',function(){
 if(!loaded)return;
 var o=document.createElement('canvas');o.width=W;o.height=H;var c=o.getContext('2d');c.drawImage(cv,0,0);c.globalCompositeOperation='multiply';c.drawImage(li,0,0);
 o.toBlob(function(b){
  if(!b){say('The image could not be saved. Please try again.','error');return}
  var url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download='printy-pencil-'+sel.value.replace('/','-')+'-colored.png';
  document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},2000);say('Your colored page has been prepared for download.','success');
 },'image/png');
});
document.addEventListener('keydown',function(e){
 if(!(e.ctrlKey||e.metaKey))return;
 if(e.key.toLowerCase()==='z'&&!e.shiftKey){e.preventDefault();document.getElementById('undo').click()}
 else if(e.key.toLowerCase()==='y'||(e.key.toLowerCase()==='z'&&e.shiftKey)){e.preventDefault();document.getElementById('redo').click()}
});
setCursor();sync();
})();