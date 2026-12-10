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
// 每顆主星的「說中你」三段：[你心裡其實是這樣想的(2–3句), 別人眼中的你 vs 真正的你(2句), 你常卡住的地方(講到一半就中斷)]
var STAR_HOOK={
'紫微':[
 '你心裡其實很希望，有人真心認同你、尊重你，而不是只看你表面的樣子。你想把事情做到有格局、有擔當，就算沒人看見，你也會默默要求自己。',
 '別人眼中的你，穩重、有氣場，好像什麼都能自己扛。真正的你，其實比外表更在意別人的眼光，也偶爾會覺得，身邊沒有人真正懂你在撐什麼。',
 '明明需要幫忙，卻拉不下臉開口。為什麼你會這樣，關鍵在'],
'天機':[
 '你心裡其實一直在動，一件事還沒發生，你已經想過好幾種可能。你想的不是贏，而是希望事情可以順、可以不用那麼累。',
 '別人眼中的你聰明、反應快，好像什麼都難不倒你。真正的你，心裡常常停不下來，想得多了，反而容易猶豫、睡不好。',
 '想得太周全，反而遲遲下不了決定。那個讓你一直想的原因，要看'],
'太陽':[
 '你心裡其實很想照顧身邊的人，看到誰需要幫忙，就會忍不住伸出手。你希望自己的付出是有意義的，也希望被你照亮的人過得好。',
 '別人眼中的你熱情、大方、很有活力，好像永遠不會累。真正的你，有時候也會覺得累，只是習慣先顧別人，把自己的需要放到後面。',
 '付出了很多，卻不一定被看見。為什麼會這樣，要從'],
'武曲':[
 '你心裡其實很實際，比起漂亮的話，你更相信做到的結果。你希望靠自己站穩，不想欠人情，也不太願意把脆弱給人看。',
 '別人眼中的你乾脆、可靠、說到做到，好像很堅強。真正的你，內心其實比外表柔軟，只是不太習慣把感受說出口。',
 '習慣一個人扛，連親近的人也很難走進來。那個原因，要看'],
'天同':[
 '你心裡其實很珍惜舒服、自在的感覺，希望身邊的人都能好好相處，不要有太多爭執。你不是沒有想法，只是你比較願意用溫和的方式去面對。',
 '別人眼中的你隨和、好相處，好像沒什麼脾氣。真正的你，心裡也有在意的事，只是你不喜歡把不開心攤開來。',
 '太容易為了和氣而委屈自己。為什麼你會這樣，關鍵在'],
'廉貞':[
 '你心裡其實很有自己的原則，認定的事情就會認真做到底。你在意的不只是結果，還有這件事是不是對的、值不值得。',
 '別人眼中的你有個性、有魅力，好像很有主見。真正的你，心裡的起伏比別人看到的多，有些情緒你會自己收起來。',
 '太在意對錯，容易和自己較勁。那個讓你放不下的點，要看'],
'天府':[
 '你心裡其實很重視穩定和安全感，希望生活有依靠、身邊的人有保障。你願意慢慢累積，不喜歡一下子改變太多。',
 '別人眼中的你穩重、可靠，有你在就安心。真正的你，其實也會擔心失去，只是你習慣把擔心收好，先把事情安排好。',
 '太想守住現在的安穩，遇到改變時容易猶豫。為什麼會這樣，要從'],
'太陰':[
 '你心裡其實很細膩，別人的情緒、氣氛的變化，你都感覺得到。你想要的是被溫柔對待，也希望自己能好好照顧在乎的人。',
 '別人眼中的你溫柔、體貼，好像總是很平靜。真正的你，心裡藏著不少沒說出口的感受，常常自己慢慢消化。',
 '把心事放在心裡太久，容易想太多。那個讓你放不下的原因，要看'],
'貪狼':[
 '你心裡其實對很多事情都有興趣，想嘗試、想體驗，也想讓生活多一點色彩。你很會和人互動，但心裡真正想要的，不一定是別人看到的那些。',
 '別人眼中的你多才多藝、人緣好，好像什麼都會。真正的你，有時候也會覺得，好像什麼都想要，卻不知道哪一個才是最重要的。',
 '選擇太多，反而容易分心。為什麼你會這樣，關鍵在'],
'巨門':[
 '你心裡其實很想把事情弄清楚，不喜歡模糊帶過。你會反覆思考、分析，是因為你希望自己相信的是真的。',
 '別人眼中的你口才好、看得很準，好像很有主見。真正的你，心裡其實比外表更敏感，有時也會擔心別人是不是誤會你。',
 '想太多、容易往壞的方向猜。那個原因，要看'],
'天相':[
 '你心裡其實很在意公平，也希望身邊的人都能好好的。你很願意幫忙、協調，常常先想到別人的需要。',
 '別人眼中的你得體、可靠，是很好的幫手和朋友。真正的你，有時也會因為顧慮太多，把自己的想法放在後面。',
 '太在意別人的感受，不容易為自己做決定。為什麼會這樣，要從'],
'天梁':[
 '你心裡其實很想照顧人、保護人，看到身邊的人遇到困難，會忍不住想幫忙。你有自己的原則，也希望做的事是對得起良心的。',
 '別人眼中的你成熟、穩重，是可以依靠的人。真正的你，有時也會覺得累，因為你常常先扛起別人的事。',
 '習慣照顧別人，卻忘了照顧自己。那個讓你一直放不下的原因，要看'],
'七殺':[
 '你心裡其實很想靠自己闖出一條路，不喜歡被安排、被限制。你決定的事就會往前衝，也願意為在乎的人扛起責任。',
 '別人眼中的你果決、有魄力，好像什麼都不怕。真正的你，其實也有柔軟的一面，只是不太願意讓人看到你脆弱的時候。',
 '太習慣一個人往前衝，容易把自己逼得太緊。為什麼你會這樣，關鍵在'],
'破軍':[
 '你心裡其實不想被一成不變的日子困住，遇到不對的狀況，你會想換個方式重新開始。你敢改變，是因為你相信可以更好。',
 '別人眼中的你有行動力、敢衝，好像什麼都不怕改變。真正的你，在改變之前也會掙扎，只是你不喜歡一直停在原地。',
 '改變來得太快，容易讓自己和身邊的人都來不及適應。那個原因，要看']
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
var SVC='../lunyuantang/';
function svcLink(page,label,ev){
  return '<a class="svc-link" href="'+SVC+page+'.html" data-gc="'+ev+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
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
    h1+='<p class="h-lead">一般人看命盤，多半只告訴你「你是什麼樣的人」。我們想換個角度，從你自己的心裡往外看。</p>'+
      '<div class="h-part"><h4>你心裡其實是這樣想的</h4><p class="h-text">'+esc(t[0])+'</p></div>'+
      '<div class="h-part"><h4>別人眼中的你 vs 真正的你</h4><p class="h-text">'+esc(t[1])+'</p></div>'+
      '<div class="h-part"><h4>你常卡住的地方</h4><p class="h-text cut">'+esc(t[2])+'<span class="blur-inline" aria-hidden="true">'+BLUR+'</span></p></div>';
  }else{h1+='<p class="h-text">這一段要看整張盤才說得準。</p>';}
  if(note)h1+='<p class="h-note">'+esc(note)+'</p>';
  h1+=lockedBlock('後面，老師看完整張盤才說得準')+
    '<div class="svc-inline">'+svcLink('mingpan','讓老師幫你看整張盤','ziwei-to-mingpan-personality')+'</div></article>';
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
    lockedBlock('這一年適合做什麼、要留意什麼')+
    '<div class="svc-inline">'+svcLink('liunian','看你 2027 整年怎麼走','ziwei-to-liunian-2027')+'</div></article>';
  out+=h3;
  // 4 被點名
  var jiName=hz.yearly.mutagen[3],jp=jiName?a.star(jiName).palace():null;
  var h4='<article class="hook h4" data-hook="flagged"><div class="hook-top"><span class="hook-badge">被點名</span>'+tag+'</div><h3>你的盤上有一宮，明年被點名了</h3>';
  if(jp){h4+='<p class="h-big">「'+esc(jp.name)+'宮」</p><p class="h-text">（'+esc(guideOf(jp.name))+'）明年需要特別留意。不是要嚇你，是提早知道，就能提早準備。</p>';}
  h4+=lockedBlock('是什麼原因、怎麼提早準備')+
    '<p class="svc-ask">有一件具體的事想問清楚？</p>'+
    '<div class="svc-inline">'+svcLink('bugua','卜卦：針對一件事問清楚','ziwei-to-bugua-flagged')+'</div></article>';
  out+=h4;
  $('r-hooks-list').innerHTML=out;
  return {primary:primary,ming:names,body:bp&&bp.name,flow:fp.name+(fs.length?'/'+fs.join('、'):''),flagged:jp&&jp.name};
}
document.addEventListener('click',function(e){
  var t=e.target;
  while(t&&t!==document){
    if(t.getAttribute&&t.getAttribute('data-gc')){gc(t.getAttribute('data-gc'));return;}
    if(t.getAttribute&&t.getAttribute('data-hook')){gc('ziwei-hook-'+t.getAttribute('data-hook'));return;}
    t=t.parentNode;
  }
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
