(function(){
var b=document.querySelector('.menu-btn'),n=document.getElementById('nav');
if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){n.classList.remove('open');b.setAttribute('aria-expanded','false');b.focus()}})}
var f=document.getElementById('filters');
if(f){var cards=[].slice.call(document.querySelectorAll('[data-t]')),q=document.getElementById('q'),cnt=document.getElementById('count'),topic='all';
function run(){var s=(q.value||'').toLowerCase().trim(),n=0;cards.forEach(function(c){var ok=(topic==='all'||c.dataset.t===topic||c.dataset.a===topic)&&(!s||c.dataset.n.indexOf(s)>-1);c.hidden=!ok;if(ok)n++});cnt.textContent=n+' coloring page'+(n===1?'':'s')}
f.addEventListener('click',function(e){var t=e.target.closest('.chip');if(!t)return;topic=t.dataset.f;[].forEach.call(f.querySelectorAll('.chip'),function(c){c.setAttribute('aria-pressed',c===t)});run()});
q.addEventListener('input',run);var h=location.hash.slice(1);if(h){var c=f.querySelector('[data-f="'+h+'"]');if(c)c.click()}else run()}
var lb=null,items=[],idx=0,prevFocus=null;
function build(){lb=document.createElement('div');lb.className='lb';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label','Coloring page preview');
lb.innerHTML='<div class="lb-box"><button class="lb-x" type="button" aria-label="Close">&times;</button><button class="lb-n lb-prev" type="button" aria-label="Previous page">&#8249;</button><button class="lb-n lb-next" type="button" aria-label="Next page">&#8250;</button><div class="lb-img"><img alt=""></div><h2 class="lb-t"></h2><div class="lb-a"><a class="btn btn-red" data-a="pdf" download>Download PDF</a><a class="btn btn-blue" data-a="print" target="_blank" rel="noopener">Print</a><a class="btn btn-green" data-a="col">Color online</a><a class="btn btn-white" data-a="open">Open page</a></div></div>';
document.body.appendChild(lb);
lb.addEventListener('click',function(e){if(e.target===lb||e.target.closest('.lb-x'))close();else if(e.target.closest('.lb-prev'))go(-1);else if(e.target.closest('.lb-next'))go(1)})}
function show(){var c=items[idx],im=lb.querySelector('img');im.src=c.dataset.lb;im.alt=c.dataset.ti+' coloring page';lb.querySelector('.lb-t').textContent=c.dataset.ti;
lb.querySelector('[data-a=pdf]').href=c.dataset.pdf;lb.querySelector('[data-a=print]').href=c.dataset.pdf;var cb=lb.querySelector('[data-a=col]');cb.href=c.dataset.col;cb.hidden=!c.dataset.col;lb.querySelector('[data-a=open]').href=c.getAttribute('href')}
function opn(c){if(!lb)build();items=[].slice.call(document.querySelectorAll('.pcard[data-lb]')).filter(function(x){return !x.hidden});idx=items.indexOf(c);prevFocus=document.activeElement;show();lb.hidden=false;document.documentElement.classList.add('lb-open');lb.querySelector('.lb-x').focus()}
function close(){lb.hidden=true;document.documentElement.classList.remove('lb-open');if(prevFocus)prevFocus.focus()}
function go(d){idx=(idx+d+items.length)%items.length;show()}
document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.pcard[data-lb]');if(!c||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;e.preventDefault();opn(c)});
document.addEventListener('keydown',function(e){
if(!lb||lb.hidden)return;
if(e.key==='Escape'){close();return}
if(e.key==='ArrowLeft'){go(-1);return}
if(e.key==='ArrowRight'){go(1);return}
if(e.key==='Tab'){
 var focusable=[].slice.call(lb.querySelectorAll('button:not([disabled]),a[href]:not([hidden])')).filter(function(x){return x.offsetParent!==null});
 if(!focusable.length)return;
 var first=focusable[0],last=focusable[focusable.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
}
});
})();
