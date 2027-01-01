/* 折って本になる冊子のPDF（中とじ・面付け）。外の部品は使わない。
   Sasshi.make(本の中身, {paper}) → {blob, pages, sheets, missing}
   本の中身は Sasshi.geki()（14本・縦書き・右開き）か Sasshi.shien()（特別支援の先生への5本・横書き・左開き）が作る。
   書体は sasshi_font.js、絵は <劇>/sasshi_e.js（どちらもボタンを押した時だけ読む） */
(function(root){
'use strict';
var MM=72/25.4,PW=182*MM,PH=257*MM;
var PAPER={b4:{n:'B4',w:364,h:257,d:'できあがり B5'},a3:{n:'A3',w:420,h:297,d:'できあがり A4'},a4:{n:'A4',w:297,h:210,d:'できあがり A5'},one:{n:'B5',w:182,h:257,d:'折らずに1ページずつ',one:1}};
function r(n){return String(Math.round(n*100)/100);}
function hex4(n){return ('000'+n.toString(16)).slice(-4);}
function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
function zip(u,S){var s=new Blob([u]).stream().pipeThrough(new S('deflate'));return new Response(s).arrayBuffer().then(function(b){return new Uint8Array(b);});}
function enc(s){return new TextEncoder().encode(s);}
function unhex(h){var a=new Uint8Array(h.length/2);for(var i=0;i<a.length;i++)a[i]=parseInt(h.substr(2*i,2),16);return a;}

/* ================= 書体 ================= */
var FONTS=null;
function loadFonts(src){if(FONTS)return Promise.resolve(FONTS);
  return Promise.all(['m','g','b'].map(function(k){return zip(b64(src[k]),root.DecompressionStream).then(function(u){
    var dv=new DataView(u.buffer,u.byteOffset,u.length),jl=dv.getUint32(0,true),J=JSON.parse(new TextDecoder().decode(u.subarray(4,4+jl))),p=4+jl,F={k:k,n:J.n,upm:J.upm,J:J,dv:dv,u:u,ix:p,hm:p+4*(J.n+1),gl:p+4*(J.n+1)+4*J.n,cm:new Map(),v:new Map(J.v)};
    J.cs.forEach(function(c,i){F.cm.set(c,J.cg[i]);});return F;});})).then(function(a){FONTS={m:a[0],g:a[1],b:a[2]};return FONTS;});}
function glyf(F,g){return F.u.subarray(F.gl+F.dv.getUint32(F.ix+4*g,true),F.gl+F.dv.getUint32(F.ix+4*g+4,true));}
function adv(F,g){return F.dv.getUint16(F.hm+4*g,true)/F.upm;}

/* ================= 1冊ぶんの入れ物 ================= */
function Book(E,rtl){this.E=E||{};this.rtl=rtl;this.P=[];this.use={m:null,g:null,b:null};this.im={};this.missing={};
  for(var k in this.use)this.use[k]={m:new Map([[0,0]]),g:[0],c:[0]};}
Book.prototype.find=function(st,cp){var o=[st,'b','g'],i,g;for(i=0;i<3;i++){g=FONTS[o[i]].cm.get(cp);if(g!==undefined)return [o[i],g];}this.missing[String.fromCodePoint(cp)]=1;return ['b',FONTS.b.cm.get(0x25a1)];};
Book.prototype.cid=function(k,g,cp){var U=this.use[k],c=U.m.get(g);if(c===undefined){c=U.g.length;U.m.set(g,c);U.g.push(g);U.c.push(cp);}return c;};
Book.prototype.page=function(kind,head){var p={kind:kind,head:head,o:[]};this.P.push(p);p.no=this.P.length;p.R=this.rtl?p.no%2===0:p.no%2===1;return p;};
/* x・y は紙の左上から（pt） */
Book.prototype.glyph=function(p,k,g,cp,x,y,z,gr,sx){p.o.push('BT '+r(gr||0)+' g /'+k+' '+r(z)+' Tf '+(sx?r(sx):1)+' 0 0 1 '+r(x)+' '+r(PH-y)+' Tm <'+hex4(this.cid(k,g,cp))+'> Tj ET');};
Book.prototype.w=function(ch,st,z){var q=this.find(st,ch.codePointAt(0));return adv(FONTS[q[0]],q[1])*z;};
Book.prototype.tw=function(t,st,z){var s=0,B=this;Array.from(t).forEach(function(c){s+=B.w(c,st,z);});return s;};
/* 横書き1行。y＝字の上 */
Book.prototype.text=function(p,t,x,y,st,z,gr,al){var B=this;if(al)x-=B.tw(t,st,z)*(al==='c'?.5:1);Array.from(t).forEach(function(c){var cp=c.codePointAt(0),q=B.find(st,cp);if(cp!==32&&cp!==0x3000)B.glyph(p,q[0],q[1],cp,x,y+.88*z,z,gr);x+=adv(FONTS[q[0]],q[1])*z;});return x;};
Book.prototype.fit=function(t,st,z,w){var a=this.tw(t,st,z);return a>w?z*w/a:z;};
Book.prototype.line=function(p,x1,y1,x2,y2,w,gr,dash){p.o.push('q '+r(w)+' w '+r(gr||0)+' G '+(dash?'['+dash+'] 0 d ':'')+r(x1)+' '+r(PH-y1)+' m '+r(x2)+' '+r(PH-y2)+' l S Q');};
Book.prototype.rect=function(p,x,y,w,h,lw,gr,fill,rd){var s='q ',Y=PH-y-h;if(fill!=null)s+=r(fill)+' g ';if(lw)s+=r(lw)+' w '+r(gr||0)+' G ';
  if(rd){var k=rd*.4477,X=x,a=function(){return Array.prototype.map.call(arguments,r).join(' ');};s+=a(X+rd,Y)+' m '+a(X+w-rd,Y)+' l '+a(X+w-k,Y,X+w,Y+k,X+w,Y+rd)+' c '+a(X+w,Y+h-rd)+' l '+a(X+w,Y+h-k,X+w-k,Y+h,X+w-rd,Y+h)+' c '+a(X+rd,Y+h)+' l '+a(X+k,Y+h,X,Y+h-k,X,Y+h-rd)+' c '+a(X,Y+rd)+' l '+a(X,Y+k,X+k,Y,X+rd,Y)+' c h ';}
  else s+=r(x)+' '+r(Y)+' '+r(w)+' '+r(h)+' re ';p.o.push(s+(fill!=null&&lw?'B':fill!=null?'f':'S')+' Q');};
Book.prototype.poly=function(p,a,gr){p.o.push('q '+r(gr)+' g '+a.map(function(q,i){return r(q[0])+' '+r(PH-q[1])+(i?' l':' m');}).join(' ')+' h f Q');};
Book.prototype.img=function(p,n,x,y,w,h){if(!this.E[n])return false;this.im[n]=1;p.o.push('q '+r(w)+' 0 0 '+r(h)+' '+r(x)+' '+r(PH-y-h)+' cm /I_'+n+' Do Q');this.rect(p,x,y,w,h,.5,.25);return true;};

/* ================= 縦書き ================= */
var ATAMA='、。，．」』）】〕〉》！？⁉⁈‼・ー―…‥っゃゅょぁぃぅぇぉッャュョァィゥェォ々〜：；',SHIRI='「『（【〔〈《';
function tate(text,st,z,gr){var out=[],t=String(text).replace(/[!！][?？]/g,'⁉').replace(/[?？][!！]/g,'⁈').replace(/[—─]/g,'―').replace(/\(/g,'（').replace(/\)/g,'）').replace(/~/g,'〜');
  t=t.replace(/([!！]+)/g,function(a){return a.length===2?'‼':a;});
  var m,re=/[0-9]{2}(?![0-9])|[\s\S]/gu,pre='';while((m=re.exec(t))){var c=m[0];if(c==='\n')continue;
    if(c.length===2&&/^[0-9]{2}$/.test(c)){if(/[0-9]/.test(pre)){Array.from(c).forEach(function(d){out.push({c:String.fromCharCode(d.charCodeAt(0)+0xfee0),s:st,z:z,g:gr,h:z});});}else out.push({c:c,tcy:1,s:st,z:z,g:gr,h:z});pre=c;continue;}
    pre=c;var u=c.charCodeAt(0);if(u===32){out.push({c:' ',s:st,z:z,g:gr,h:z*.5});continue;}
    if(u>32&&u<127)c=String.fromCharCode(u+0xfee0);out.push({c:c,s:st,z:z,g:gr,h:z});}
  return out;}
function rich(text,st,z,gr){var o=[];String(text).split('**').forEach(function(q,i){if(q)o=o.concat(tate(q,i%2?'b':st,z,gr));});return o;}
/* max の高さで折る（行の頭に来てはいけない字・行の終わりに来てはいけない字を守る。、。は1字だけ下にぶら下げる） */
function oru(cs,max,key,nohang){var L=[],i=0,n=cs.length;key=key||'h';
  while(i<n){while(i<n&&L.length&&(cs[i].c===' '||cs[i].c==='　'))i++;if(i>=n)break;
    var s=0,j=i;while(j<n&&s+cs[j][key]<=max+.01){s+=cs[j][key];j++;}
    if(j<n&&j>i){if(!nohang&&'、。'.indexOf(cs[j].c)>=0&&!(cs[j+1]&&cs[j+1].c!=='…'&&cs[j+1].c!=='―'&&ATAMA.indexOf(cs[j+1].c)>=0))j++;
      else{var k=j,t=0;while(t<5&&k>i+1&&(ATAMA.indexOf(cs[k].c)>=0||SHIRI.indexOf(cs[k-1].c)>=0||(cs[k].c===cs[k-1].c&&'…―'.indexOf(cs[k].c)>=0))){k--;t++;}if(t<5&&k>i)j=k;}}
    if(j===i)j++;L.push(cs.slice(i,j));i=j;}
  return L.length?L:[[]];}
Book.prototype.vcell=function(p,c,x,y){ /* x＝列のまん中 */
  if(c.c===' '||c.c==='　')return;var z=c.z;
  if(c.tcy){var w=this.tw(c.c,c.s,z*.92);this.text(p,c.c,x-w/2,y+.04*z,c.s,z*.92,c.g);return;}
  var cp=c.c.codePointAt(0),q=this.find(c.s,cp),F=FONTS[q[0]],v=F.v.get(q[1]);
  if(v===undefined&&/[―…‥〜ー：；＝→（）「」『』〈〉【】〔〕《》]/.test(c.c)){var Y=PH-y-z/2;p.o.push('q 0 -1 1 0 '+r(x)+' '+r(Y)+' cm BT '+r(c.g||0)+' g /'+q[0]+' '+r(z)+' Tf 1 0 0 1 '+r(-z/2)+' '+r(-.38*z)+' Tm <'+hex4(this.cid(q[0],q[1],cp))+'> Tj ET Q');return;}
  var g=v===undefined?q[1]:v,a=adv(F,g)*z;this.glyph(p,q[0],g,cp,x-a/2,y+.88*z,z,c.g);};
Book.prototype.vcol=function(p,cs,x,y){var B=this;cs.forEach(function(c){B.vcell(p,c,x,y);y+=c.h;});return y;};

var TOP=16*MM,VH=224*MM,OUT=13*MM,IN=16*MM,VW=PW-OUT-IN,SZ=12,PI=21,NAME=5.6*SZ;
function Tate(B){this.B=B;this.p=null;}
Tate.prototype.open=function(head){this.head=head;this.p=this.B.page('body',head);this.x=PW-(this.p.R?OUT:IN);this.u=0;};
Tate.prototype.room=function(w){return this.u+w<=VW+.5;};
Tate.prototype.put=function(cols,before,cont){ /* cols=[{w,d(p,x)}] x＝列のまん中 */
  var T=this;if(this.u)this.u+=before||0;
  cols.forEach(function(c,i){if(!T.room(c.w)){T.open(T.head);if(i&&cont)cont(T.p,T.x-T.u-c.w/2);}c.d(T.p,T.x-T.u-c.w/2);T.u+=c.w;});};
/* 役名を、言葉の切れ目で、そろった長さの k 行に分ける */
function wakeru(cs,k,max){var n=cs.length,best=null,bs=1e9;
  function kind(c){return /[0-9]/.test(c.c)?'n':/[ァ-ヶー]/.test(c.c)?'k':/[ぁ-ん]/.test(c.c)?'h':'j';}
  function bad(i){var a=cs[i-1].c,b=cs[i].c,s=0;if(ATAMA.indexOf(b)>=0||b==='ん'||b==='ン'||/^[①-⑨]$/.test(b))s+=40;if(a==='り'&&b==='部')return s+40;if(a==='・'||a==='と'||a==='部'||(a==='た'&&i>1&&cs[i-2].c==='っ'))return s;if(a==='の')return s+(b==='子'?3:0);if(kind(cs[i])==='n'&&kind(cs[i-1])!=='n')return s;if(kind(cs[i])==='h'&&kind(cs[i-1])==='j')return s+9;return s+(kind(cs[i])===kind(cs[i-1])?13:2);}
  (function go(i,left,acc,sc,mx){if(left===1){var l=n-i;if(l<1||l>max)return;var m=Math.max(mx,l),t=sc+m*1.2+(l===1?12:0);if(t<bs){bs=t;best=acc.concat([cs.slice(i)]);}return;}for(var l2=1;l2<=max&&i+l2<n;l2++)go(i+l2,left-1,acc.concat([cs.slice(i,i+l2)]),sc+bad(i+l2)+(l2===1?12:0),Math.max(mx,l2));})(0,k,[],0,0);return best;}
Tate.prototype.name=function(t,gr){ /* 役名を5.6字ぶんの所に収める。入らなければ2〜3行にする */
  var B=this.B,cs=tate(t,'b',SZ,gr),n=cs.length,H=NAME-7,L=[cs],z=Math.min(SZ,H/n);
  if(z<8.6){var a=wakeru(cs,2,Math.floor(H/6.2)),b=n>10?wakeru(cs,3,Math.floor(H/6.2)):null,f=function(x,top){return Math.min(top,H/Math.max.apply(0,x.map(function(l){return l.length;})));},za=a?f(a,9.6):0,zb=b?f(b,8.6):0;if(zb>za+.5){L=b;z=zb;}else{L=a;z=za;}}
  var m=L.length,g=z*1.08,r1=function(p,x){L.forEach(function(l,i){l.forEach(function(c){c.z=c.h=z;});B.vcol(p,l,x+((m-1)/2-i)*g,TOP);});};r1.w=Math.max(PI,m*g+3);return r1;};
Tate.prototype.serifu=function(b){var B=this.B,z=SZ,cs=(b.as?tate('〈元：'+b.as+'〉','g',7.6,.25).concat([{c:' ',h:4,z:4}]):[]).concat(rich(b.text,'m',z)),L=oru(cs,VH-NAME),nm=this.name(b.sp,0),ng=this.name(b.sp,.5);
  this.mekuri(L.length*PI+5);this.put(L.map(function(l,i){return {w:i?PI:nm.w,d:function(p,x){if(!i)nm(p,x);B.vcol(p,l,x,TOP+NAME);}};}),i0(b)?5:3.5,ng);};
/* めくる所でセリフやト書きが切れないように、左のページの終わりに入りきらない物は、まるごと次へ送る */
Tate.prototype.mekuri=function(w){if(!this.p.R&&this.u&&w<VW*.6&&!this.room(w))this.open(this.head);};
function i0(b){return b.narr;}
Tate.prototype.togaki=function(t){var B=this.B,z=10.2,ind=2.4*SZ,L=oru(rich(t,'g',z,.12),VH-ind);this.mekuri(L.length*17.5+7);this.put(L.map(function(l){return {w:17.5,d:function(p,x){B.vcol(p,l,x,TOP+ind);}};}),7);this.u+=3;};
Tate.prototype.naka=function(t){var B=this.B,L=oru(rich(t,'b',13),VH-14);if(!this.room(14+PI*(L.length+3)))this.open(this.head);
  this.put(L.map(function(l,i){return {w:23,d:function(p,x){B.vcol(p,l,x,TOP+14);if(!i)B.line(p,x+12,TOP,x+12,TOP+VH*.62,.9);}};}),15);this.u+=4;};
Tate.prototype.ba=function(s){var B=this.B;this.open(s.head);var p=this.p,x=this.x;
  var z=Math.min(26,VH/Math.max(8,(s.name+s.sub).length+3));
  if(s.sub){var y=B.vcol(p,tate(s.name,'b',14,.25),x-z/2,TOP);B.vcol(p,tate(s.sub,'m',z),x-z/2,Math.max(y+12,TOP+54));}else B.vcol(p,tate(s.name,'m',z),x-z/2,TOP);
  B.line(p,x-z-7,TOP,x-z-7,TOP+VH,.8);
  var w=72*MM,X=x-z-17-w,Y=TOP;if(s.img&&B.E[s.img]){var h=w*9/16;B.img(p,s.img,X,Y,w,h);Y+=h+8;}
  if(s.time){B.text(p,'上演の目安　'+s.time,X,Y,'g',9);Y+=17;}
  if(s.who.length){B.text(p,'この場面に出る人',X,Y,'b',9.5);B.line(p,X,Y+13.5,X+w,Y+13.5,.6);Y+=19;
    var zz=s.who.length>70?7:s.who.length>40?8:9,cx=X;s.who.forEach(function(n){var q=B.tw(n,'g',zz)>w?n.split(/(?<=・)/):[n];q.forEach(function(t,i){var a=B.tw(t,'g',zz);if(cx>X&&cx+a>X+w){cx=X;Y+=zz*1.6;}B.text(p,t,cx,Y,'g',zz);cx+=a+(i===q.length-1?zz*.9:0);});});Y+=zz*1.6;}
  this.u=z+17+w+12;};

/* ================= 横書き ================= */
function Yoko(B,o){this.B=B;o=o||{};this.top=o.top||17*MM;this.bot=PH-(o.bot||17*MM);this.p=null;}
Yoko.prototype.open=function(head){if(head!==undefined)this.head=head;this.p=this.B.page('front',this.head);this.x=this.p.R===this.B.rtl||(!this.B.rtl&&!this.p.R)?0:0;this.x=this.p.R?IN:OUT;this.w=PW-IN-OUT;this.y=this.top;};
Yoko.prototype.need=function(h){if(!this.p||this.y+h>this.bot){this.open();return true;}};
Yoko.prototype.cells=function(runs,st,z){var B=this.B,o=[];(typeof runs==='string'?[{t:runs}]:runs).forEach(function(q){var s=q.s||st,zz=z*(q.z||1);
  if(q.br){o.push({br:1,c:'\n',w:0});return;}
  if(q.rt){o.push({c:q.t[0],ru:q.t,rt:q.rt,s:s,z:zz,w:Math.max(B.tw(q.t,s,zz),B.tw(q.rt,'g',zz*.5)),g:q.g});return;}
  String(q.t).split('**').forEach(function(a,i){Array.from(a).forEach(function(c){if(c==='\n')return;o.push({c:c,s:i%2?'b':s,z:zz,w:B.w(c,i%2?'b':s,zz),g:q.g});});});});return o;};
Yoko.prototype.wrap=function(cs,w,nh){var L=[],q=[];cs.forEach(function(c){if(c.br){L=L.concat(oru(q,w,'w',nh));q=[];}else q.push(c);});return L.concat(oru(q,w,'w',nh));};
Yoko.prototype.row=function(l,x,y,z){var B=this.B,p=this.p;l.forEach(function(c){var yy=y+(z-c.z)*.9;if(c.ru){var a=B.tw(c.ru,c.s,c.z);B.text(p,c.ru,x+(c.w-a)/2,yy,c.s,c.z,c.g);a=B.tw(c.rt,'g',c.z*.5);B.text(p,c.rt,x+(c.w-a)/2,yy-c.z*.52,'g',c.z*.5,c.g);}else if(c.c!==' ')B.text(p,c.c,x,yy,c.s,c.z,c.g);x+=c.w;});};
Yoko.prototype.para=function(runs,o){o=o||{};var T=this,z=o.z||10.5,ld=(o.ld||1.7)*z,ind=o.ind||0,cs=this.cells(runs,o.s||'g',z),L=this.wrap(cs,(o.w||(PW-IN-OUT))-ind);
  L.forEach(function(l,i){T.need(ld);if(!i&&o.bul)T.B.text(T.p,o.bul,T.x+ind-T.B.tw(o.bul,'b',z)-z*.1,T.y+(ld-z)/2,'b',z);T.row(l,T.x+ind,T.y+(ld-z)/2,z);T.y+=ld;});this.y+=o.gap===undefined?z*.4:o.gap;};
Yoko.prototype.h2=function(t,sm){
  if(typeof t!=='string'){var q=t,T=this;t=q.map(function(x){return x.t||'';}).join('');if(q.some(function(x){return x.rt;})){if(this.p&&this.y>this.top+1)this.y+=14;this.need(76);this.y+=7;var cs=this.cells(q,'b',17),sw=cs.reduce(function(a,c){return a+c.w;},0);if(sw>this.w)cs=this.cells(q,'b',17*this.w/sw);this.row(cs,this.x,this.y,17);this.B.line(this.p,this.x,this.y+23,this.x+this.w,this.y+23,1.3);this.y+=34;return;}}
  var z=17;if(this.p&&this.y>this.top+1)this.y+=14;this.need(70);this.B.text(this.p,t,this.x,this.y,'b',this.B.fit(t,'b',z,this.w*.78));if(sm)this.B.text(this.p,sm,this.x+this.w,this.y+7,'g',8.5,.3,'r');this.B.line(this.p,this.x,this.y+z+6,this.x+this.w,this.y+z+6,1.3);this.y+=z+17;};
Yoko.prototype.h3=function(t){if(this.y>this.top+1)this.y+=7;this.need(60);this.B.rect(this.p,this.x,this.y,5,12,0,0,0);this.B.text(this.p,t,this.x+10,this.y,'b',this.B.fit(t,'b',11.5,this.w-10));this.y+=19;};
Yoko.prototype.table=function(rows,ws,o){o=o||{};var T=this,z=o.z||9.5,ld=z*(o.ld||1.5),pd=4,sum=ws.reduce(function(a,b){return a+b;},0),W=PW-IN-OUT;ws=ws.map(function(w){return w*W/sum;});
  rows.forEach(function(rw){var Ls=rw.map(function(c,i){return T.wrap(T.cells(c.t,c.h?'b':'g',z),ws[i]-2*pd,1);}),h=Math.max.apply(0,Ls.map(function(l){return l.length;}))*ld+2*pd;h=Math.max(h,o.mh||0);T.need(Math.min(h,T.bot-T.top));var x=T.x;
    rw.forEach(function(c,i){T.B.rect(T.p,x,T.y,ws[i],h,.6,.35,c.h?.92:null);Ls[i].forEach(function(l,k){T.row(l,x+pd,T.y+pd+k*ld+(ld-z)/2,z);});x+=ws[i];});T.y+=h;});this.y+=10;};

/* ================= 表紙・うしろ ================= */
function star(B,p,x,y,R,g){var a=[];for(var i=0;i<10;i++){var q=-Math.PI/2+i*Math.PI/5,k=i%2?R*.42:R;a.push([x+Math.cos(q)*k,y+Math.sin(q)*k]);}B.poly(p,a,g||0);}
function waku(B,p){/* 下は、折り目の「1枚目おもて」の字と重ならないように15mmあける */B.rect(p,8*MM,8*MM,PW-16*MM,PH-23*MM,2.2,0,null,11);B.rect(p,10.2*MM,10.2*MM,PW-20.4*MM,PH-27.4*MM,.7,0,null,7);}
function hyoshi(B,s){var p=B.page('cover');waku(B,p);var R=PW-17*MM,t=s.titleL,n=Math.max.apply(0,t.map(function(x){return x.length;}));
  if(B.rtl){var H=150*MM,z=Math.min(t.length>1?40:46,(H-30)/(n+(t.length>1?1:0))),x=R-z/2;t.forEach(function(q,i){B.vcol(p,tate(q,'m',z),x,17*MM+(i?z:0));x-=z*1.2;});
    x-=2;B.vcol(p,tate('〜'+s.sub+'〜','g',Math.min(12,(H-40)/(s.sub.length+2)),.1),x+z*.28,17*MM+34);
    var w=x-16*MM-4,h=w*4/3,mx=142*MM;if(h>mx){h=mx;w=h*3/4;}B.img(p,'title',16*MM,18*MM,w,h);}
  else{var W=PW-36*MM,y=18*MM,hh=W*9/16;if(B.img(p,'title',18*MM,y,W,hh))y+=hh;y+=30;if(s.tag){B.text(p,s.tag,PW/2,y,'b',12,.15,'c');y+=30;}
    var zz=Math.min(40,W/n);t.forEach(function(q){B.text(p,q,PW/2,y,'b',zz,0,'c');y+=zz*1.35;});}
  var Y=PH-(s.memo?84:78)*MM+10*MM;if(s.memo){B.text(p,s.memo,18*MM,Y,'g',10.5,.1);Y+=26;}else Y+=14;
  s.fields.forEach(function(f){B.text(p,f,18*MM,Y+11,'b',13);var a=B.tw(f,'b',13);B.line(p,18*MM+a+10,Y+27,PW-18*MM,Y+27,.9);Y+=46;});
  return p;}
function uraByoshi(B,s){var p=B.page('back');waku(B,p);star(B,p,PW/2,70*MM,26);var y=92*MM;s.titleL.forEach(function(q){B.text(p,q,PW/2,y,'m',B.fit(q,'m',26,PW-50*MM),0,'c');y+=36;});
  y+=8;B.text(p,'作：川合智宏',PW/2,y,'b',12,0,'c');y+=46;
  ['学校での上演は無料です。連絡はいりません。','子どもの実態や人数に合わせて、','自由に直してかまいません。','この台本を販売したり、','ほかのサイトで配ったりすることはできません。'].forEach(function(t){B.text(p,t,PW/2,y,'g',10.5,0,'c');y+=19;});}
function memo(B){var p=B.page('memo','メモ'),x=p.R?IN:OUT,w=PW-IN-OUT,y=17*MM;B.text(p,'メモ',x,y,'b',15);y+=40;while(y<PH-18*MM){B.line(p,x,y,x+w,y,.5,.55);y+=27;}}
function shiage(B){ /* ページ番号・はしらと、めくるほど幕が開く絵 */
  var N=B.P.length;B.P.forEach(function(p,i){if(p.kind==='cover'||p.kind==='back')return;var k=i/(N-1),e=12*MM,y=PH-15*MM,w=27,h=19,x=p.R?PW-e-w:e,m=x+w/2;
    B.text(p,String(p.no),p.R?x-6:x+w+6,y+5,'b',10.5,.1,p.R?'r':null);
    star(B,p,m,y+h*.56,5.2,0);var c=(w/2)*(1-k*.82);B.rect(p,x,y,c,h,0,0,.45);B.rect(p,x+w-c,y,c,h,0,0,.45);for(var q=1;q<3;q++){B.line(p,x+c*q/3,y,x+c*q/3,y+h,.5,.85);B.line(p,x+w-c*q/3,y,x+w-c*q/3,y+h,.5,.85);}
    B.rect(p,x,y-2.5,w,4,0,0,.2);B.rect(p,x,y,w,h,.9,.1);
    if(p.head){var z=8.5;B.text(p,p.head,p.R?PW-OUT:OUT,8*MM,'b',z,.3,p.R?'r':null);}});}

/* ================= 14本の劇（縦書き） ================= */
function midashi(t){var m=/^([^「（]+)(?:「([\s\S]+?)」)?(?:（([\s\S]*)）)?$/.exec(t)||[0,t],q=/(?:^|目安|・)((?:約)?[\d.]+分(?:半|\d+秒)?)$/.exec(m[3]||'');return {name:m[1].trim(),sub:m[2]||'',time:q?'約'+q[1].replace('約',''):''};}
function katamari(L){ /* 語り部1〜44 のようにまとめる */
  var o=[],g={};L.forEach(function(n){var m=/^(.*語り部)(\d+)$/.exec(n);if(!m){o.push(n);return;}if(!g[m[1]]){g[m[1]]=[];o.push(g[m[1]]);g[m[1]].k=m[1];}g[m[1]].push(+m[2]);});
  return o.map(function(x){if(typeof x==='string')return x;x.sort(function(a,b){return a-b;});var s=[],i=0;while(i<x.length){var j=i;while(j+1<x.length&&x[j+1]===x[j]+1)j++;s.push(j>i+1?x[i]+'〜'+x[j]:j>i?x[i]+'・'+x[j]:x[i]);i=j+1;}return x.k+s.join('・');});}
/* q={R,title,titleL,sub,about,names,ver,bg(場の名)→絵の名,memo} */
function geki(q){var R=q.R,S=[],cur=null,act={};R.actors.forEach(function(a){act[a.label]=1;});
  R.blocks.forEach(function(b){var h=b.t==='h1'||(b.t==='h2'&&/^エピローグ/.test(b.text));
    if(h){var m=midashi(b.text);cur={name:m.name,sub:m.sub,time:m.time,head:m.name+(m.sub?'「'+m.sub+'」':''),seg:b.seg,B:[],w:{}};S.push(cur);(b.swap||[]).forEach(function(s){cur.B.push({t:'dir',text:'【交代】'+s});});return;}
    if(!cur)return;
    cur.B.push(b);(b.t==='h2'?b.swap||[]:[]).forEach(function(s){cur.B.push({t:'dir',text:'【交代】'+s});});
    if(b.t==='line'){var w=(b.who||[]).map(function(n){return typeof n==='number'?'語り部'+n:n;});if(!w.length)w=act[b.sp]?[b.sp]:b.sp.split('と');w.forEach(function(n){if(act[n])cur.w[n]=1;});}});
  S.forEach(function(s){s.who=katamari(R.actors.map(function(a){return a.label;}).filter(function(n){return s.w[n];}));s.img=q.bg(s);});
  return Object.assign({rtl:true,fields:['なまえ','わたしの役'],scenes:S},q);}
function kumiGeki(B,s){var R=s.R,Y=new Yoko(B),T=new Tate(B);hyoshi(B,s);
  /* この台本の使い方 */
  Y.open('この台本の使い方');Y.h2('この台本の使い方');var k=0,how=[['自分のセリフに、印をつけよう。','名前の所にも印をつけると、ページを開いた時にすぐ見つかる。'],['（　）の中は「ト書き」。','動きや気持ち、音や光のことが書いてある。セリフと同じくらい大事。']];
  if(R.actors.some(function(a){return /[①-⑨]$/.test(a.label);}))how.push(['①②③は、同じ人物を交代で演じるしるし。','前の人の声の高さや歩き方をよく見て、つないでいこう。']);
  if(Object.keys(R.mergeTo).length)how.push(['〈元：〇〇〉は、ほかの役の分も言うしるし。','〇〇のセリフを、かわりに言う所。配役の「＋〇〇」も同じ。']);
  how.push(['ページのはじめの、うすい字の名前は「続き」のしるし。','前のページから、その人のセリフが続いている。']);how.push(['気づいたことは、空いている所に書きこもう。','「ここで一歩前へ」「3秒待つ」など、自分だけのメモにする。']);how.push(['「練習のきろく」は、うら表紙をめくった、すぐ内がわ。','読めた、覚えた、動けた、通した、に○をつけていこう。']);
  how.forEach(function(h){k++;Y.need(44);Y.B.rect(Y.p,Y.x,Y.y+1,19,19,0,0,0,9);B.text(Y.p,String(k),Y.x+9.5,Y.y+5,'b',11,1,'c');var y0=Y.y;Y.para(h[0],{s:'b',z:11.5,ind:28,gap:0,ld:1.6});Y.para(h[1],{z:10,ind:28,gap:0,ld:1.6});Y.y+=7;B.line(Y.p,Y.x,Y.y,Y.x+Y.w,Y.y,.5,.6,'2 2');Y.y+=8;});
  var ex=null,dr=null;s.scenes.some(function(c){return c.B.some(function(b,i){if(b.t==='line'&&!b.narr&&!b.as&&!b.asRole&&b.text.length>=12&&b.text.length<=34&&b.text.indexOf('（')<0){ex=b;for(var j=i-1;j>=0;j--)if(c.B[j].t==='dir'&&c.B[j].text.length<40&&c.B[j].text[0]==='（'){dr=c.B[j];break;}return !!dr;}});});
  var hL=PH-17*MM-Y.y-14;if(ex&&hL>150){hL=Math.min(hL,250);Y.y+=6;B.text(Y.p,'読み方のれい',Y.x,Y.y,'b',10.5);Y.y+=18;B.rect(Y.p,Y.x,Y.y,Y.w,hL-10,.9,0,null,8);var x=Y.x+Y.w-24,yy=Y.y+12,mh=hL-34;
    if(dr)oru(rich(dr.text,'g',10.2,.12),mh-24).slice(0,3).forEach(function(l){B.vcol(Y.p,l,x,yy+24);x-=17.5;});x-=5;var xn=x,nz=Math.min(12,62/tate(ex.sp,'b',1).length);B.vcol(Y.p,tate(ex.sp,'b',nz),x,yy);oru(rich(ex.text,'m',12),mh-NAME).slice(0,4).forEach(function(l){B.vcol(Y.p,l,x,yy+NAME);x-=PI;});
    var lx=Y.x+14,ly=Y.y+16;['小さい字　…　ト書き（動き・音・光）','上の太い字　…　話す人の名前','その下　…　セリフ'].forEach(function(t){B.text(Y.p,t,lx,ly,'g',10);ly+=20;});}
  /* あらすじと場面 */
  Y.open('どんなお話？');Y.h2('どんなお話？');Y.para(s.about,{z:10.5,ld:1.8,gap:14});Y.h2('場面のながれ');
  Y.table(s.scenes.map(function(c){return [{t:c.name,h:1},{t:c.sub||'　'},{t:c.time||'　'}];}),[32,88,24],{z:10.5,mh:24});
  /* 配役 */
  Y.open('配役');Y.h2('配役',R.N+'人で演じる台本');var G=[],gi={};R.actors.forEach(function(a){if(!gi[a.group]){gi[a.group]={n:a.group,a:[]};G.push(gi[a.group]);}gi[a.group].a.push(a);});
  var c0=B.P.length,cp=Y.p,cl=cp.o.length,cy=Y.y;haiyaku(1);if(B.P.length>c0&&Y.y<Y.top+130)[.93,.87,.81].some(function(v){var n=B.P.length;B.P.length=c0;cp.o.length=cl;Y.p=cp;Y.y=cy;Y.x=cp.R?IN:OUT;haiyaku(v);return B.P.length<n;});
  function haiyaku(v){G.forEach(function(g){Y.h3(g.n+'（'+g.a.length+'人）');var n=3,gap=10,w=(Y.w-gap*(n-1))/n;
    for(var i=0;i<g.a.length;i+=n){var rw=g.a.slice(i,i+n),sm=rw.map(function(a){var t=a.also.length?'＋'+a.also.join('・'):'',m=/語り部(\d+組)/.exec(a.desc||'');return t||(m?m[1]:'');}),h=(sm.some(Boolean)?25:17)*v;Y.need(h);
      rw.forEach(function(a,j){var x=Y.x+j*(w+gap),nm=s.names[a.label]||'',z=B.fit(a.label,'b',9.5,w*(nm?.55:.62));B.text(Y.p,a.label,x,Y.y+3*v,'b',z);if(nm)B.text(Y.p,nm,x+w,Y.y+3*v,'g',B.fit(nm,'g',9.5,w*.42),0,'r');
        if(sm[j])B.text(Y.p,sm[j],x,Y.y+14.5*v,'g',B.fit(sm[j],'g',8,w),.2);B.line(Y.p,x,Y.y+h-1.5,x+w,Y.y+h-1.5,.5,.5,'1 2');});Y.y+=h;}
    Y.y+=9*v;});}
  /* 本文 */
  s.scenes.forEach(function(c){T.ba(c);c.B.forEach(function(b){if(b.t==='line')T.serifu({sp:b.sp,text:b.text,as:b.asRole,narr:b.narr});else if(b.t==='h2'||b.t==='h3')T.naka(b.text);else T.togaki(b.text);});});
  /* うしろ：4の倍数にそろえる */
  while((B.P.length+2)%4)memo(B);
  Y.open('練習のきろく');Y.h2('練習のきろく','できたら○。日づけも書こう');var H=['場面','読めた','覚えた','動けた','通した','ひとこと'].map(function(t){return {t:t,h:1};});
  Y.table([H].concat(s.scenes.map(function(c){return [{t:c.name,h:1},{t:''},{t:''},{t:''},{t:''},{t:''}];})),[30,16,16,16,16,62],{z:9.5,mh:Math.min(34,300/(s.scenes.length+1))});Y.y+=4;Y.h2('本番の日の自分へ');B.rect(Y.p,Y.x,Y.y,Y.w,Math.max(60,Math.min(170,Y.bot-Y.y-4)),.9,0,null,8);
  uraByoshi(B,s);shiage(B);}

/* ================= 特別支援の先生への5本（横書き） ================= */
function mieru(e){return e.getClientRects().length>0&&root.getComputedStyle(e).display!=='none';}
function runsOf(n,st,z){var o=[];n.childNodes.forEach(function(c){if(c.nodeType===3){var t=c.nodeValue.replace(/\s*\n\s*/g,'');if(t)o.push({t:t,s:st,z:z});return;}if(c.nodeType!==1)return;var g=c.tagName;
  if(/^(BUTTON|IMG|INPUT|SCRIPT|CANVAS)$/.test(g)||!mieru(c)&&g!=='BR')return;
  if(g==='BR'){o.push({br:1});return;}
  if(g==='RUBY'){var rt=c.querySelector('rt').textContent,b='';c.childNodes.forEach(function(x){if(x.nodeType===3)b+=x.nodeValue;});o.push({t:b,rt:rt,s:st,z:z});return;}
  if(g==='Q'){o.push({t:'「',s:st,z:z});o=o.concat(runsOf(c,st,z));o.push({t:'」',s:st,z:z});return;}
  if(g==='SMALL'){if(o.length)o.push({t:'　'});o=o.concat(runsOf(c,st,.84*(z||1)));o.push({t:'　'});return;}
  o=o.concat(runsOf(c,g==='B'?'b':st,z));});return o;}
function nuku(e){var c=e.cloneNode(true);Array.prototype.forEach.call(c.querySelectorAll('rt,rp'),function(x){x.remove();});return c.textContent;}
function shien(){var d=document,body=d.body,ko=body.classList.contains('c'),t=d.querySelector('.h5 h1').textContent.trim().split(/\s+/),m=d.querySelector('[data-m].on');
  return {rtl:false,title:t.join(''),titleL:t,tag:d.querySelector('.h5 .tag').textContent,ko:ko,ruby:m&&m.getAttribute('data-m')==='1',big:body.classList.contains('big'),fields:ko?['なまえ','やる こと']:['なまえ','役']};}
function kumiShien(B,s){var d=document,Y=new Yoko(B),z=(s.ko?15:12)*(s.big?1.2:1),lead=s.ruby?2:1.65,W=PW-IN-OUT;hyoshi(B,s);
  function flow(e){Array.prototype.forEach.call(e.children,function(c){if(!mieru(c)&&c.tagName!=='TABLE')return;if(c.tagName==='TABLE'&&!mieru(c))return;var g=c.tagName;
    if(g==='H2')Y.h2(runsOf(c,'b'));else if(g==='H3'){var sm=c.querySelector('small');Y.h3(sm?c.textContent.replace(sm.textContent,'')+'　'+sm.textContent:c.textContent);}
    else if(g==='P')Y.para(runsOf(c),{z:10.5,ld:s.ruby?1.9:1.65});
    else if(g==='UL'||g==='OL')Array.prototype.forEach.call(c.children,function(l){Y.para(runsOf(l),{z:10.5,ind:14,bul:'・',ld:s.ruby?1.9:1.6,gap:2});});
    else if(g==='TABLE'){var R=Array.prototype.map.call(c.rows,function(w){return Array.prototype.map.call(w.cells,function(q){return {t:runsOf(q),h:q.tagName==='TH'};});}),n=Math.max.apply(0,R.map(function(x){return x.length;}));
      if(!n)return;var len=function(x){return x.reduce(function(a,q){return a+(q.t||'').length;},0);},ws=[];for(var i=0;i<n;i++){var a=Math.max.apply(0,R.map(function(x){return x[i]?len(x[i].t):0;}));ws.push(n===2?(i?70:30):i===0&&a<4?6:Math.max(14,Math.min(46,a)));}
      R.forEach(function(x){while(x.length<n)x.push({t:''});});Y.table(R,ws,{z:9.5,ld:s.ruby?1.9:1.5,mh:e.classList.contains('kami')?34:0});}
    else if(g==='DL'||g==='DIV'||g==='SECTION')flow(c);});}
  var secs=Array.prototype.filter.call(d.querySelectorAll('main>section'),function(e){return mieru(e)&&e.id!=='hon'&&e.id!=='kyoku'&&e.id!=='sasshi'&&!e.classList.contains('hoka');}),hon=d.getElementById('hon');
  function mae(e){return !!(e.compareDocumentPosition(hon)&4);}
  secs.filter(mae).forEach(function(e,i){var h=e.querySelector('h2');if(!i||e.classList.contains('kami'))Y.open(h?nuku(h):'');else Y.y+=10;if(h)Y.head=nuku(h).replace(/（.*/,'');flow(e);});
  /* 流れ */
  Y.open(s.ko?'':'流れ');Y.h2(runsOf(d.querySelector('#hon h2'),'b'));Array.prototype.forEach.call(d.querySelectorAll('#nagare>li'),function(l,i){var im=l.querySelector('img'),n=im&&im.getAttribute('src').replace(/^.*\/|\.jpg$/g,''),h=Math.min(92,(Y.bot-Y.top-60)/d.querySelectorAll('#nagare>li').length-8);Y.need(h+8);var iw=h*16/9;if(n&&B.E[n])B.img(Y.p,n,Y.x+22,Y.y,iw,h);B.text(Y.p,String(i+1),Y.x,Y.y+h/2-9,'b',16);
    var x0=Y.x,w0=Y.w,y0=Y.y;Y.x=x0+22+iw+14;Y.y=y0+h/2-(l.querySelector('small')&&mieru(l.querySelector('small'))?24:9);Y.para(runsOf(l.querySelector('b'),'b'),{z:13,w:w0-36-iw,gap:2,ld:s.ruby?1.9:1.5});var sm=l.querySelector('small');if(sm&&mieru(sm))Y.para(runsOf(sm),{z:10,w:w0-36-iw,gap:0,ld:1.5});Y.x=x0;Y.y=y0+h+8;});
  /* 台本 */
  Array.prototype.forEach.call(d.querySelectorAll('#dai .ba'),function(b){
    var n0=B.P.length,p0=Y.p,o0=p0.o.length,y0=Y.y,h0=Y.head,x0=Y.x,ph=p0.head;function modosu(){B.P.length=n0;p0.o.length=o0;p0.head=ph;Y.p=p0;Y.y=y0;Y.head=h0;Y.x=x0;}
    if(s.ko){var rr=b.classList.contains('rr'),t2=[[1,1],[.85,.95],[.7,.9],[.55,.86]],j;if(rr){ba(b,1,1);if(B.P.length===n0)return;modosu();}for(j=0;j<4;j++){ba(b,t2[j][0],t2[j][1],1);if(B.P.length===n0+1)return;modosu();}ba(b,1,1,1);return;}
    ba(b,1,1);var n1=B.P.length;if(n1>n0+(b.classList.contains('rr')?0:1)&&Y.y<Y.top+105){var i,t=[[.8,.94],[.62,.9],[.5,.86]];for(i=0;i<3;i++){modosu();ba(b,t[i][0],t[i][1]);if(B.P.length<n1)return;}modosu();ba(b,1,1);}});
  function ba(b,si,sg,np){var h=nuku(b.querySelector('h2')),cont=b.classList.contains('rr');
    if(cont&&!np&&Y.y+230<Y.bot){Y.y+=18;Y.head=Y.p.head=h;}else Y.open(h);
    Y.h2(runsOf(b.querySelector('h2'),'b'));var im=b.querySelector('img.em');if(im&&mieru(im)){var n=im.getAttribute('src').replace(/^.*\/|\.jpg$/g,''),w=W*(s.ko?1:.62)*si,hh=w*9/16;if(B.E[n]){Y.need(hh);B.img(Y.p,n,Y.x+(W-w)/2,Y.y,w,hh);Y.y+=hh+14;}}
    Array.prototype.forEach.call(b.children,function(c){if(!mieru(c)||c.tagName==='H2'||c.tagName==='IMG')return;
      if(c.classList.contains('l')){ /* 左に言う人、右に中身 */
        var lb=c.querySelector('b'),lw=s.ko?104:88,cs=[],ser=/ [ts]( |$)/.test(' '+c.className),zz=ser||s.ko?z:z*.9;Array.prototype.forEach.call(c.children,function(x){if(x!==lb&&mieru(x))cs=cs.concat(runsOf(x,null));});
        var L=Y.wrap(Y.cells(cs,ser?'b':'g',zz),W-lw-8,1),ld=zz*lead*sg,h=Math.max(L.length*ld,20)+8*sg,N=Y.wrap(Y.cells(runsOf(lb,'b'),'b',Math.min(11.5,zz)),lw-12);h=Math.max(h,N.length*16+8);
        if(Y.y+h>Y.bot&&h<Y.bot-Y.top)Y.open();if(ser)B.rect(Y.p,Y.x,Y.y,W,h,0,0,.93,5);var nz=Math.min(11.5,zz),ny=Y.y+4+(ld-zz)*(s.ruby?.72:.5)+.88*(zz-nz);N.forEach(function(l,i){Y.row(l,Y.x+6,ny+i*16,nz);});L.forEach(function(l,i){Y.row(l,Y.x+lw,Y.y+4+i*ld+(ld-zz)*(s.ruby?.72:.5),zz);});Y.y+=h+4;return;}
      if(c.classList.contains('kk')){var sp=c.querySelector('span:not(.bgb span)')||c,ti=c.querySelector('span>b'),tx=ti?ti.parentNode:sp;Y.need(30);Y.para(runsOf(tx),{z:9.5,ind:12,gap:6});return;}
      if(c.classList.contains('mo')){Y.need(70);Y.y+=6;Y.h3(c.querySelector('b').textContent);Array.prototype.forEach.call(c.querySelectorAll('dt'),function(q){Y.need(54);Y.para(runsOf(q,'b'),{z:10,ind:12,bul:'・',gap:0});Y.para(runsOf(q.nextElementSibling),{z:10,ind:12,gap:5});});return;}
      if(c.tagName==='P')Y.para(runsOf(c),{z:s.ko?13:10.5,ld:s.ruby?1.9:1.6,gap:8});});}
  secs.filter(function(e){return !mae(e);}).forEach(function(e,i){var h=e.querySelector('h2');if(!i||e.classList.contains('kami'))Y.open(h?nuku(h):'');else Y.y+=10;if(h)Y.head=nuku(h).replace(/（.*/,'');flow(e);});
  while((B.P.length+1)%4)memo(B);uraByoshi(B,s);shiage(B);}

/* ================= PDFを書く ================= */
function ttf(F,U){ /* 使った字だけの書体 */
  var gs=U.g.slice(),mp=new Map(U.m),out=[],i;function add(g){if(!mp.has(g)){mp.set(g,gs.length);gs.push(g);}return mp.get(g);}
  for(i=0;i<gs.length;i++){var b=glyf(F,gs[i]);if(b.length){var v=new DataView(b.buffer,b.byteOffset,b.length);if(v.getInt16(0)<0){b=b.slice();v=new DataView(b.buffer);var p=10,f;do{f=v.getUint16(p);v.setUint16(p+2,add(v.getUint16(p+2)));p+=4+(f&1?4:2)+(f&8?2:f&64?4:f&128?8:0);}while(f&32);}}out.push(b);}
  var n=gs.length,loc=new DataView(new ArrayBuffer(4*(n+1))),hm=new DataView(new ArrayBuffer(4*n)),off=0;
  out.forEach(function(b,j){loc.setUint32(4*j,off);off+=(b.length+3)&~3;hm.setUint16(4*j,F.dv.getUint16(F.hm+4*gs[j],true));hm.setInt16(4*j+2,F.dv.getInt16(F.hm+4*gs[j]+2,true));});loc.setUint32(4*n,off);
  var gl=new Uint8Array(off);out.forEach(function(b,j){gl.set(b,loc.getUint32(4*j));});
  var hd=unhex(F.J.head),hh=unhex(F.J.hhea),mx=unhex(F.J.maxp);new DataView(hd.buffer).setInt16(50,1);new DataView(hh.buffer).setUint16(34,n);new DataView(mx.buffer).setUint16(4,n);
  var T=[['glyf',gl],['head',hd],['hhea',hh],['hmtx',new Uint8Array(hm.buffer)],['loca',new Uint8Array(loc.buffer)],['maxp',mx]],pos=12+16*T.length,tot=pos;T.forEach(function(t){tot+=(t[1].length+3)&~3;});
  var o=new Uint8Array(tot),d=new DataView(o.buffer);d.setUint32(0,0x10000);d.setUint16(4,T.length);d.setUint16(6,64);d.setUint16(8,2);d.setUint16(10,16*T.length-64);
  T.forEach(function(t,j){var q=12+16*j;for(var c=0;c<4;c++)o[q+c]=t[0].charCodeAt(c);o.set(t[1],pos);var s=0,l=(t[1].length+3)&~3;for(var x=0;x<l;x+=4)s=(s+d.getUint32(pos+x))>>>0;d.setUint32(q+4,s);d.setUint32(q+8,pos);d.setUint32(q+12,t[1].length);pos+=l;});return o;}
function menzuke(B,pa){var N=B.P.length,w=pa.w*MM,h=pa.h*MM,sh=[],i,f;if(pa.one)return B.P.map(function(p){return {w:PW,h:PH,a:[[p,0,0,1]]};});
  var s=Math.min(w/2/PW,h/PH),y=(h-PH*s)/2,x=(w/2-PW*s);function face(l,rr,t){f={w:w,h:h,a:[[B.P[l-1],x,y,s],[B.P[rr-1],w/2,y,s]],lab:t};sh.push(f);}
  for(i=0;i<N/4;i++){var a=2*i+1,b=N-2*i,c=2*i+2,d=N-2*i-1;if(B.rtl){face(a,b,(i+1)+'枚目おもて');face(d,c,(i+1)+'枚目うら');}else{face(b,a,(i+1)+'枚目おもて');face(c,d,(i+1)+'枚目うら');}}return sh;}
function kaku(B,s,pa){var out=[],off=[],pos=0,jobs=[],n=0,objs=[];
  function id(){objs.push(null);return objs.length;}
  function set(i,dict,data,raw){if(data===undefined){objs[i-1]=[enc(i+' 0 obj\n'+dict+'\nendobj\n')];return;}
    jobs.push((raw?Promise.resolve(data):zip(data,root.CompressionStream)).then(function(z){objs[i-1]=[enc(i+' 0 obj\n<<'+dict+(raw?'':'/Filter/FlateDecode')+'/Length '+z.length+'>>stream\n'),z,enc('\nendstream\nendobj\n')];}));}
  var cat=id(),pgs=id(),res=id(),inf=id(),sheets=menzuke(B,pa),fr='',xr='';
  if(!pa.one)sheets.forEach(function(q){var p={o:[]},m=q.w/2;q.ex=p;});
  /* 刷れないふち（5mmほど）より内がわに、折り目の点線（上と下）と、重ねる順の字を置く */
  var lab=sheets.map(function(q){if(!q.lab)return '';var p={o:[]},z=8,m=q.w/2;B.text(p,q.lab,m-5,PH-8*MM-z,'g',z,.25,'r');var ln=function(a,b){return ' '+r(m)+' '+r(a)+' m '+r(m)+' '+r(b)+' l S';};return p.o.join('\n')+'\nq .7 w .35 G [2.5 2] 0 d'+ln(q.h,q.h-12*MM)+ln(0,12*MM)+' Q';});
  ['m','g','b'].forEach(function(k){var F=FONTS[k],U=B.use[k];if(U.g.length<2)return;var f=id(),c=id(),de=id(),ff=id(),tu=id(),W=U.g.map(function(g){return Math.round(adv(F,g)*1000);}).join(' '),nm='SASSHI+BIZUD'+k.toUpperCase();fr+='/'+k+' '+f+' 0 R';
    set(f,'<</Type/Font/Subtype/Type0/BaseFont/'+nm+'/Encoding/Identity-H/DescendantFonts['+c+' 0 R]/ToUnicode '+tu+' 0 R>>');
    set(c,'<</Type/Font/Subtype/CIDFontType2/BaseFont/'+nm+'/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor '+de+' 0 R/DW 1000/W[0['+W+']]/CIDToGIDMap/Identity>>');
    set(de,'<</Type/FontDescriptor/FontName/'+nm+'/Flags 4/FontBBox[-200 -200 1200 1000]/ItalicAngle 0/Ascent 880/Descent -120/CapHeight 740/StemV '+(k==='b'?140:80)+'/FontFile2 '+ff+' 0 R>>');
    var tt=ttf(F,U);set(ff,'/Length1 '+tt.length,tt);
    var mp='',q=[];for(var i=1;i<U.c.length;i++){var h='';Array.from(String.fromCodePoint(U.c[i]||63)).forEach(function(ch){for(var j=0;j<ch.length;j++)h+=hex4(ch.charCodeAt(j));});q.push('<'+hex4(i)+'> <'+h+'>');if(q.length===100||i===U.c.length-1){mp+=q.length+' beginbfchar\n'+q.join('\n')+'\nendbfchar\n';q=[];}}
    set(tu,'',enc('/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /X def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n'+mp+'endcmap end end'));});
  Object.keys(B.im).forEach(function(k){var i=id(),e=B.E[k],d=b64(e[2]);xr+='/I_'+k+' '+i+' 0 R';set(i,'/Type/XObject/Subtype/Image/Width '+e[0]+'/Height '+e[1]+'/ColorSpace/DeviceGray/BitsPerComponent 8/Filter/DCTDecode',d,1);});
  set(res,'<</Font<<'+fr+'>>/XObject<<'+xr+'>>>>');
  var kids=sheets.map(function(q,i){var p=id(),c=id();set(p,'<</Type/Page/Parent '+pgs+' 0 R/MediaBox[0 0 '+r(q.w)+' '+r(q.h)+']/Resources '+res+' 0 R/Contents '+c+' 0 R>>');
    set(c,'',enc(q.a.map(function(a){return 'q '+(Math.round(a[3]*1e5)/1e5)+' 0 0 '+(Math.round(a[3]*1e5)/1e5)+' '+r(a[1])+' '+r(a[2])+' cm 0 0 '+r(PW)+' '+r(PH)+' re W n\n'+a[0].o.join('\n')+'\nQ';}).join('\n')+'\n'+lab[i]));return p+' 0 R';});
  set(pgs,'<</Type/Pages/Count '+kids.length+'/Kids['+kids.join(' ')+']>>');
  set(cat,'<</Type/Catalog/Pages '+pgs+' 0 R/Lang(ja)/ViewerPreferences<</DisplayDocTitle true/PrintScaling/None'+(pa.one?'':'/Duplex/DuplexFlipShortEdge')+(pa.one&&B.rtl?'/Direction/R2L':'')+'>>>>');
  var th='FEFF';for(var i=0;i<s.title.length;i++)th+=hex4(s.title.charCodeAt(i));set(inf,'<</Title<'+th+'>/Producer(KawaiLab)>>');
  return Promise.all(jobs).then(function(){var h=enc('%PDF-1.7\n%\u00e2\u00e3\n');out.push(h);pos=h.length;objs.forEach(function(o){off.push(pos);o.forEach(function(u){out.push(u);pos+=u.length;});});
    out.push(enc('xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+off.map(function(x){return ('000000000'+x).slice(-10)+' 00000 n \n';}).join('')+'trailer\n<</Size '+(objs.length+1)+'/Root '+cat+' 0 R/Info '+inf+' 0 R>>\nstartxref\n'+pos+'\n%%EOF'));
    return new Blob(out,{type:'application/pdf'});});}
function make(s,o){if(!root.DecompressionStream||!root.CompressionStream)return Promise.reject(new Error('このブラウザーは古いため、PDFを作れません。新しいChromeかSafariで開いてください'));
  return loadFonts(o.font||root.SASSHI_FONT).then(function(){var B=new Book(o.e||root.SASSHI_E,s.rtl);(s.scenes?kumiGeki:kumiShien)(B,s);var pa=PAPER[o.paper||'b4'];
    return kaku(B,s,pa).then(function(b){return {blob:b,pages:B.P.length,sheets:pa.one?B.P.length:B.P.length/4,missing:Object.keys(B.missing),B:B};});});}
root.Sasshi={oru:oru,tate:tate,ATAMA:ATAMA,SHIRI:SHIRI,make:make,geki:geki,shien:shien,PAPER:PAPER};
})(typeof window!=='undefined'?window:globalThis);
