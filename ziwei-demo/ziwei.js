(function(){
  /* 排盤設定：以學會系統(app.dreamkinin.com)為準的比對結果。示範設定，待芷緹老師確認。 */
  var CHART_CFG={dayDivide:'forward',yearDivide:'normal',horoscopeDivide:'normal',mutagens:{'庚':['太陽','武曲','天同','天相']}};
  function bodyStar(a){return (/午/.test((a.chineseDate||'').split(' ')[0]||'')&&a.body==='火星')?'鈴星':a.body;}
'use strict';
var BR='子丑寅卯辰巳午未申酉戌亥';
var TIMES=[['0','早子時　00:00–00:59'],['1','丑時　01:00–02:59'],['2','寅時　03:00–04:59'],['3','卯時　05:00–06:59'],['4','辰時　07:00–08:59'],['5','巳時　09:00–10:59'],['6','午時　11:00–12:59'],['7','未時　13:00–14:59'],['8','申時　15:00–16:59'],['9','酉時　17:00–18:59'],['10','戌時　19:00–20:59'],['11','亥時　21:00–22:59'],['12','晚子時　23:00–23:59']];
var LUNAR_MONTHS=['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','十一月','臘月'];
var LUNAR_DAYS=['初一','初二','初三','初四','初五','初六','初七','初八','初九','初十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十','廿一','廿二','廿三','廿四','廿五','廿六','廿七','廿八','廿九','三十'];
// 十二宮白話（通用說法；用詞待老師確認）
var PALACE_GUIDE=[['命宮','你這個人本身'],['兄弟','手足、同輩'],['夫妻','感情、伴侶'],['子女','子女、晚輩緣'],['財帛','賺錢與理財'],['疾厄','身體與健康'],['遷移','外出、外在環境'],['僕役','朋友、部屬'],['官祿','事業、工作'],['田宅','家與不動產'],['福德','心境、享受'],['父母','父母、長輩']];
// 地支 -> 格子位置 [row, col]（1 起算）
var POS={'巳':[1,1],'午':[1,2],'未':[1,3],'申':[1,4],'辰':[2,1],'酉':[2,4],'卯':[3,1],'戌':[3,4],'寅':[4,1],'丑':[4,2],'子':[4,3],'亥':[4,4]};

function $(id){return document.getElementById(id);}
var gcStarted=false;
function gc(name){
  var tries=0;
  (function go(){
    try{
      if(window.goatcounter&&window.goatcounter.count){window.goatcounter.count({path:name,title:name,event:true});}
      else if(tries++<10){setTimeout(go,700);}
    }catch(e){}
  })();
}
function gcStart(){ if(!gcStarted){gcStarted=true;gc('ziwei-start');} }

var fCal=document.getElementsByName('cal');
var fYear=$('f-year'),fMonth=$('f-month'),fDay=$('f-day'),fTime=$('f-time'),fLeap=$('f-leap'),leapWrap=$('leap-wrap'),err=$('form-err');

function opt(v,t){var o=document.createElement('option');o.value=v;o.textContent=t;return o;}
function cal(){return document.querySelector('input[name=cal]:checked').value;}
function buildYear(){
  fYear.innerHTML='';fYear.appendChild(opt('','年'));
  for(var y=2026;y>=1920;y--)fYear.appendChild(opt(y,y+'年'));
}
function buildMonth(){
  var keep=fMonth.value;fMonth.innerHTML='';fMonth.appendChild(opt('','月'));
  for(var m=1;m<=12;m++)fMonth.appendChild(opt(m,cal()==='lunar'?LUNAR_MONTHS[m-1]:m+'月'));
  fMonth.value=keep;
}
function buildDay(){
  var keep=fDay.value,max=30;
  if(cal()==='solar'){
    var y=+fYear.value||2000,m=+fMonth.value||1;max=new Date(y,m,0).getDate();
  }
  fDay.innerHTML='';fDay.appendChild(opt('','日'));
  for(var d=1;d<=max;d++)fDay.appendChild(opt(d,cal()==='lunar'?LUNAR_DAYS[d-1]:d+'日'));
  if(keep&&+keep<=max)fDay.value=keep;
}
function buildTime(){
  fTime.innerHTML='';fTime.appendChild(opt('','請選時辰'));
  TIMES.forEach(function(t){fTime.appendChild(opt(t[0],t[1]));});
  fTime.appendChild(opt('unknown','不確定出生時辰'));
}
function onCalChange(){
  leapWrap.hidden=cal()!=='lunar';
  if(cal()!=='lunar')fLeap.checked=false;
  buildMonth();buildDay();
}
buildYear();buildMonth();buildDay();buildTime();
[].forEach.call(fCal,function(r){r.addEventListener('change',onCalChange);});
fYear.addEventListener('change',buildDay);fMonth.addEventListener('change',buildDay);
['change','focus','click'].forEach(function(ev){$('birth-form').addEventListener(ev,gcStart,{once:true,capture:true});});

$('btn-sample').addEventListener('click',function(){
  gcStart();
  document.querySelector('input[name=cal][value=solar]').checked=true;onCalChange();
  fYear.value='1990';fMonth.value='5';buildDay();fDay.value='20';fTime.value='6';
  document.querySelector('input[name=gender][value=女]').checked=true;
  err.hidden=true;
});

function showErr(t){err.textContent=t;err.hidden=false;err.scrollIntoView({block:'center',behavior:'smooth'});}

$('birth-form').addEventListener('submit',function(e){
  e.preventDefault();err.hidden=true;
  var g=document.querySelector('input[name=gender]:checked');
  if(!fYear.value||!fMonth.value||!fDay.value){return showErr('請把出生的年、月、日選完整。');}
  if(!fTime.value){return showErr('請選出生時辰；不確定的話，選「不確定出生時辰」。');}
  if(!g){return showErr('請選性別（排盤時要用）。');}
  var dateStr=fYear.value+'-'+fMonth.value+'-'+fDay.value;
  var unknown=fTime.value==='unknown';
  var ti=unknown?6:parseInt(fTime.value,10);
  var a;
  try{
    var opt={type:cal(),dateStr:dateStr,timeIndex:ti,gender:g.value,fixLeap:true,language:'zh-TW',config:CHART_CFG};
    if(cal()==='lunar'){opt.isLeapMonth=!!fLeap.checked;}
    a=iztro.astro.withOptions(opt);
  }catch(ex){
    return showErr(cal()==='lunar'?'這個農曆日期不存在（例如那個月沒有三十日，或那年沒有這個閏月），請再確認一下。':'這個日期不存在，請再確認一下。');
  }
  if(!restoring){gc('ziwei-birth-submit');if(unknown)gc('ziwei-time-unknown');}
  writeHash({cal:cal(),y:fYear.value,m:fMonth.value,d:fDay.value,leap:(cal()==='lunar'&&fLeap.checked)?'1':'',h:unknown?'u':fTime.value,g:g.value==='男'?'m':'f'});
  render(a,{unknown:unknown,time:fTime.value,calType:cal(),leap:fLeap.checked});
});

// ===== 網址參數：把這張盤記在網址的 # 後面，重開、收藏、傳給自己都看得到同一張盤 =====
// 對外連結可用 ?y=1990&m=5&d=20&h=6&g=f&cal=solar（頁面一載入會自動改成 # 形式，生日不會被送到任何伺服器）
var restoring=false;
function writeHash(o){
  var q=[];for(var k in o){if(o[k]!=='')q.push(k+'='+encodeURIComponent(o[k]));}
  try{history.replaceState(null,'',location.pathname+'#'+q.join('&'));}catch(e){}
}
function clearHash(){try{history.replaceState(null,'',location.pathname);}catch(e){}}
function readParams(){
  var raw=(location.hash||'').replace(/^#/,'')||(location.search||'').replace(/^\?/,'');
  if(!raw)return null;
  var p={};raw.split('&').forEach(function(kv){var i=kv.indexOf('=');if(i>0){try{p[kv.slice(0,i)]=decodeURIComponent(kv.slice(i+1));}catch(e){}}});
  return p;
}
function restoreFromUrl(){
  var p=readParams();if(!p||!p.y||!p.m||!p.d||p.h===undefined||!p.g)return;
  var calv=p.cal==='lunar'?'lunar':'solar';
  var y=parseInt(p.y,10),m=parseInt(p.m,10),d=parseInt(p.d,10);
  if(!(y>=1920&&y<=2026&&m>=1&&m<=12&&d>=1&&d<=31))return;
  var hv=p.h==='u'||p.h==='unknown'?'unknown':String(parseInt(p.h,10));
  if(hv!=='unknown'&&!(parseInt(hv,10)>=0&&parseInt(hv,10)<=12))return;
  var gv=(p.g==='m'||p.g==='男')?'男':((p.g==='f'||p.g==='女')?'女':'');
  if(!gv)return;
  document.querySelector('input[name=cal][value='+calv+']').checked=true;onCalChange();
  fYear.value=String(y);fMonth.value=String(m);buildDay();fDay.value=String(d);
  fTime.value=hv;
  if(calv==='lunar')fLeap.checked=(p.leap==='1');
  document.querySelector('input[name=gender][value='+gv+']').checked=true;
  restoring=true;
  $('birth-form').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
  restoring=false;
}

$('btn-copylink').addEventListener('click',function(){
  var note=$('copylink-note'),url=location.href;
  function ok(){note.textContent='已複製。這個網址裡有你的生日，只傳給你信任的人；收藏起來，下次打開就看得到這張盤。';}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok,function(){note.textContent=url;});}
  else{note.textContent=url;}
});

// ===== 點宮名，跳出一句該宮白話（佔位；未來科普頁的入口雛形）=====
function palaceSentence(name){return '「'+name+'宮」看的是：'+guideOf(name)+'。';}
var popFor=null;
function closePop(){$('pal-pop').hidden=true;popFor=null;[].forEach.call(document.querySelectorAll('.cell.sel'),function(c){c.classList.remove('sel');});}
function openPop(name,cell){
  if(popFor===name){closePop();return;}
  closePop();popFor=name;cell.classList.add('sel');
  $('pp-name').textContent=name+'宮';
  $('pp-text').textContent=palaceSentence(name);
  $('pp-more-name').textContent=name+'宮';
  $('pal-pop').hidden=false;
}
$('pp-close').addEventListener('click',closePop);
$('chart').addEventListener('click',function(e){
  var t=e.target;while(t&&t!==this){if(t.getAttribute&&t.getAttribute('data-pal')){openPop(t.getAttribute('data-pal'),t.parentNode);return;}t=t.parentNode;}
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closePop();});


// ===== 吊胃口段落（示範文字，待芷緹老師確認；依據公開基本知識，來源見回報）=====
// 每顆主星：[第一句, 第二句, 第三句（講到一半就中斷）]
var STAR_HOOK={
'紫微':['你身上有種不太需要刻意表現的氣場，身邊的人常常不自覺把你當成能拿主意的那個。','你很重視自己的尊嚴，做事講究格局，不喜歡被隨便對待。','不過，你心裡其實最在意的是'],
'天機':['你腦筋動得快，別人還在想的時候，你常常已經先看出好幾種可能。','你觀察力細，對氣氛和別人的情緒都很敏感，所以心裡常常想很多。','只是，你心裡真正放不下的是'],
'太陽':['你熱情大方，看到需要幫忙的人，常常不太計較就伸出手。','你心裡有一份理想，很想把事情做得光明、做得有意義。','但你心裡其實很在意的是'],
'武曲':['你做事乾脆，不愛拖泥帶水，遇到狀況通常先冷靜下來再處理。','你很務實，重視實際的成果，答應的事就會做到。','不過，你很少說出口、卻很在意的是'],
'天同':['你個性溫和，相處起來讓人覺得放鬆，不太愛跟人起衝突。','你很樂天，重視生活的舒服自在，心裡希望事情可以簡單一點。','但你心裡其實偷偷在意的是'],
'廉貞':['你有一股不輕易認輸的韌性，認定的事就會堅持下去。','你做事和感情都很認真，心裡的想法比表面看起來更多。','而你心裡最難放下的是'],
'天府':['你穩重踏實，習慣把事情安排好，讓身邊的人覺得有你在就安心。','你重視安全感，對生活的基礎和資源特別會規劃。','不過，你心裡其實很在意的是'],
'太陰':['你心思細膩，溫柔又內斂，很會照顧別人的感受。','你有浪漫的一面，喜歡安靜、乾淨、有質感的生活。','只是，你很少對人說的心事是'],
'貪狼':['你好奇心旺盛，什麼都想試試看，朋友圈也很容易越來越廣。','你多才多藝，很會跟人互動，想要的東西也不少。','但你心裡其實最想要的是'],
'巨門':['你愛思考，凡事都想問個為什麼，說起話來也很有條理。','你不輕易相信，會先觀察、分析，再決定要不要認同。','而你心裡一直很在意的是'],
'天相':['你正直，有一種想把事情弄公平的使命感，看到不合理的事會想站出來。','你很會協調、輔助別人，也很有品味、懂得享受。','不過，你心裡其實很在意的是'],
'天梁':['你穩重又有原則，常常是朋友遇到事情時第一個想到的人。','你關心身邊的人，對自己也要求自律。','但你心裡其實一直放不下的是'],
'七殺':['你果決有魄力，決定了就往前走，不喜歡依賴別人。','你其實很重感情、講義氣，對在乎的人特別有擔當。','只是，你心裡最不願意讓人看見的是'],
'破軍':['你不太喜歡一成不變，遇到卡住的狀況，會想乾脆換個方式重來。','你敢衝、敢改變，身邊的人常覺得你很有行動力。','而你心裡真正在意的是']
};
var BODY_WHY={'命宮':'','夫妻':'感情與伴侶','財帛':'賺錢與理財','遷移':'外出與外在環境','官祿':'事業與工作','福德':'心境與享受'};
var LINE_URL='https://lin.ee/y6Pv4v8';
function guideOf(name){for(var i=0;i<PALACE_GUIDE.length;i++){if(PALACE_GUIDE[i][0]===name)return PALACE_GUIDE[i][1];}return '';}
function starNames(p){return p.majorStars.map(function(s){return s.name;});}
var BLUR='○○○○○○○○○○○○○○○○';
function lockedBlock(label){
  return '<a class="locked" href="'+LINE_URL+'" target="_blank" rel="noopener"><span class="lock-lines" aria-hidden="true"><i></i><i></i><i class="s"></i></span>'+
    '<span class="lock-msg">🔒 '+label+'</span><span class="btn-hook">找老師看這一段</span></a>';
}
function renderHooks(a){
  var ming=a.palaces.filter(function(p){return p.name==='命宮';})[0];
  var tag='<span class="tag-demo">示範文字，待芷緹老師確認</span>';
  var out='';
  // 1 說中你
  var names=starNames(ming),note='',primary=null;
  if(names.length){primary=names[0];if(names.length>1)note='你的命宮不只一顆主星（'+names.join('、')+'），這裡先用「'+primary+'」說，兩顆星湊在一起的味道，老師會一起看。';}
  else{
    var opp=a.palace('遷移'),on=opp?starNames(opp):[];
    if(on.length){primary=on[0];note='你的命宮沒有主星（空宮），先參考對宮（遷移宮）的「'+primary+'」來說。空宮怎麼看，老師會再補充。';}
    else{note='你的命宮和對宮都沒有主星，要看周圍的星才看得準。';}
  }
  var h1='<article class="hook h1" data-hook="personality"><div class="hook-top"><b class="q">②</b><span class="hook-badge">說中你</span>'+tag+'</div><h3>先看看，有沒有說中你</h3>';
  if(primary&&STAR_HOOK[primary]){
    var t=STAR_HOOK[primary];
    h1+='<p class="h-text">'+esc(t[0])+esc(t[1])+'</p><p class="h-text cut">'+esc(t[2])+'<span class="blur-inline" aria-hidden="true">'+BLUR+'</span></p>';
  }else{h1+='<p class="h-text">這一段要看整張盤才說得準。</p>';}
  if(note)h1+='<p class="h-note">'+esc(note)+'</p>';
  h1+=lockedBlock('後面，老師看完整張盤才說得準')+'</article>';
  out+=h1;
  // 2 身宮
  var bp=a.palaces.filter(function(p){return p.isBodyPalace;})[0];
  var h2='<article class="hook h2" data-hook="body"><div class="hook-top"><span class="hook-badge">後半生</span>'+tag+'</div>';
  if(bp&&bp.name==='命宮'){
    h2+='<h3>你的命身同宮</h3><p class="h-text">你的先天個性和後半生想走的方向，是指向同一邊的，想要的和做的，比較不容易互相拉扯。</p>';
  }else if(bp){
    h2+='<h3>你後半生的重心，會慢慢移到「'+esc(bp.name)+'宮」</h3><p class="h-text">也就是「'+esc(guideOf(bp.name))+'」這一塊，會越來越成為你心力投注的地方。</p>';
  }
  h2+=lockedBlock('為什麼會這樣、會怎麼影響你的選擇')+'</article>';
  out+=h2;
  // 3 2027 流年
  var hz=a.horoscope('2027-6-15'),fp=a.palaces[hz.yearly.index];
  var fs=starNames(fp);
  var h3='<article class="hook h3" data-hook="2027"><div class="hook-top"><span class="hook-badge">明年</span>'+tag+'</div><h3>2027，你的流年走到「'+esc(fp.name)+'宮」</h3>'+
    '<p class="h-text">明年你的注意力，會被帶到「'+esc(guideOf(fp.name))+'」這一塊。'+(fs.length?'那一宮坐著「'+esc(fs.join('、'))+'」。':'')+'</p>'+
    lockedBlock('這一年適合做什麼、要留意什麼')+'</article>';
  out+=h3;
  // 4 被點名
  var jiName=hz.yearly.mutagen[3],jp=jiName?a.star(jiName).palace():null;
  var h4='<article class="hook h4" data-hook="flagged"><div class="hook-top"><span class="hook-badge">被點名</span>'+tag+'</div><h3>你的盤上有一宮，明年被點名了</h3>';
  if(jp){h4+='<p class="h-big">「'+esc(jp.name)+'宮」</p><p class="h-text">（'+esc(guideOf(jp.name))+'）明年需要特別留意。不是要嚇你，是提早知道，就能提早準備。</p>';}
  h4+=lockedBlock('是什麼原因、怎麼提早準備')+'</article>';
  out+=h4;
  $('r-hooks-list').innerHTML=out;
  return {primary:primary,ming:names,body:bp&&bp.name,flow:fp.name+(fs.length?'/'+fs.join('、'):''),flagged:jp&&jp.name};
}
document.addEventListener('click',function(e){
  var t=e.target;while(t&&t!==document){if(t.getAttribute&&t.getAttribute('data-hook')){gc('ziwei-hook-'+t.getAttribute('data-hook'));return;}t=t.parentNode;}
});

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

function render(a,ctx){
  var res=$('screen-result');
  $('screen-form').hidden=true;res.hidden=false;
  $('r-unknown').hidden=!ctx.unknown;
  var show=function(id,on){$(id).hidden=!on;};
  if(ctx.unknown){
    show('r-chart-wrap',false);show('r-palaces',false);show('r-lock',false);show('r-hooks',false);
    $('r-meta').textContent='先看到這裡';
    $('r-title').innerHTML='時辰還不確定，<br>命盤先不排';
    $('r-soul').innerHTML='';$('r-soul').hidden=true;
    $('r-unknown-lunar').textContent='你的農曆生日是：'+a.lunarDate+'（生肖屬'+a.zodiac+'）。';
  }else{
    show('r-chart-wrap',true);show('r-palaces',true);show('r-lock',true);show('r-hooks',true);$('r-soul').hidden=false;
    renderChart(a,ctx);
  }
  window.scrollTo(0,0);
  if(!ctx.unknown)gc('ziwei-chart-view');
}

function renderChart(a,ctx){
  var ming=a.palaces.filter(function(p){return p.name==='命宮';})[0];
  var names=ming.majorStars.map(function(s){return s.name;});
  $('r-meta').textContent=(ctx.calType==='lunar'?'農曆 ':'國曆 ')+(ctx.calType==='lunar'?a.lunarDate:a.solarDate)+'　'+a.time+'　'+(a.gender||'');
  $('r-title').innerHTML=names.length?'你的命宮主星是<br><em>'+esc(names.join('、'))+'</em>':'你的命宮<br><em>沒有主星（空宮）</em>';
  var body='<p style="font-size:15px;color:var(--ink-soft);margin:0">你的命宮落在「'+esc(ming.heavenlyStem+ming.earthlyBranch)+'」宮，五行局是「'+esc(a.fiveElementsClass)+'」。往下看，有幾件事先跟你說。</p>';
  $('r-soul').innerHTML=body;
  window.__hooks=renderHooks(a);

  // 命盤格
  var grid=$('chart');grid.innerHTML='';
  var mineName={};
  a.palaces.forEach(function(p){
    var pos=POS[p.earthlyBranch];
    var c=document.createElement('div');c.className='cell'+(p.name==='命宮'?' ming':'');
    c.style.gridRow=pos[0];c.style.gridColumn=pos[1];
    var stars=p.majorStars.map(function(s){return '<span>'+esc(s.name)+'</span>';}).join('');
    var dec=p.decadal&&p.decadal.range?p.decadal.range[0]+'–'+p.decadal.range[1]:'';
    c.innerHTML='<button type="button" class="pn pn-btn" data-pal="'+esc(p.name)+'" aria-label="'+esc(p.name)+'宮是什麼意思">'+esc(p.name)+'</button><span class="gz">'+esc(p.heavenlyStem+p.earthlyBranch)+'</span>'+
      (p.isBodyPalace?'<span class="badge">身</span>':'')+
      '<div class="stars">'+(stars||'<span class="empty">（無主星）</span>')+'</div>'+
      (dec?'<span class="dec">'+dec+'</span>':'');
    grid.appendChild(c);
  });
  var ce=document.createElement('div');ce.className='center';
  var bodyP=a.palaces.filter(function(p){return p.isBodyPalace;})[0];
  ce.innerHTML='<b>你的命盤</b><span>'+esc(a.chineseDate)+'</span><span>農曆 '+esc(a.lunarDate)+'</span><span>'+esc(a.fiveElementsClass)+'・生肖'+esc(a.zodiac)+'</span><span>命主 '+esc(a.soul)+'・身主 '+esc(bodyStar(a))+'</span><span>身宮在「'+esc(bodyP?bodyP.name:'')+'」</span>';
  grid.appendChild(ce);

  // 設定說明
  var t=ctx.time;var lines=[];
  lines.push('排盤程式：iztro 2.6.5 預設設定。');
  if(t==='12')lines.push('你選了「晚子時」：目前依預設把你的生日當成「隔天」來排。算當天還是隔天，待老師定案。');
  if(t==='0')lines.push('你選了「早子時」：早子時是新的一天的開始，這邊依當天排。');
  if(ctx.calType==='lunar'&&ctx.leap)lines.push('你選了閏月：目前依預設，農曆十五日（含）之前算當月、之後算下個月。實際怎麼算，待老師定案。');
  lines.push('年界用農曆正月初一，沒有處理真太陽時與夏令時間。');
  $('r-settings').innerHTML=lines.map(esc).join('<br>');

  // 十二宮圖解
  var pg=$('palace-guide');pg.innerHTML='';
  PALACE_GUIDE.forEach(function(x){
    var d=document.createElement('div');d.className='pg'+(x[0]==='命宮'?' mine':'');
    d.innerHTML='<b>'+x[0]+'</b>'+x[1];pg.appendChild(d);
  });
}

$('btn-again').addEventListener('click',function(){closePop();clearHash();$('screen-result').hidden=true;$('screen-form').hidden=false;window.scrollTo(0,0);});

$('btn-share').addEventListener('click',function(){
  gc('ziwei-share');
  var url=location.origin+location.pathname;
  var note=$('share-note');
  if(navigator.share){navigator.share({title:'排出你自己的紫微命盤',url:url}).catch(function(){});return;}
  function ok(){note.textContent='已複製網址，貼給朋友就可以了。';}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok,function(){note.textContent=url;});}
  else{note.textContent=url;}
});
restoreFromUrl();
})();
