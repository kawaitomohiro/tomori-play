/* 開演の幕・光の粒・電球の題字（入口と各劇のページで共通。2026-12-31） */
(function(){var still=matchMedia('(prefers-reduced-motion:reduce)').matches,mx=0,my=0,LO=[],z0=Math.min(devicePixelRatio||1,1.5),z=z0,slow=0,cnt=0;
addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
var KIND={tomori:'ember',oto:'mist',bell:'dust',curry:'mist',ichiza:'ember',tosho:'dust',mura:'ember',kyoshitsu:'dust',robot:'paper',mirai:'leaf',bannin:'dust',shippo:'leaf',kamen:'ember',tebukuro:'snow',yubin:'letter',hoshi:'star',tantei:'dust',ame:'rain',suki:'ember'};
function fit(e){var w=Math.max(1,Math.round(e.clientWidth*z)),h=Math.max(1,Math.round(e.clientHeight*z));if(e.width!=w||e.height!=h){e.width=w;e.height=h;return true}}
function fits(){LO.forEach(function(o){fit(o.cv)})}addEventListener('resize',fits);
/* 光・ほこり・紙・葉 */
function parts(cv,kind){var fx=cv,c=cv.getContext('2d'),D=[],on=true;
function seed(k){kind=k||kind;D=[];for(var i=0;i<(kind=='mist'?16:kind=='paper'||kind=='leaf'||kind=='letter'?26:kind=='star'?150:kind=='rain'||kind=='snow'?110:70);i++)D.push({x:Math.random(),y:Math.random(),z:.3+Math.random()*.9,a:Math.random()*6.3,s:Math.random()})}seed();
var o={cv:cv,seed:seed,draw:function(t,dt){if(still||!on)return;var w=fx.width,h=fx.height;c.clearRect(0,0,w,h);if(kind=='star'){D.forEach(function(d){var x=(d.x-mx*.03*d.z)*w,y=(d.y-my*.03*d.z)*h*.8;c.globalAlpha=.45+.35*Math.sin(t*.5+d.a);c.fillStyle=d.s>.8?'#ffe0a0':'#fff';c.beginPath();c.arc(x,y,d.z*1.7*h/900,0,7);c.fill()});var e=(t%9)/1.3;if(e<1){var X=w*(.85-.5*e),Y=h*(.08+.3*e),G=c.createLinearGradient(X,Y,X+w*.14,Y-h*.09);G.addColorStop(0,'rgba(255,240,200,'+Math.sin(e*3.14)*.8+')');G.addColorStop(1,'rgba(255,240,200,0)');c.globalAlpha=1;c.strokeStyle=G;c.lineWidth=2.4*h/900;c.beginPath();c.moveTo(X,Y);c.lineTo(X+w*.14,Y-h*.09);c.stroke()}c.globalAlpha=1;return}
if(kind=='rain'){c.strokeStyle='#cfe9f2';c.lineWidth=1.5*h/900;D.forEach(function(d){d.y+=.62*d.z*dt;if(d.y>1){d.y=-.05;d.x=Math.random()}var x=d.x*w,y=d.y*h;c.globalAlpha=.16+.2*d.z;c.beginPath();c.moveTo(x,y);c.lineTo(x-2*d.z,y+h*.035*d.z);c.stroke();if(d.s>.7){var p=(t*.5+d.a)%1;c.globalAlpha=(1-p)*.4;c.beginPath();c.ellipse(d.s*3.3%1*w,h*(.9+.09*d.x),p*40*h/900,p*10*h/900,0,0,7);c.stroke()}});c.globalAlpha=1;return}
D.forEach(function(d){var u=kind=='ember'?-.055:kind=='letter'?.03:kind=='snow'?.07:kind=='paper'||kind=='leaf'?.06:-.008;d.y+=u*d.z*dt;d.x+=Math.sin(t*.6+d.a)*.012*dt+(kind=='mist'?.012*d.z*dt:0);if(d.y<-.1)d.y=1.05;if(d.y>1.1)d.y=-.05;if(d.x>1.2)d.x=-.2;
 var x=(d.x-mx*.05*d.z)*w,y=(d.y-my*.05*d.z)*h,q=h/900;if(kind=='letter'){var W=34*d.z*q,H=22*d.z*q;c.save();c.translate(x,y);c.rotate(Math.sin(t*.5+d.a)*.4);c.globalAlpha=.8;c.fillStyle='#fff1d2';c.fillRect(-W/2,-H/2,W,H);c.strokeStyle='#c98a4a';c.lineWidth=1.3*q;c.beginPath();c.moveTo(-W/2,-H/2);c.lineTo(0,H*.12);c.lineTo(W/2,-H/2);c.stroke();c.restore()}
 else if(kind=='paper'||kind=='leaf'){c.save();c.translate(x,y);c.rotate(d.a+t*.5*d.z);c.scale(1,Math.abs(Math.sin(t*d.z+d.a))*.8+.2);c.globalAlpha=.75;if(kind=='paper'){c.fillStyle='#fff3d8';c.fillRect(-13*d.z*q,-17*d.z*q,26*d.z*q,34*d.z*q)}else{c.fillStyle=d.s>.5?'#9fd06a':'#5da04e';c.beginPath();c.ellipse(0,0,15*d.z*q,7*d.z*q,0,0,7);c.fill()}c.restore()}
 else{var r=(kind=='mist'?230:kind=='ember'?11:7)*d.z*q,g=c.createRadialGradient(x,y,0,x,y,r),al=kind=='mist'?.1:(.45+.4*Math.sin(t*2+d.a*3))*(kind=='ember'?1:.6);g.addColorStop(0,(kind=='mist'||kind=='snow'?'rgba(255,250,245,':'rgba(255,214,140,')+al+')');g.addColorStop(1,'rgba(255,180,80,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}});c.globalAlpha=1}};
if(window.IntersectionObserver)new IntersectionObserver(function(e){on=e[e.length-1].isIntersecting}).observe(cv);LO.push(o);fit(cv);return o}
/* 幕：布のひだと光を、画素ごとに計算して描く */
function curtain(cv){var cu=cv,gl=null,L={},vel=0,lamp=0,o={cv:cv,aim:0,opened:0,lit:.8};try{gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true})}catch(e){}
if(gl){var sh=function(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision highp float;uniform vec2 r;uniform float t,o,v,l;uniform vec2 m;'+
'float f(float u,float y){return sin(u*74.+sin(y*2.+t*.5)*.35)*.6+sin(u*151.+1.7+y*.8)*.24+sin(u*19.+t*.35)*.35;}'+
'void main(){vec2 q=gl_FragCoord.xy/r;float s=q.x<.5?q.x:1.-q.x;float side=q.x<.5?0.:3.7;'+
'float w=mix(.5,.035,o);w+=v*.045*pow(1.-q.y,1.5)*sin(q.y*5.+t*3.)+.012*o*(1.-q.y)*sin(t*.9+side)-v*.05*(1.-q.y);'+
'float e=(w-s)*r.x;float a=smoothstep(0.,2.,e);if(o<.001)a=1.;if(a<=0.){gl_FragColor=vec4(0.);return;}'+
'float u=s/max(w,.001)*.5+side;float y=q.y;float h=f(u,y),d=(f(u+.0018,y)-f(u-.0018,y))*4.;'+
'vec3 n=normalize(vec3(-d,.12*sin(y*3.+u*20.),1.));vec2 c=vec2(.5+m.x*.3,.56+m.y*.15);vec2 g=(q-c)*vec2(r.x/r.y,1.);'+
'float spot=smoothstep(.78,.12,length(g))*l;vec3 li=normalize(vec3((c-q)*1.6,.75));float df=max(dot(n,li),0.);'+
'float sheen=pow(1.-abs(n.z),2.)*.55;vec3 col=mix(vec3(.16,.004,.02),vec3(.74,.045,.085),smoothstep(-1.,1.1,h));'+
'col*=.2+df*(.28+1.35*spot);col+=vec3(1.,.32,.22)*sheen*(.12+.75*spot);'+
'float b=smoothstep(.052,.045,y)*step(.0,y);float fr=.55+.45*sin(u*900.);col=mix(col,vec3(.95,.66,.24)*(.3+.75*df*(.4+spot))*mix(1.,fr,step(y,.036)),b);'+
'col*=mix(.35,1.,smoothstep(1.,.8,y));gl_FragColor=vec4(col*a,a);}'));gl.linkProgram(pr);gl.useProgram(pr);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var lo=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lo);gl.vertexAttribPointer(lo,2,gl.FLOAT,false,0,0);['r','t','o','v','l','m'].forEach(function(n){L[n]=gl.getUniformLocation(pr,n)})}

o.draw=function(t,dt){var a=o.aim;if(o.yasumu){if(o.aim==o.pa&&o.opened>.9&&Math.abs(o.opened-a)<.004&&cu.width==o.pw&&cu.height==o.ph){if(++o.rest>150)return}else o.rest=0;o.pa=a;o.pw=cu.width;o.ph=cu.height}vel+=((a-o.opened)*(a?7:26)-vel*(a?4.6:9))*dt;o.opened+=vel*dt;if(still){o.opened=a;vel=0}o.opened=Math.max(0,Math.min(1.02,o.opened));lamp+=((t>.3?o.lit:0)-lamp)*dt*2.2;
if(gl){gl.viewport(0,0,cu.width,cu.height);gl.uniform2f(L.r,cu.width,cu.height);gl.uniform1f(L.t,still?0:t);gl.uniform1f(L.o,o.opened);gl.uniform1f(L.v,vel);gl.uniform1f(L.l,lamp);gl.uniform2f(L.m,mx,-my);gl.drawArrays(gl.TRIANGLES,0,3)}else{var w=Math.max(0,(1-o.opened)*50+(o.opened>.98?0:1)),g='repeating-linear-gradient(90deg,#3f0610 0,#8d1222 '+w*.03+'vw,#c5263a '+w*.05+'vw,#99162a '+w*.07+'vw,#5a0a17 '+w*.09+'vw,#3f0610 '+w*.1+'vw)';cu.style.background=g+' 0 0/'+w+'% 100% no-repeat,'+g+' 100% 0/'+w+'% 100% no-repeat'}};
LO.push(o);fit(cv);return o}
var pt=performance.now(),t0=pt;function loop(n){var ms=n-pt,dt=Math.max(0,Math.min(ms/1000,.05)),t=Math.max(0,(n-t0)/1000);pt=n;
/* 動きが重い端末では、絵の細かさを下げる */
if(ms<200&&z>.5){cnt++;if(ms>30)slow++;if(cnt>45){if(slow>22){z*=.65;fits()}cnt=slow=0}}
LO=LO.filter(function(o){if(!o.cv.isConnected)return false;try{o.draw(t,dt)}catch(e){console.warn(e)}return true});requestAnimationFrame(loop)}requestAnimationFrame(loop);
function lamps(w,cl,d){return '<span class="'+cl+'">'+w.split('').map(function(x,i){return x==' '?' ':'<i style="animation-delay:'+(d+i*70+(i*137)%160)+'ms">'+x+'</i>'}).join('')+'</span>'}
window.Kaien={parts:parts,curtain:curtain,lamps:lamps,kind:KIND,still:still};
var g=window.GEKI_ID;
var hf=document.querySelector('.hfx');if(hf)parts(hf,KIND[g]);
var k=document.getElementById('koma');if(k&&window.GEKI){var n=0;k.innerHTML=GEKI.stills.filter(function(x){return GEKI.img.indexOf(x.id)>=0}).map(function(x){return '<button type="button"><img loading="lazy" src="img/'+x.id+'.jpg" alt="'+x.lines[0].split('<').map(function(q,i){return i?q.slice(q.indexOf('>')+1):q}).join('').split('"').join('')+'"></button>'}).join('');k.addEventListener('click',function(e){if(e.target.closest('button'))GekiStory.show()})}
})();