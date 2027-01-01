/* 各劇のデータ → 冊子の中身（Sasshi.geki へ渡す形） */
(function(root){
/* 説明からは決まらない場。幕の前で演じる「寄り合い」「役所の出口」は、背景を使わないので絵も無し */
var KIMARI={curry:{'三十一年前':'b5'},oto:{'五場':'b4'},shippo:{'四場':'b6','五場':'b1'},tebukuro:{'三場':'b3'}};
function bgOf(G){return function(s){var hit=(KIMARI[G.id]||{})[s.name]||'';if(hit)return hit;(G.haikei||[]).forEach(function(h){if(hit)return;var t=h[2];if(t.split(/[・と。]/).some(function(x){return x.replace(/^長い版の/,'').replace(/[「」]/g,'').indexOf(s.name)===0;}))hit=h[0];});
  if(!hit)(G.haikei||[]).forEach(function(h){if(!hit&&h[2].indexOf(s.name)>=0)hit=h[0];});return hit;};}
var TITLE={bell:['開演ベルが','鳴らない'],ichiza:['笑わない町と','旅の一座'],curry:['消えた','給食カレー'],mura:['あしたが','来ない村'],robot:['ロボット先生の','卒業式'],mirai:['未来からの','請求書'],bannin:['番人さんが','見てる'],shippo:['しっぽ、','出てるよ'],tebukuro:['手ぶくろの','約束']};
root.SasshiSrc={
 geki:function(G,R,names,ver){return {R:R,title:G.title,titleL:TITLE[G.id]||[G.title],sub:G.sub,about:G.about+(ver==='l'?G.aboutLong:''),names:names||{},bg:bgOf(G),memo:R.N+'人で演じる台本（'+(ver==='l'?'長い版・':'')+(/〜/.test(G.v[ver].time)?'':'約')+G.v[ver].time+'分の見こみ）'};},
 tomori:function(R,names,about){return {R:R,title:'トモリの火が消えた夜',titleL:['トモリの火が','消えた夜'],sub:'わすれても、ともだち',about:about,names:names||{},memo:R.N+'人で演じる台本（約'+(R.narrators?42:40)+'分）',
   bg:function(s){return {'プロローグ':'tm_P','一場':'tm_S1','二場':'tm_S2','三場':'tm_S3','四場':'tm_S4','四場・結末':'tm_K','エピローグ':'tm_E'}[s.name]||'';}};}
};
})(typeof window!=='undefined'?window:globalThis);
