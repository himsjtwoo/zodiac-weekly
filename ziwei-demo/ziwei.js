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
// 每顆主星的「說中你」三段（都寫完整，不中斷）：[你心裡其實是這樣想的, 別人眼中的你 vs 真正的你, 你最常卡住的地方]
var STAR_HOOK={
'紫微':[
 '你心裡其實很希望自己是被尊重的那一個。你不一定要站在最前面，但你很在意事情有沒有照你認為「對的格局」在走，也希望別人看得出你的用心。你對自己的要求比對別人高，所以就算沒人檢查，你還是會做到像樣才放心。',
 '別人眼中的你穩重、有氣場，講話不用太大聲，大家就會自然看向你，覺得你一定有辦法。可是私底下，你其實很在意別人怎麼看你，一句不經意的評價，你回家可能還會想好幾遍。你也很少跟人說自己累，因為你不太習慣讓人看到你需要被扶一把的樣子。',
 '明明已經撐得很辛苦，卻還是拉不下臉開口求助。你會覺得「我如果說了，是不是就代表我不夠好」，於是同樣的事情一個人扛了又扛。久了，身邊的人只看到你很能幹，卻不知道你其實也在等一句「辛苦了」。'],
'天機':[
 '你心裡其實一直有個轉不停的小腦袋，一件事還沒發生，你已經在腦中預演過好幾種版本。你想的不是要贏過誰，而是希望事情可以順一點、少走一點冤枉路。你很在意自己有沒有看漏什麼，所以寧可多想一步。',
 '別人眼中的你反應快、點子多，好像什麼事到你手上都能想出辦法。可是在沒人看到的時候，你常常躺在床上還在想剛剛那句話是不是說得不好、明天那件事會不會出狀況。你外表看起來輕鬆，腦袋其實很少真的關機。',
 '想得太周全，反而遲遲踏不出第一步。你會一直找更好的方法，等到終於想清楚，機會可能已經過了，又怪自己動作太慢。其實你不是缺少能力，而是缺一個讓你放心「先做再修」的理由。'],
'太陽':[
 '你心裡其實很想把事情做得光明、有意義，也希望身邊的人因為你而過得好一點。看到別人需要幫忙，你通常不太計較就伸手，因為你覺得這樣才對得起自己。你在意的不只是做完，而是這件事有沒有被好好看見、被當一回事。',
 '別人眼中的你熱情、大方、有活力，像是走到哪裡都會帶動氣氛的人。可是你私下其實也會累，只是你習慣先把別人顧好，自己的需要排在最後面。有時候你笑著說「沒關係」，心裡卻在想：為什麼又是我？',
 '付出很多，卻不好意思開口說自己也需要回應。時間一久，你會覺得委屈，又怕說出來變成斤斤計較，只好繼續撐著。你需要學的不是少給，而是讓對的人知道，你的好值得被好好回報。'],
'武曲':[
 '你心裡其實很實際，比起好聽的話，你更相信做到的結果。你想靠自己的能力把生活站穩，不太想欠人情，也不想讓別人替你擔心。對你來說，錢和穩定不是貪心，而是安全感的底線。',
 '別人眼中的你乾脆、可靠，說到做到，看起來很堅強、很少需要人幫。可是你私下有柔軟的一面，只是不太會用言語表達，常常用行動來關心人，對方卻不一定看得懂。你說話很直，有時候明明是好意，聽起來卻像在指正。',
 '什麼都自己扛，連親近的人也不容易走進你的心裡。你會覺得說出口很麻煩，不如自己處理，結果關係裡的距離反而越拉越遠。你不是不需要人，而是不知道怎麼開口讓人靠近。'],
'天同':[
 '你心裡其實很珍惜平靜、舒服的日子，希望身邊的人都能好好相處，不要有太多爭執。你不是沒有想法，只是比較願意用溫和的方式把事情處理掉。你在意的是「大家都還好嗎」，而不是誰贏誰輸。',
 '別人眼中的你好相處、沒脾氣，跟你在一起很放鬆。可是私底下，你心裡也有委屈和不滿，只是你習慣先吞下去，想著算了、不要讓場面難看。有些事你其實記得很清楚，只是從來沒說出口。',
 '太容易為了和氣而委屈自己，遇到該拒絕、該爭取的時候，反而退一步。久了你會發現，很多事情是自己讓出去的，卻又覺得沒有人懂你。你並不是不夠堅強，而是需要允許自己也可以有立場。'],
'廉貞':[
 '你心裡其實有一把很清楚的尺，什麼值得、什麼不值得，你分得很明白。認定的事你會很認真投入，不喜歡半吊子，也不喜歡被敷衍。你在意的不只是結果，還有「這件事做得對不對、有沒有被好好對待」。',
 '別人眼中的你有個性、有魅力，講話有自己的想法，不太容易被牽著走。可是私底下，你的情緒起伏比別人看到的大，有些話你放在心裡翻來覆去，卻不一定會說。你對人很真，所以被辜負的時候，也特別難放下。',
 '對自己、對別人的標準都很高，一旦覺得不對勁，就容易鑽進牛角尖。你會反覆回想那件事，想要一個說得通的答案，卻因此消耗了很多力氣。你需要的不一定是答案，而是允許自己先放過那一刻。'],
'天府':[
 '你心裡其實很重視穩定和安全感，希望生活有依靠，身邊的人也有保障。你願意一步一步慢慢累積，不喜歡一下子冒太大的險。你在意的是「這件事做下去，最後我和我在乎的人會不會過得安穩」。',
 '別人眼中的你穩重、可靠，有你在場，大家會覺得比較安心。可是私底下，你其實也會擔心資源不夠、擔心哪天失去現在擁有的，只是你把這些擔心收得很好，不輕易讓人看到。你對朋友很大方，卻很少讓自己真正放鬆享受。',
 '太想守住現在的安穩，遇到需要改變的時候就特別猶豫。你會說「再觀察看看」，結果觀察很久，機會就從旁邊過去了。你不是怕辛苦，而是怕一旦動了，原本好好的東西會出問題。'],
'太陰':[
 '你心裡其實很細膩，別人的情緒和氣氛的變化，你都感覺得到。你想要的是被溫柔對待，也希望自己能把在乎的人照顧好。你喜歡安靜、乾淨、有質感的生活，那會讓你有安全感。',
 '別人眼中的你溫柔、體貼、很好說話，看起來總是很平靜。可是私底下，你心裡藏著不少沒說出口的感受，常常自己一個人慢慢消化。有些話你在心裡排練了很多次，最後還是選擇不說。',
 '把心事放在心裡太久，越想越多，最後連自己都分不清楚是別人的問題，還是自己太敏感。你怕麻煩別人，所以寧可忍著，直到情緒累積到自己也承受不了。其實你需要的，是一個可以安心說出口的對象。'],
'貪狼':[
 '你心裡其實對很多事情都有興趣，想嘗試、想體驗，也想讓生活多一點色彩。你很會和人互動，但心裡真正想要的，往往不是別人看到的那一個，而是一種「活著很有感覺」的狀態。你不喜歡被框住，也不喜歡日子一成不變。',
 '別人眼中的你多才多藝、人緣好，到哪裡都能跟人聊起來。可是安靜下來的時候，你有時會覺得，好像什麼都想要，卻不太確定哪一個才是自己最想留下來的。熱鬧之後那種空空的感覺，你應該不陌生。',
 '選項太多，反而什麼都淺嘗，難以深入。你容易被新的事物吸引，等到需要長期堅持的時候，興趣已經轉到別的地方去了。你需要的不是壓抑好奇心，而是找出哪一個值得你留下來。'],
'巨門':[
 '你心裡其實很想把事情弄清楚，不喜歡模糊帶過，也不容易全盤相信。你反覆思考、追問，是因為你希望自己相信的是真的，不想被騙，也不想糊里糊塗。你對自己在意的人，其實比表面看起來更認真。',
 '別人眼中的你口才好、觀察力強，講話有條理，有時候會被覺得比較直、比較有稜角。可是私底下，你很在意別人是不是誤會了你，講錯一句話可能會回想很久。你的內心，比外表敏感很多。',
 '想太多、容易往壞的方向猜。一個眼神、一句話，你的腦中就會演出一整齣劇情，然後讓自己不舒服。其實很多時候，只要直接問一句，答案就沒有你想的那麼糟。'],
'天相':[
 '你心裡其實很在意公平，也希望身邊的人都能好好的。你很願意幫忙、協調，常常先想到別人的需要，也希望自己做的事是得體、不讓人為難的。你重視「做人做事要有分寸」。',
 '別人眼中的你得體、可靠，是很好的幫手和朋友，團體裡有你，氣氛會順很多。可是私底下，你也會因為顧慮太多，把自己的想法放在最後，回家才發現其實有話沒說。你很會照顧場面，卻不一定照顧到自己。',
 '太在意別人的感受，所以輪到自己做決定的時候特別猶豫。你會一直想「這樣會不會讓誰不開心」，結果拖到最後，被別人的選擇推著走。你需要的是練習，把自己也算進「大家」裡面。'],
'天梁':[
 '你心裡其實很想照顧人、保護人，看到身邊的人遇到困難，就忍不住想幫一把。你有自己的原則，也希望做的事情對得起良心。你在意的是「這樣做對不對」，不只是「這樣做划不划算」。',
 '別人眼中的你成熟、穩重，像是可以依靠的長輩型朋友，有事大家都會想到你。可是私底下，你其實也會累，也會想要有人來照顧你，只是你很少說。你說的「沒事」，常常只是不想讓別人擔心。',
 '習慣照顧別人，卻忘了照顧自己。別人的事你一件一件接，自己的需要永遠排在後面，直到身體或心情先喊停。你需要學會的，是讓別人也有機會照顧你一次。'],
'七殺':[
 '你心裡其實很想靠自己闖出一條路，不喜歡被安排、被限制，也不喜歡依賴別人。你決定的事就會往前衝，對在乎的人，更願意扛起責任。你在意的是「我有沒有掌握自己的人生」。',
 '別人眼中的你果決、有魄力，好像什麼都不怕，講話乾脆，做事俐落。可是私底下，你有柔軟的一面，只是不太願意讓人看到你脆弱、猶豫的時候。你常用一句「我可以」，擋住真正的疲憊。',
 '太習慣一個人往前衝，把自己逼得很緊，也不太讓別人幫忙。久了，身邊的人覺得你很難靠近，你自己也覺得孤單。其實你不是不需要夥伴，而是還沒讓對的人跟上來。'],
'破軍':[
 '你心裡其實不想被一成不變的日子困住，遇到不對勁的狀況，你會想換個方式重新開始。你敢改變，是因為你相信事情可以更好，而不是只能忍耐。你在意的是「這樣下去，我真的想要嗎」。',
 '別人眼中的你有行動力、敢衝，好像很不怕改變，也不怕從頭來過。可是在改變之前，你其實也會掙扎、會睡不著，只是你不喜歡一直停在原地，所以最後還是選擇往前。你看起來很瀟灑，內心其實付出了很多。',
 '改變來得太快、太多，來不及讓自己和身邊的人適應。你會在興頭上做決定，過一陣子才發現有些東西其實可以保留。你需要的是在破舊之前，先想清楚哪些要留下來。']
};
// 身宮（後半生重心）：依身宮落在哪一宮。[標題, 說明]
var BODY_TEXT={
'命宮':['你的命身同宮','你的先天個性和後半生想走的方向，是指向同一邊的。你很清楚自己是什麼樣的人，比較少出現「想要的和做的互相拉扯」的狀況。越往後走，你會越回到「做自己」這件事上，別人的意見也會越來越不容易動搖你。'],
'夫妻':['你後半生的重心，會慢慢移到「夫妻宮」','也就是感情與伴侶這一塊。越成熟，你越會發現身邊那個人懂不懂你、能不能同行，對你的安定感影響特別大。這一宮的功課，往往是學會用更坦率的方式經營關係，而不是只靠默契。'],
'財帛':['你後半生的重心，會慢慢移到「財帛宮」','也就是賺錢與理財這一塊。你會越來越在意資源怎麼累積、錢要花在哪裡才安心。這一宮的功課，常常是把「安全感」和「想要的生活」找到平衡。'],
'遷移':['你後半生的重心，會慢慢移到「遷移宮」','也就是外出與外在環境這一塊。你的機會、人脈和被看見的方式，會越來越多來自「走出去」，而不是待在原地。這一宮的功課，是在變動的環境裡找到自己的位置。'],
'官祿':['你後半生的重心，會慢慢移到「官祿宮」','也就是事業與工作這一塊。你會越來越想在專業上做出屬於自己的成績，工作帶給你的成就感，也會成為自信的重要來源。這一宮的功課，是找到真正值得投入的方向。'],
'福德':['你後半生的重心，會慢慢移到「福德宮」','也就是心境與享受這一塊。你會越來越在意自己過得開不開心、心裡是否自在，比外在的成績更重視內在的感受。這一宮的功課，是學會好好安頓自己的心。']
};
// 2027 流年落在哪一宮（2–3 句白話）
var FLOW_TEXT={
'命宮':'明年你會比較常回頭問自己：我到底想成為什麼樣的人？關於自己的決定，像形象、方向、要不要換一種活法，容易被推到眼前。這一年很適合重新認識自己。',
'兄弟':'明年手足、同輩和合作夥伴，會比平常更常出現在你的生活裡。有些關係會更靠近，也有些相處上的距離感需要重新拿捏。',
'夫妻':'明年感情、伴侶與重要的一對一關係，會成為你的重心。單身的人比較容易重新思考自己想要什麼樣的對象，有伴的人則會面對關係怎麼往下走。',
'子女':'明年晚輩、子女，還有你投入心力在做的事情，會占掉你不少注意力。你會更在意自己「帶出去的東西」有沒有成果，也容易重新安排想花心思照顧的對象。',
'財帛':'明年賺錢與理財的方式，會被推著重新檢視。收入怎麼來、錢花在哪裡，你會比以前更有感覺，也比較容易冒出想調整的念頭。',
'疾厄':'明年身體狀況與生活作息，會提醒你多留意。這一宮也看壓力累積的方式，所以不只是身體，心情的負荷也值得注意，適合早一點把節奏調整好。',
'遷移':'明年外出與環境的變動會比較多，可能是出遠門、換環境，或是外在的人際與機會在動。你在外面的表現、被看見的方式，也是這一年的重點。',
'僕役':'明年朋友、人脈、同事與客戶的關係，會明顯變得熱鬧。哪些人值得留下來、哪些關係需要重新拿捏距離，會成為你要學的事。',
'官祿':'明年事業與工作會是你最有感的一塊。工作的方向、角色、要不要轉換跑道，都有機會被推到眼前，讓你重新想清楚自己要往哪走。',
'田宅':'明年家、住處和家人相處會被拉到前面。可能是搬家、整理空間，或是和家人重新討論一些事，需要你花心力把「安身的地方」顧好。',
'福德':'明年你的心境和精神狀態會特別有感。你會更在意「我過得開不開心」，這是重新安排休息與享受、安頓內心的好時機。',
'父母':'明年和長輩、上司，還有文件、合約、學習相關的事會比較多。你可能會有更多與長輩互動的機會，也可能有進修、證照或文書上的事浮上來。'
};
// 明年被點名的那一宮（2 句白話，不恐嚇）
var FLAG_TEXT={
'命宮':'明年你和自己的相處容易出現拉扯：一邊想改變，一邊又怕失去熟悉的樣子。這是自我認同的功課浮上檯面，不是你哪裡不好。',
'兄弟':'和手足、同輩或合作夥伴之間，明年容易有「到底誰多做一點」的拉扯。把期待講清楚，會比默默忍耐有用。',
'夫妻':'感情與伴侶關係裡，明年容易浮現沒有說開的在意。有伴的人會碰到相處模式需要調整，單身的人則會對「想要什麼」更猶豫。',
'子女':'晚輩、子女或你投入心力的事情，明年容易讓你多操心。你會在「放手」和「多管一點」之間來回拿捏。',
'財帛':'錢的進出明年容易讓你有壓力，想賺得更多，又想守住現有的。這一年適合把收支和計畫看得更清楚。',
'疾厄':'身體和作息明年需要多一點體貼，壓力也容易藏在身體裡。把休息排進行程，比硬撐有用。',
'遷移':'外出、環境變動或在外面的人際，明年容易有不確定感。出門在外多留一點彈性，會讓你比較安心。',
'僕役':'朋友與人際圈明年容易出現「該不該靠近」的拉扯。重新看看誰真正在支持你，是這一年的功課。',
'官祿':'工作與事業明年容易有壓力和轉折的念頭：想做更多，又覺得被卡住。這是在提醒你重新想清楚方向。',
'田宅':'家裡、居住環境或家人相處，明年容易有需要處理的事。先把空間與安全感顧好，心裡會穩很多。',
'福德':'心境和精神狀態明年容易有起伏，腦袋也比較停不下來。留一點時間給真正能讓你放鬆的事，是這一年的重點。',
'父母':'和長輩、上司，或文件與學習相關的事，明年容易有壓力。把規則和期待問清楚，比自己猜要好得多。'
};
var BODY_WHY={'命宮':'','夫妻':'感情與伴侶','財帛':'賺錢與理財','遷移':'外出與外在環境','官祿':'事業與工作','福德':'心境與享受'};
var LINE_URL='https://lin.ee/y6Pv4v8';
function guideOf(name){for(var i=0;i<PALACE_GUIDE.length;i++){if(PALACE_GUIDE[i][0]===name)return PALACE_GUIDE[i][1];}return '';}
function starNames(p){return p.majorStars.map(function(s){return s.name;});}
var BLUR='○○○○○○○○○○○○○○○○';
function lockedBlock(label){
  return '<div class="locked"><span class="lock-lines" aria-hidden="true"><i></i><i></i><i class="s"></i></span>'+
    '<span class="lock-msg">🔒 '+label+'</span>';
}
function lineBtn(label,ev){
  return '<a class="btn-hook" href="'+LINE_URL+'" target="_blank" rel="noopener" data-gc="'+ev+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
}
var SVC='../lunyuantang/';
function svcLink(page,label,ev){
  return '<a class="btn-hook" href="'+SVC+page+'.html" data-gc="'+ev+'">'+esc(label)+' <span aria-hidden="true">→</span></a>';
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
      '<div class="h-part"><h4>你最常卡住的地方</h4><p class="h-text">'+esc(t[2])+'</p></div>';
  }else{h1+='<p class="h-text">這一段要看整張盤才說得準。</p>';}
  if(note)h1+='<p class="h-note">'+esc(note)+'</p>';
  h1+=lockedBlock('上面只是從你的命宮主星看到的底色。真正決定你「為什麼會反覆遇到這個卡點、哪一年會開始轉開」的，還要看你盤上的三方四正、四化跟大限怎麼連動。')+svcLink('mingpan','讓老師幫你看整張盤','ziwei-to-mingpan-personality')+'</div></article>';
  out+=h1;
  // 2 身宮
  var bp=a.palaces.filter(function(p){return p.isBodyPalace;})[0];
  var h2='<article class="hook h2" data-hook="body"><div class="hook-top"><span class="hook-badge">後半生</span>'+tag+'</div>';
  if(bp){
    var bt=BODY_TEXT[bp.name];
    if(bt){h2+='<h3>'+esc(bt[0])+'</h3><p class="h-text">'+esc(bt[1])+'</p>';}
    else{h2+='<h3>你後半生的重心，會慢慢移到「'+esc(bp.name)+'宮」</h3><p class="h-text">也就是「'+esc(guideOf(bp.name))+'」這一塊，會越來越成為你心力投注的地方。</p>';}
  }
  h2+=lockedBlock('為什麼你的重心會往這裡走、它會怎麼影響你接下來的選擇，要連同你的大限一起看才準。')+lineBtn('找老師聊聊你的命盤','ziwei-hook-body')+'</div></article>';
  out+=h2;
  // 3 2027 流年
  var hz=a.horoscope('2027-6-15'),fp=a.palaces[hz.yearly.index];
  var fs=starNames(fp);
  var h3='<article class="hook h3" data-hook="2027"><div class="hook-top"><span class="hook-badge">明年</span>'+tag+'</div><h3>2027，你的流年走到「'+esc(fp.name)+'宮」</h3>'+
    '<p class="h-text">'+esc(FLOW_TEXT[fp.name]||('明年你的注意力，會被帶到「'+guideOf(fp.name)+'」這一塊。'))+(fs.length?esc('那一宮坐著「'+fs.join('、')+'」。'):'')+'</p>'+
    lockedBlock('這一年哪幾個月適合推進、哪幾個月要放慢，要看流年和你的四化怎麼疊在一起。')+svcLink('liunian','看你 2027 整年運勢走向','ziwei-to-liunian-2027')+'</div></article>';
  out+=h3;
  // 4 被點名
  var jiName=hz.yearly.mutagen[3],jp=jiName?a.star(jiName).palace():null;
  var h4='<article class="hook h4" data-hook="flagged"><div class="hook-top"><span class="hook-badge">被點名</span>'+tag+'</div><h3>你的盤上有一宮，明年被點名了</h3>';
  if(jp){h4+='<p class="h-big">「'+esc(jp.name)+'宮」</p><p class="h-text">'+esc(FLAG_TEXT[jp.name]||'明年這一宮的課題會浮上檯面。')+'不是要嚇你，是提早知道，就能提早準備。</p>';}
  h4+=lockedBlock('這個拉扯是從哪裡來、要怎麼化解，要看這一宮和你整張盤怎麼連動。')+svcLink('mingpan','讓老師從整張盤幫你看解法','ziwei-to-mingpan-flagged')+'</div></article>';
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
