(function(){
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
    if(cal()==='solar'){a=iztro.astro.bySolar(dateStr,ti,g.value,true,'zh-TW');}
    else{a=iztro.astro.byLunar(dateStr,ti,g.value,fLeap.checked,true,'zh-TW');}
  }catch(ex){
    return showErr(cal()==='lunar'?'這個農曆日期不存在（例如那個月沒有三十日，或那年沒有這個閏月），請再確認一下。':'這個日期不存在，請再確認一下。');
  }
  gc('ziwei-birth-submit');
  if(unknown)gc('ziwei-time-unknown');
  render(a,{unknown:unknown,time:fTime.value,calType:cal(),leap:fLeap.checked});
});

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

function render(a,ctx){
  var res=$('screen-result');
  $('screen-form').hidden=true;res.hidden=false;
  $('r-unknown').hidden=!ctx.unknown;
  var show=function(id,on){$(id).hidden=!on;};
  if(ctx.unknown){
    show('r-chart-wrap',false);show('r-palaces',false);show('r-lock',false);
    $('r-meta').textContent='先看到這裡';
    $('r-title').innerHTML='時辰還不確定，<br>命盤先不排';
    $('r-soul').innerHTML='';$('r-soul').hidden=true;
    $('r-unknown-lunar').textContent='你的農曆生日是：'+a.lunarDate+'（生肖屬'+a.zodiac+'）。';
  }else{
    show('r-chart-wrap',true);show('r-palaces',true);show('r-lock',true);$('r-soul').hidden=false;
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
  var body='';
  body+='<div class="qrow"><b class="q">②</b>十四主星命宮簡述<span class="tag-demo">示範文字，待芷緹老師確認</span></div>';
  if(names.length){
    names.forEach(function(n){body+='<p class="star-line"><b>'+esc(n)+'</b>：（這裡放芷緹老師寫的 2–3 句白話，說明這顆星在命宮代表什麼。目前只是排版示範，不是定案內容。）</p>';});
  }else{
    body+='<p class="star-line">命宮沒有主星時，要怎麼跟客人說明、有沒有要看對宮，由芷緹老師決定。（排版示範）</p>';
  }
  body+='<p style="font-size:14px;color:var(--ink-soft);margin:6px 0 0">你的命宮落在「'+esc(ming.heavenlyStem+ming.earthlyBranch)+'」宮。五行局：'+esc(a.fiveElementsClass)+'。</p>';
  $('r-soul').innerHTML=body;

  // 命盤格
  var grid=$('chart');grid.innerHTML='';
  var mineName={};
  a.palaces.forEach(function(p){
    var pos=POS[p.earthlyBranch];
    var c=document.createElement('div');c.className='cell'+(p.name==='命宮'?' ming':'');
    c.style.gridRow=pos[0];c.style.gridColumn=pos[1];
    var stars=p.majorStars.map(function(s){return '<span>'+esc(s.name)+'</span>';}).join('');
    var dec=p.decadal&&p.decadal.range?p.decadal.range[0]+'–'+p.decadal.range[1]:'';
    c.innerHTML='<span class="pn">'+esc(p.name)+'</span><span class="gz">'+esc(p.heavenlyStem+p.earthlyBranch)+'</span>'+
      (p.isBodyPalace?'<span class="badge">身</span>':'')+
      '<div class="stars">'+(stars||'<span class="empty">（無主星）</span>')+'</div>'+
      (dec?'<span class="dec">'+dec+'</span>':'');
    grid.appendChild(c);
  });
  var ce=document.createElement('div');ce.className='center';
  var bodyP=a.palaces.filter(function(p){return p.isBodyPalace;})[0];
  ce.innerHTML='<b>你的命盤</b><span>'+esc(a.chineseDate)+'</span><span>農曆 '+esc(a.lunarDate)+'</span><span>'+esc(a.fiveElementsClass)+'・生肖'+esc(a.zodiac)+'</span><span>命主 '+esc(a.soul)+'・身主 '+esc(a.body)+'</span><span>身宮在「'+esc(bodyP?bodyP.name:'')+'」</span>';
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

$('btn-again').addEventListener('click',function(){$('screen-result').hidden=true;$('screen-form').hidden=false;window.scrollTo(0,0);});

$('btn-share').addEventListener('click',function(){
  gc('ziwei-share');
  var url=location.origin+location.pathname;
  var note=$('share-note');
  if(navigator.share){navigator.share({title:'排出你自己的紫微命盤',url:url}).catch(function(){});return;}
  function ok(){note.textContent='已複製網址，貼給朋友就可以了。';}
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(url).then(ok,function(){note.textContent=url;});}
  else{note.textContent=url;}
});
})();
