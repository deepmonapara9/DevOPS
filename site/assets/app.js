(function(){
var d=document,root=d.documentElement;
function $(s,c){return (c||d).querySelector(s)}function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}function set(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var mobile=function(){return matchMedia('(max-width:768px)').matches};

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

})();
