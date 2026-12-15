(function(){
var d=document,root=d.documentElement;
function $(s,c){return (c||d).querySelector(s)}function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var mobile=function(){return matchMedia('(max-width:768px)').matches};

/* theme */
var th=$('#theme');if(th)th.onclick=function(){var n=root.getAttribute('data-theme')==='dark'?'light':'dark';root.setAttribute('data-theme',n);set('theme',n)};

/* sidebar: collapse to icons (desktop) or slide-in sheet (mobile); Cmd/Ctrl+B */
function setCollapsed(c){if(c)root.setAttribute('data-sidebar','collapsed');else root.removeAttribute('data-sidebar');set('sidebar',c?'collapsed':'expanded')}
function toggleSidebar(){if(mobile()){if(root.getAttribute('data-mobile')==='open')root.removeAttribute('data-mobile');else root.setAttribute('data-mobile','open')}else setCollapsed(root.getAttribute('data-sidebar')!=='collapsed')}
['#trigger','#rail'].forEach(function(s){var b=$(s);if(b)b.onclick=toggleSidebar});
var sc=$('#scrim');if(sc)sc.onclick=function(){root.removeAttribute('data-mobile')};
d.addEventListener('keydown',function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='b'){e.preventDefault();toggleSidebar()}});
$$('.sidebar a').forEach(function(a){a.addEventListener('click',function(){root.removeAttribute('data-mobile')})});

/* collapsible menu items, state remembered per item */
var state={};try{state=JSON.parse(get('navstate')||'{}')}catch(e){}
function setItem(li,open){li.setAttribute('data-state',open?'open':'closed');var b=$('.menu-btn',li);if(b)b.setAttribute('aria-expanded',open?'true':'false')}
$$('.coll').forEach(function(li){var k=li.getAttribute('data-key');
if(!li.hasAttribute('data-cur')&&(k in state))setItem(li,!!state[k]);
$('.menu-btn',li).addEventListener('click',function(){
if(root.getAttribute('data-sidebar')==='collapsed'&&!mobile()){setCollapsed(false);setItem(li,true);state[k]=true;set('navstate',JSON.stringify(state));return}
var open=li.getAttribute('data-state')!=='open';setItem(li,open);state[k]=open;set('navstate',JSON.stringify(state))})});
var cur=$('.sidebar a.active'),sbc=$('.sb-content');
if(cur&&sbc){var top=cur.getBoundingClientRect().top-sbc.getBoundingClientRect().top;if(top>sbc.clientHeight-60)sbc.scrollTop=top-sbc.clientHeight/2}

/* code copy buttons */
$$('pre').forEach(function(p){var b=d.createElement('button');b.className='copy';b.type='button';b.textContent='Copy';b.onclick=function(){var c=$('code',p);navigator.clipboard.writeText(c?c.innerText:p.innerText).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy'},1200)})};p.appendChild(b)});

/* on this page */
var toc=$('#toc-list'),heads=$$('article h2, article h3');
if(toc){if(heads.length<2){$('.toc').style.display='none'}else{heads.forEach(function(h){var a=d.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;a.className=h.tagName==='H3'?'l3':'';toc.appendChild(a)});
var links=$$('a',toc);function spy(){var y=window.scrollY+90,c=0;heads.forEach(function(h,i){if(h.getBoundingClientRect().top+window.scrollY<=y)c=i});links.forEach(function(l,i){l.classList.toggle('on',i===c)})}
window.addEventListener('scroll',spy,{passive:true});spy()}}

/* search */
var inp=$('#q'),res=$('#results'),idx=null,sel=-1;
function load(cb){if(idx)return cb();fetch('/search.json').then(function(r){return r.json()}).then(function(j){idx=j;cb()}).catch(function(){idx=[];cb()})}
function run(){var q=inp.value.trim().toLowerCase();if(!q){res.style.display='none';return}
load(function(){var words=q.split(/\s+/),out=[];idx.forEach(function(p){var title=p.title.toLowerCase(),txt=p.text.toLowerCase(),s=0;for(var i=0;i<words.length;i++){var w=words[i];if(title.indexOf(w)>-1)s+=10;var k=txt.indexOf(w);if(k<0){s=-1;break}s+=1}
if(s>0){var k=txt.indexOf(words[0]),from=Math.max(0,k-40);out.push({p:p,s:s,sn:(from>0?'…':'')+p.text.substr(from,110)+'…'})}});
out.sort(function(a,b){return b.s-a.s});res.innerHTML='';sel=-1;
if(!out.length){res.innerHTML='<a><b>No results</b></a>'}
out.slice(0,8).forEach(function(o){var a=d.createElement('a');a.href=o.p.url;a.innerHTML='<b></b><small></small>';$('b',a).textContent=o.p.title;$('small',a).textContent=o.sn;res.appendChild(a)});
res.style.display='block'})}
if(inp){inp.addEventListener('input',run);inp.addEventListener('focus',run);
inp.addEventListener('keydown',function(e){var a=$$('a[href]',res);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach(function(x,i){x.classList.toggle('on',i===sel)})}else if(e.key==='Enter'&&a.length){location.href=a[Math.max(sel,0)].href}else if(e.key==='Escape'){res.style.display='none';inp.blur()}});
d.addEventListener('click',function(e){if(!e.target.closest('.search'))res.style.display='none'});
d.addEventListener('keydown',function(e){if(e.key==='/'&&d.activeElement!==inp&&!/INPUT|TEXTAREA/.test(d.activeElement.tagName)){e.preventDefault();inp.focus()}})}
})();
