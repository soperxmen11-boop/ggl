(() => {
  const $ = (id) => document.getElementById(id);
  const hide = (id) => $(id).classList.add("hidden");
  const show = (id) => $(id).classList.remove("hidden");
  const pages = ['home','settings','shop','achievements','leaderboard','gameColor','gameMascot'];
  function go(page){ pages.forEach(p=>hide(p)); show(page); }

  // Toasts
  function toast(t){ const x=document.createElement('div'); x.className='toast'; x.textContent=t; document.getElementById('toasts').appendChild(x); setTimeout(()=>x.remove(),2200); }

  // Settings + theme
  const selDuration=$('duration'), selDiff=$('difficulty'), selTheme=$('theme'), selVoice=$('voice'), selDefMascot=$('defMascot');
  const themeBase=(v)=>{ document.body.classList.remove('theme-blue','theme-purple','theme-teal'); document.body.classList.add('theme-'+v); };
  const themeKids=(v)=>{ document.body.classList.remove('kids-candy','kids-rainbow','kids-space'); if(v==='candy')document.body.classList.add('kids-candy'); if(v==='rainbow')document.body.classList.add('kids-rainbow'); if(v==='space')document.body.classList.add('kids-space'); };
  selTheme.value=localStorage.getItem('cm_theme')||selTheme.value; themeBase(selTheme.value); themeKids(selTheme.value);
  selTheme.onchange=e=>{ localStorage.setItem('cm_theme',e.target.value); themeBase(e.target.value); themeKids(e.target.value); play('switch'); };

  selVoice.value=localStorage.getItem('cm_voice')||'en'; selVoice.onchange=e=>localStorage.setItem('cm_voice', e.target.value);
  selDefMascot.value = localStorage.getItem('cm_def_mascot_txt') || '🐇 Bunny';
  selDefMascot.onchange = e=>{ localStorage.setItem('cm_def_mascot_txt', e.target.value); $('mascotTxt').textContent=e.target.value.split(' ')[0]; };

  // Audio minimal
  let musicVol=parseFloat(localStorage.getItem('cm_music')||'0.18');
  let sfxVol=parseFloat(localStorage.getItem('cm_sfx')||'0.5');
  $('volMusic').value=musicVol; $('volSfx').value=sfxVol;
  $('volMusic').oninput=e=>{ musicVol=parseFloat(e.target.value); localStorage.setItem('cm_music', musicVol); for(const k in sfx){ if(k.startsWith('bg')) sfx[k].volume=musicVol; } };
  $('volSfx').oninput=e=>{ sfxVol=parseFloat(e.target.value); localStorage.setItem('cm_sfx', sfxVol); for(const k in sfx){ if(!k.startsWith('bg')) sfx[k].volume=sfxVol; } };
  let muted=false; $('btnMute').onclick=()=>{ muted=!muted; $('btnMute').textContent=muted?'🔇':'🔊'; };
  const sfx={};
  ['bg_menu','bg_game','click','coin','yay','switch','error'].forEach(n=>{ sfx[n]=new Audio('audio/'+n+'.wav'); sfx[n].loop = n==='bg_menu' || n==='bg_game'; sfx[n].volume = n.startsWith('bg')?musicVol:sfxVol; });
  function play(n){ if(muted||!sfx[n]) return; try{ sfx[n].currentTime=0; sfx[n].play(); }catch(_){} }

  // Coins & Shop
  let coins = Number(localStorage.getItem('cm_coins')||0); const coinsEl=$('coins'); coinsEl.textContent=coins;
  function setCoins(v){ coins=v; localStorage.setItem('cm_coins', coins); coinsEl.textContent=coins; }
  const SHOP=[
    {id:'th_rainbow',name:'Rainbow',emoji:'🌈',type:'theme',value:'rainbow',price:20},
    {id:'th_candy',name:'Candy',emoji:'🍭',type:'theme',value:'candy',price:15},
    {id:'th_space',name:'Space',emoji:'🌌',type:'theme',value:'space',price:15},
    {id:'m_cat',name:'Cat',emoji:'🐱',type:'mascot',value:'🐱',price:10},
    {id:'m_dog',name:'Dog',emoji:'🐶',type:'mascot',value:'🐶',price:10},
    {id:'m_panda',name:'Panda',emoji:'🐼',type:'mascot',value:'🐼',price:12},
    {id:'m_owl',name:'Owl',emoji:'🦉',type:'mascot',value:'🦉',price:12},
    {id:'m_peng',name:'Penguin',emoji:'🐧',type:'mascot',value:'🐧',price:12},
    {id:'m_lion',name:'Lion',emoji:'🦁',type:'mascot',value:'🦁',price:14},
    {id:'m_monkey',name:'Monkey',emoji:'🐵',type:'mascot',value:'🐵',price:14}
  ];
  const unlocked=JSON.parse(localStorage.getItem('cm_unlocked')||'{}');
  function renderShop(){
    const g=$('shopGrid'); g.innerHTML='';
    SHOP.forEach(it=>{
      const el=document.createElement('div'); el.className='shop-item'+(unlocked[it.id]?' unlocked':'');
      el.innerHTML=`<div class="emoji">${it.emoji}</div><b>${it.name}</b><div class="price">🪙 ${it.price}</div><button class="btn">${unlocked[it.id]?'Use':'Unlock'}</button>`;
      el.querySelector('button').onclick=()=>{
        if(unlocked[it.id]){
          if(it.type==='theme'){ selTheme.value=it.value; selTheme.dispatchEvent(new Event('change')); toast('Theme set: '+it.name); }
          if(it.type==='mascot'){ localStorage.setItem('cm_def_mascot_txt',it.value+' '+it.name); $('mascotTxt').textContent=it.value; toast('Mascot set: '+it.name); }
        }else{
          if(coins>=it.price){ setCoins(coins-it.price); unlocked[it.id]=true; localStorage.setItem('cm_unlocked', JSON.stringify(unlocked)); renderShop(); toast('Unlocked: '+it.name+' ✅'); play('coin'); }
          else { toast('Not enough coins'); play('error'); }
        }
      };
      g.appendChild(el);
    });
  }
  renderShop();

  // Achievements
  const ACH=[
    {id:'a_first', name:'First Answer', cond: s=>s.total>=1},
    {id:'a_ten', name:'10 Correct', cond: s=>s.correct>=10},
    {id:'a_combo3', name:'3 Streak', cond: s=>s.maxStreak>=3},
    {id:'a_level2', name:'Reach Level 2', cond: s=>s.level>=2}
  ];
  const achState=JSON.parse(localStorage.getItem('cm_ach')||'{}');
  function updateAchievements(stats){
    let newOnes=0;
    ACH.forEach(a=>{
      if(!achState[a.id] && a.cond(stats)){ achState[a.id]=true; newOnes++; toast('Achievement unlocked: '+a.name+' 🎉'); }
    });
    localStorage.setItem('cm_ach', JSON.stringify(achState));
  }
  function renderAch(){
    const ul=$('achList'); ul.innerHTML='';
    ACH.forEach(a=>{ const li=document.createElement('li'); li.textContent=(achState[a.id]?'✅ ':'⬜ ')+a.name; ul.appendChild(li); });
  }
  renderAch();

  // Leaderboard (local)
  function addLB(entry){
    const lb=JSON.parse(localStorage.getItem('cm_lb')||'[]');
    lb.push(entry); lb.sort((a,b)=>b.score-a.score); if(lb.length>10) lb.pop();
    localStorage.setItem('cm_lb', JSON.stringify(lb)); renderLB();
  }
  function renderLB(){
    const lb=JSON.parse(localStorage.getItem('cm_lb')||'[]'); const ol=$('lbList'); ol.innerHTML='';
    lb.forEach(e=>{ const li=document.createElement('li'); li.textContent=`[${e.mode}] Score ${e.score} • Level ${e.level} • ${new Date(e.ts).toLocaleDateString()}`; ol.appendChild(li); });
  }
  renderLB();

  // Navigation buttons
  $('goColor').onclick=()=>start('color');
  $('goMascot').onclick=()=>start('mascot');
  $('goShop').onclick=()=>go('shop');
  $('goSettings').onclick=()=>go('settings');
  $('goLeaderboard').onclick=()=>{ renderLB(); go('leaderboard'); };
  $('goAchievements').onclick=()=>{ renderAch(); go('achievements'); };
  document.querySelectorAll('[data-nav="home"]').forEach(b=>b.onclick=()=>go('home'));

  // Data
  const COLORS=[{en:'Red',hex:'#ef4444'},{en:'Green',hex:'#22c55e'},{en:'Blue',hex:'#3b82f6'},{en:'Yellow',hex:'#facc15'},{en:'Purple',hex:'#8b5cf6'},{en:'Orange',hex:'#f97316'},{en:'Pink',hex:'#fb7185'},{en:'Cyan',hex:'#06b6d4'},{en:'Lime',hex:'#84cc16'},{en:'Teal',hex:'#14b8a6'}];
  const MASCOTS=[{en:'Lion',emoji:'🦁'},{en:'Monkey',emoji:'🐵'},{en:'Cat',emoji:'🐱'},{en:'Dog',emoji:'🐶'},{en:'Panda',emoji:'🐼'},{en:'Owl',emoji:'🦉'},{en:'Penguin',emoji:'🐧'},{en:'Bunny',emoji:'🐇'},{en:'Bear',emoji:'🐻'},{en:'Robot',emoji:'🤖'}];

  // Game core
  let mode='color', baseDuration=60, difficulty='normal', time=0, level=1, score=0, combo=0, streak=0, paused=true, timer=null, pair=null;
  let stats={total:0,correct:0,level:1,maxStreak:0};
  function setHud(){
    if(mode==='color'){ $('level').textContent=level; $('time').textContent=Math.ceil(time); $('score').textContent=score; $('streak').textContent=streak; $('best').textContent=Number(localStorage.getItem('cm_best_en')||0); }
    else { $('levelM').textContent=level; $('timeM').textContent=Math.ceil(time); $('scoreM').textContent=score; $('streakM').textContent=streak; }
  }
  function speak(text){
    const lang = localStorage.getItem('cm_voice') || 'en';
    if(lang==='off') return;
    if('speechSynthesis' in window){
      const u=new SpeechSynthesisUtterance(text); u.lang = (lang==='ar'?'ar-SA':'en-US'); window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
    }
  }
  function nextRound(){
    if(mode==='color'){
      const w=COLORS[Math.floor(Math.random()*COLORS.length)];
      const match = Math.random()<0.55;
      const c = match ? w : COLORS[Math.floor(Math.random()*COLORS.length)];
      pair={word:w,color=c};
      $('promptWord').textContent=w.en.toUpperCase();
      $('colorBox').style.background=c.hex;
      speak(c.en);
    } else {
      const w=MASCOTS[Math.floor(Math.random()*MASCOTS.length)];
      const match = Math.random()<0.55;
      const c = match ? w : MASCOTS[Math.floor(Math.random()*MASCOTS.length)];
      pair={word:w,mascot=c};
      $('promptMascot').textContent=w.en.toUpperCase();
      $('emojiBox').textContent=c.emoji;
    }
  }
  function levelSpeed(){ return 1+(level-1)*({easy:0.03,normal:0.06,hard:0.09}[difficulty]); }
  function tick(){ if(paused) return; time-=levelSpeed(); if(time<0) time=0; setHud(); if(time<=0){ endGame(); } }
  function endGame(){
    paused=true; clearInterval(timer); play('bg_menu');
    const best=Number(localStorage.getItem('cm_best_en')||0); if(score>best) localStorage.setItem('cm_best_en', score);
    addLB({mode,score,level,ts:Date.now()}); updateAchievements(stats); renderAch();
    toast('Time up! Score: '+score); go('home');
  }
  function feedback(el,msg,ok){ el.textContent=msg; el.style.color=ok?'#22c55e':'#ef4444'; el.style.opacity=1; setTimeout(()=>el.style.opacity=0,600); }

  function answer(isMatch){
    if(paused||time<=0) return;
    stats.total++;
    let correct=false;
    if(mode==='color'){ correct = (pair.word.en===pair.color.en); }
    else { correct = (pair.word.emoji===pair.mascot.emoji); }
    if(isMatch===correct){
      stats.correct++; streak++; stats.maxStreak=Math.max(stats.maxStreak, streak);
      score += 1 + Math.floor(streak/3); time += 0.5;
      setCoins(coins+1); play('coin');
      feedback(mode==='color'?$('feedback'):$('feedbackM'),'Correct!',true);
      if(score%10===0){ level++; stats.level=level; }
    } else {
      streak=0; time=Math.max(0,time-1.0);
      feedback(mode==='color'?$('feedback'):$('feedbackM'),'Wrong!',false); play('error');
    }
    setHud(); nextRound();
  }

  // Bind gameplay
  $('btnYes').onclick=()=>answer(true);
  $('btnNo').onclick=()=>answer(false);
  $('btnYesM').onclick=()=>answer(true);
  $('btnNoM').onclick=()=>answer(false);

  $('btnPause').onclick=()=>{ paused=!paused; toast(paused?'Paused':'Resumed'); };
  $('btnRestart').onclick=()=>start('color');
  $('btnPauseM').onclick=()=>{ paused=!paused; toast(paused?'Paused':'Resumed'); };
  $('btnRestartM').onclick=()=>start('mascot');

  // Keyboard
  window.addEventListener('keydown', e=>{ if(e.code==='ArrowRight'||e.code==='Enter'){answer(true)} if(e.code==='ArrowLeft'){answer(false)} });

  // Start game
  function start(which){
    mode=which; baseDuration=parseInt(selDuration.value)||60; difficulty=selDiff.value;
    time=baseDuration; level=1; score=0; streak=0; stats={total:0,correct:0,level:1,maxStreak:0};
    if(which==='color'){ go('gameColor'); }
    else { go('gameMascot'); }
    $('mascotTxt').textContent=(localStorage.getItem('cm_def_mascot_txt')||'🐇 Bunny').split(' ')[0];
    play('bg_game'); paused=false; setHud(); nextRound();
    clearInterval(timer); timer=setInterval(tick, 1000);
  }

  // Initial
  go('home'); play('bg_menu');
})();