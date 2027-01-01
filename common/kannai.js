/* 館内：幕と照明で画面を切りかえる。客席と明かりをどのページにも置く（2026-12-31。kaien.js のあとに読む） */
(function(){var K=window.Kaien,B=document.body,R=document.documentElement,still=K.still;
function mk(t,i,c){var e=document.createElement(t);if(i)e.id=i;if(c)e.className=c;return e}
function mem(k,v){try{if(v===undefined){var x=sessionStorage.getItem(k);return x}if(v===null)sessionStorage.removeItem(k);else sessionStorage.setItem(k,v)}catch(e){return null}}
var kita=mem('km');mem('km',null);
var top=!!K.main,C=K.main,D;
if(!top){var w=mk('div','','kan');B.insertBefore(w,B.firstChild);var cv=mk('canvas','kcu');cv.setAttribute('aria-hidden','true');B.appendChild(cv);C=K.main=K.curtain(cv);C.yasumu=true;C.lit=1}
D=mk('div','kkurai');B.appendChild(D);
/* 開いた時 */
var sp=document.getElementById('splash');
if(!top){if(sp&&!sp.classList.contains('hide')){var h=sp.querySelector('h1');h.classList.add('lit');h.innerHTML=[].map.call(h.children,function(x,i){return K.lamps(x.textContent,'',350+i*350)}).join('');new MutationObserver(function(){if(sp.classList.contains('hide'))C.aim=1}).observe(sp,{attributes:true,attributeFilter:['class']})}
else if(kita=='maku'&&!still)setTimeout(function(){C.aim=1},120);else{C.aim=1;C.opened=1}
if(kita=='kurai'&&!still){D.style.transition='none';D.classList.add('on');requestAnimationFrame(function(){requestAnimationFrame(function(){D.style.transition='';D.classList.add('ake');D.classList.remove('on')})})}}
R.classList.remove('shimaru');
/* 切りかえ：劇場の入口と劇のあいだは幕、同じ劇の中は照明を落とす */
var yuki=false;function go(u,k){if(yuki)return;yuki=true;R.classList.add('iku');mem('km',k);if(still){location.href=u;return}if(k=='maku')C.aim=0;else{D.classList.remove('ake');D.classList.add('on')}setTimeout(function(){location.href=u},k=='maku'?760:240)}
document.addEventListener('click',function(e){var a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target=='_blank'||a.hasAttribute('download'))return;
var u=new URL(a.href);if(u.protocol!=location.protocol||u.host!=location.host||u.pathname.slice(-5)!='.html'&&u.pathname.slice(-1)!='/'||u.pathname==location.pathname)return;
e.preventDefault();var d=function(p){return p.slice(0,p.lastIndexOf('/')+1).replace(/\/pages\/$/,'/')},shien=/\/shien\//.test(u.pathname)&&/\/shien\//.test(location.pathname);
var b=document.getElementById('bk');if(b)b.classList.remove('on');go(a.href,d(u.pathname)!=d(location.pathname)||shien?'maku':'kurai')});
addEventListener('pageshow',function(e){if(e.persisted){yuki=false;R.classList.remove('iku');mem('km',null);C.aim=1;D.classList.remove('on')}});
K.go=go;if(top)return;
/* 上の帯：トップへもどるボタンは、どのページでも左上の同じ所。いまいる場所と、もくじも出す */
(function(){var p=location.pathname,sh=/\/shien\//.test(p),pg=/\/pages\//.test(p),f=p.slice(p.lastIndexOf('/')+1).replace('.html',''),id=sh?(f=='index'?'':f):p.split('/').slice(pg?-3:-2)[0],main=sh||f==''||f=='index',tt=document.title.split('｜'),home='../index.html';
var t=mk('div','tob'),esc=function(s){return s.replace(/[&<]/g,function(c){return c=='&'?'&amp;':'&lt;'})};
var L=[].slice.call(document.querySelectorAll('nav.pages a,nav.pubnav a'));if(pg)L=L.filter(function(a){return !/台本のページへ/.test(a.textContent)});
t.innerHTML=(!pg?'':'<a class="ie" href="'+home+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 12h3v9h5v-6h4v6h5v-9h3z" fill="currentColor"/></svg>トップへ<span>もどる</span></a>')+'<div class="ima">'+(main?'<b>'+esc(tt[0])+'</b>':'<a href="'+(pg?'../':'')+'index.html">'+esc(tt[1]||tt[0])+'</a><i aria-hidden="true">›</i><b class="ko">'+esc(tt[0])+'</b>')+'</div>'+(L.length?'<button type="button" class="mk" aria-expanded="false" aria-controls="tobm">もくじ</button>':'')+'';
if(L.length){var m=mk('nav','tobm');m.hidden=true;m.setAttribute('aria-label','この劇のもくじ');if(!document.querySelector('nav.pages'))t.classList.add('itsumo');
if(pg)L.unshift((function(){var a=mk('a');a.setAttribute('href','../index.html#haiyaku');a.textContent='配役と台本';return a})());
L.forEach(function(a){var c=mk('a');c.setAttribute('href',a.getAttribute('href'));c.textContent=a.textContent.trim();if(new URL(a.href).pathname==p&&!main)c.className='on';c.onclick=function(){sm(false);if(a.id){a.click();return false}};m.appendChild(c)});
var mb=t.querySelector('.mk'),sm=function(o){m.hidden=!o;mb.setAttribute('aria-expanded',o);mb.textContent=o?'とじる':'もくじ'};mb.onclick=function(){sm(m.hidden)};document.addEventListener('click',function(e){if(!m.hidden&&!t.contains(e.target))sm(false)});document.addEventListener('keydown',function(e){if(e.key=='Escape'&&!m.hidden){sm(false);mb.focus()}});t.appendChild(m)}
B.insertBefore(t,B.firstChild);R.classList.add('tobi')})();
/* 見える所まで来たら、明かりがつく */
if(window.IntersectionObserver&&!still){var io=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting){x.target.classList.add('on');io.unobserve(x.target)}})},{rootMargin:'0px 0px -8% 0px'});[].forEach.call(document.querySelectorAll('main>section,.juppon,.lt>a'),function(s){s.classList.add('mi');io.observe(s)});addEventListener('beforeprint',function(){[].forEach.call(document.querySelectorAll('.mi'),function(s){s.classList.add('on')})})}
/* 素材のページの上にも、光の粒 */
var s2=document.querySelector('header.sub2');if(s2){var f=mk('canvas','','hfx');s2.appendChild(f);K.parts(f,K.kind[window.GEKI_ID])}
/* 客席 */
var z=mk('div','','za'),g='';[[0,.55,62],[1,.8,38],[2,1,14]].forEach(function(r){for(var i=-1;i<17;i++){var x=i*100+(r[0]%2?50:0),y=r[2]===62?0:r[2]===38?46:98,o=(i*7+r[0]*5)%11;g+='<g transform="translate('+x+' '+y+')" fill="'+['#2a0a10','#1c070b','#0c0304'][r[0]]+'">'+(o<6?'<circle cx="50" cy="'+(24+o)+'" r="'+(17+o%3)+'"/>'+(o==2?'<circle cx="33" cy="17" r="7"/><circle cx="67" cy="17" r="7"/>':''):'')+'<path d="M8 120V52q0-14 14-14h56q14 0 14 14v68z"/><path d="M14 52q0-9 9-9h54q9 0 9 9" fill="none" stroke="#7a1a28" stroke-width="2" opacity="'+(.75-r[0]*.2)+'"/></g>'}});
z.innerHTML='<div class="den"></div><svg viewBox="0 0 1600 200" aria-hidden="true">'+g+'</svg>';B.insertBefore(z,cv);
})();
