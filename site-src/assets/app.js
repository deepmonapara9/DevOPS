(function(){
var d=document,root=d.documentElement;
function $(s,c){return (c||d).querySelector(s)}function $$(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))}
var t=$('#theme');if(t)t.onclick=function(){var n=root.getAttribute('data-theme')==='dark'?'light':'dark';root.setAttribute('data-theme',n);try{localStorage.setItem('theme',n)}catch(e){}};
var m=$('#menu');if(m)m.onclick=function(){d.body.classList.toggle('open')};
$$('.side a').forEach(function(a){a.addEventListener('click',function(){d.body.classList.remove('open')})});
var groups=$$('.grp'),store={};
try{store=JSON.parse(localStorage.getItem('navstate')||'{}')}catch(e){}
groups.forEach(function(g){var k=g.getAttribute('data-g');if(!g.hasAttribute('data-cur')&&k in store)g.open=!!store[k];
g.addEventListener('toggle',function(){store[k]=g.open;try{localStorage.setItem('navstate',JSON.stringify(store))}catch(e){}})});
var tools=d.createElement('div');tools.className='sidetools';tools.innerHTML='<button type="button" id="exp">Expand all</button><button type="button" id="col">Collapse all</button>';
var side=$('.side');if(side&&groups.length){side.insertBefore(tools,side.firstChild);
$('#exp').onclick=function(){groups.forEach(function(g){g.open=true})};
$('#col').onclick=function(){groups.forEach(function(g){if(!g.hasAttribute('data-cur'))g.open=false})}}
var cur=$('.side a.cur');if(cur&&cur.scrollIntoView){var sb=$('.side');sb.scrollTop=Math.max(0,cur.offsetTop-sb.clientHeight/2)}
$$('pre').forEach(function(p){var b=d.createElement('button');b.className='copy';b.type='button';b.textContent='Copy';b.onclick=function(){var c=$('code',p);navigator.clipboard.writeText(c?c.innerText:p.innerText).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy'},1200)})};p.appendChild(b)});
var toc=$('#toc-list'),heads=$$('article h2, article h3');
if(toc){if(heads.length<2){$('.toc').style.display='none'}else{heads.forEach(function(h){var a=d.createElement('a');a.href='#'+h.id;a.textContent=h.textContent;a.className=h.tagName==='H3'?'l3':'';toc.appendChild(a)});
var links=$$('a',toc);function spy(){var y=window.scrollY+90,cur=0;heads.forEach(function(h,i){if(h.offsetTop<=y)cur=i});links.forEach(function(l,i){l.classList.toggle('on',i===cur)})}
window.addEventListener('scroll',spy,{passive:true});spy()}}
var inp=$('#q'),res=$('#results'),idx=null,sel=-1;
function load(cb){if(idx)return cb();fetch('/search.json').then(function(r){return r.json()}).then(function(j){idx=j;cb()}).catch(function(){idx=[];cb()})}
function run(){var q=inp.value.trim().toLowerCase();if(!q){res.style.display='none';return}
load(function(){var words=q.split(/\s+/),out=[];idx.forEach(function(p){var title=p.title.toLowerCase(),txt=p.text.toLowerCase(),s=0;for(var i=0;i<words.length;i++){var w=words[i];if(title.indexOf(w)>-1)s+=10;var k=txt.indexOf(w);if(k<0){s=-1;break}s+=1}
if(s>0){var w0=words[0],k=txt.indexOf(w0),from=Math.max(0,k-40);out.push({p:p,s:s,sn:(from>0?'…':'')+p.text.substr(from,110)+'…'})}});
out.sort(function(a,b){return b.s-a.s});res.innerHTML='';sel=-1;
if(!out.length){res.innerHTML='<a><b>No results</b></a>'}
out.slice(0,8).forEach(function(o){var a=d.createElement('a');a.href=o.p.url;a.innerHTML='<b></b><small></small>';$('b',a).textContent=o.p.title;$('small',a).textContent=o.sn;res.appendChild(a)});
res.style.display='block'})}
if(inp){inp.addEventListener('input',run);inp.addEventListener('focus',run);
inp.addEventListener('keydown',function(e){var a=$$('a[href]',res);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();sel=(sel+(e.key==='ArrowDown'?1:-1)+a.length)%a.length;a.forEach(function(x,i){x.classList.toggle('on',i===sel)})}else if(e.key==='Enter'&&a.length){location.href=a[Math.max(sel,0)].href}else if(e.key==='Escape'){res.style.display='none';inp.blur()}});
d.addEventListener('click',function(e){if(!e.target.closest('.search'))res.style.display='none'});
d.addEventListener('keydown',function(e){if(e.key==='/'&&d.activeElement!==inp&&!/INPUT|TEXTAREA/.test(d.activeElement.tagName)){e.preventDefault();inp.focus()}})}
})();
