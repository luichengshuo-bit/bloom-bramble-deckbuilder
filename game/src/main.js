(function(){
const ALL_CARDS={
  root:{id:'root',name:'Root',cost:1,type:'attack',text:'Deal 8 dmg. Plant seed in plot.'},
  loam:{id:'loam',name:'Loam',cost:1,type:'skill',text:'Gain 8 Block. Plant seed in plot.'},
  seedling:{id:'seedling',name:'Seedling',cost:0,type:'skill',text:'Grow all plots by 1 stage.'},
  water:{id:'water',name:'Water',cost:1,type:'skill',text:'Grow a plot by 1 stage. Draw 1 card.'},
  sun:{id:'sun',name:'Sun',cost:1,type:'skill',text:'Gain 1 Energy. Draw 1 card.'},
  fertilize:{id:'fertilize',name:'Fertilize',cost:1,type:'skill',text:'Grow a plot to Bloom instantly.'},
  harvest:{id:'harvest',name:'Harvest',cost:0,type:'skill',text:'Clear a Bloom plot for bonus effect.'},
  prune:{id:'prune',name:'Prune',cost:1,type:'attack',text:'Deal 12 dmg. Clear a paved plot.'},
  bramble_card:{id:'bramble_card',name:'Bramble',cost:1,type:'attack',text:'Deal 4 dmg. Plant Bramble.'},
  shroom_card:{id:'shroom_card',name:'Shroom',cost:1,type:'skill',text:'Plant Shroom (Poison enemies on bloom).'},
  pumpkin_card:{id:'pumpkin_card',name:'Pumpkin',cost:2,type:'skill',text:'Plant Pumpkin (Heal HP on bloom).'},
  sunflower_card:{id:'sunflower_card',name:'Sunflower',cost:1,type:'skill',text:'Plant Sunflower (Gain Energy on bloom).'},
  heavy_vine:{id:'heavy_vine',name:'Heavy Vine',cost:2,type:'attack',text:'Deal 20 dmg. Apply 2 Weak.'},
  bark_skin:{id:'bark_skin',name:'Bark Skin',cost:2,type:'skill',text:'Gain 12 Block.'},
  compost:{id:'compost',name:'Compost',cost:0,type:'skill',text:'Discard a card. Draw 2.'},
  pollen:{id:'pollen',name:'Pollen',cost:1,type:'skill',text:'Apply 2 Vulnerable to all enemies.'},
  root_spike:{id:'root_spike',name:'Root Spike',cost:1,type:'attack',text:'Deal 12 dmg + 2 per plot stage.'},
  green_house:{id:'green_house',name:'Greenhouse',cost:3,type:'skill',text:'Grow all plots twice. Draw 3.'}
};

const RELIC_NAMES={
  copper_trowel:'Copper Trowel',
  dew_drop:'Morning Dew',
  fertile_soil:'Rich Compost',
  sun_stone:'Sun Stone',
  brier_shield:'Brier Gauntlet',
  acorn_charm:'Golden Acorn'
};

let state={
  screen:'map',
  hp:70,maxHp:70,gold:99,energy:3,maxEnergy:3,block:0,
  deck:[],hand:[],discard:[],
  relics:['copper_trowel','dew_drop'],
  map:[],floor:0,currentNode:null,
  plots:[{stage:-1,card:null},{stage:-1,card:null},{stage:-1,card:null}],
  enemies:[],
  rewardType:null,rewardData:null,
  log:'Welcome to Bloom & Bramble. Choose your first node.'
};

function starterDeck(){
  return ['root','root','loam','loam','water','sun','bramble_card','sunflower_card','seedling','prune'];
}

function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function log(msg){ state.log=msg; render(); }

window.startRun=function(){
  state.hp=70; state.maxHp=70; state.gold=99; state.relics=['copper_trowel','dew_drop'];
  state.deck=starterDeck(); state.floor=0; state.currentNode=null;
  generateMap();
  state.screen='map';
  log('New run started. Select a floor 1 node.');
};

function generateMap(){
  state.map=[];
  const types=['Battle','Elite','Shop','Rest','Event'];
  for(let f=0;f<8;f++){
    const nodes=[];
    let count=f===0||f===7?1:3;
    for(let i=0;i<count;i++){
      let type='Battle';
      if(f===7) type='Boss';
      else if(f===6) type='Rest';
      else if(i===0 && f>0) type=types[Math.floor(Math.random()*types.length)];
      nodes.push({id:f*3+i,floor:f,type:type,visited:false,current:false,reachable:(f===0),next:[],icon:getNodeIcon(type)});
    }
    state.map.push(nodes);
  }
  for(let f=0;f<7;f++){
    for(let n of state.map[f]){
      for(let nn of state.map[f+1]){
        n.next.push(nn.id);
      }
    }
  }
}

function getNodeIcon(t){
  if(t==='Battle')return '⚔️';
  if(t==='Elite')return '👹';
  if(t==='Shop')return '💰';
  if(t==='Rest')return '🔥';
  if(t==='Event')return '❓';
  return '👑';
}

window.enterNode=function(id){
  let target=null;
  for(let floor of state.map){
    for(let n of floor){
      if(n.id===id) target=n;
    }
  }
  if(!target || !target.reachable) return;
  state.floor=target.floor+1;
  
  for(let floor of state.map){
    for(let n of floor){
      n.reachable=false;
      n.current=false;
    }
  }
  
  target.visited=true;
  target.current=true;
  state.currentNode=target.id;
  
  for(let nextId of target.next){
    for(let f2 of state.map){
      for(let n2 of f2){
        if(n2.id===nextId) n2.reachable=true;
      }
    }
  }
  
  if(target.type==='Battle'||target.type==='Elite'||target.type==='Boss'){
    startCombat(target.type==='Elite', target.type==='Boss');
  } else if(target.type==='Shop'){
    state.screen='shop';
    state.rewardData={cards:['pumpkin_card','shroom_card','heavy_vine'],relic:'fertile_soil'};
  } else if(target.type==='Rest'){
    state.screen='rest';
  } else {
    state.screen='event';
  }
  render();
};

window.startCombat=function(isElite,isBoss){
  state.screen='combat';
  state.energy=state.maxEnergy;
  state.block=0;
  state.hand=[];
  state.discard=[];
  state.deck=shuffle([...state.deck]);
  state.plots=[{stage:-1,card:null},{stage:-1,card:null},{stage:-1,card:null}];
  
  if(isBoss){
    state.enemies=[{name:'The Paving King',symbol:'👑',hp:120,maxHp:120,block:0,intentIdx:0,intents:[{type:'atk',val:12,text:'Attack 12 + Pave'}],poison:0,vuln:0,weak:0}];
  } else if(isElite){
    state.enemies=[{name:'Bramble Beast',symbol:'🐗',hp:55,maxHp:55,block:0,intentIdx:0,intents:[{type:'atk',val:10,text:'Attack 10'}],poison:0,vuln:0,weak:0}];
  } else {
    state.enemies=[
      {name:'Thorny Vine',symbol:'🌿',hp:24,maxHp:24,block:0,intentIdx:0,intents:[{type:'atk',val:6,text:'Attack 6'}],poison:0,vuln:0,weak:0},
      {name:'Weedling',symbol:'🌱',hp:16,maxHp:16,block:0,intentIdx:0,intents:[{type:'atk',val:4,text:'Attack 4 / Weak'}],poison:0,vuln:0,weak:0}
    ];
  }
  drawCards(5);
};

window.drawCards=function(n){
  for(let i=0;i<n;i++){
    if(state.deck.length===0){
      state.deck=shuffle([...state.discard]);
      state.discard=[];
    }
    if(state.deck.length>0){
      state.hand.push(state.deck.pop());
    }
  }
};

window.playCard=function(idx){
  if(idx<0||idx>=state.hand.length)return;
  const cardId=state.hand[idx];
  const card=ALL_CARDS[cardId];
  if(!card||state.energy<card.cost){ log('Not enough energy!'); return; }
  state.energy-=card.cost;
  state.hand.splice(idx,1);
  state.discard.push(cardId);
  
  if(cardId==='root'){ dealDmgAll(8); plantPlot(cardId); }
  else if(cardId==='loam'){ state.block+=8; plantPlot(cardId); }
  else if(cardId==='seedling'){ growPlots(); }
  else if(cardId==='water'){ growPlots(); drawCards(1); }
  else if(cardId==='sun'){ state.energy+=1; drawCards(1); }
  else if(cardId==='fertilize'){ bloomFirstPlot(); }
  else if(cardId==='harvest'){ clearFirstBloomPlot(); }
  else if(cardId==='prune'){ dealDmgAll(12); clearPavedPlot(); }
  else if(cardId==='bramble_card'){ dealDmgAll(4); plantPlot('bramble_card'); }
  else if(cardId==='shroom_card'){ plantPlot('shroom_card'); }
  else if(cardId==='pumpkin_card'){ plantPlot('pumpkin_card'); }
  else if(cardId==='sunflower_card'){ plantPlot('sunflower_card'); }
  else if(cardId==='heavy_vine'){ dealDmgAll(20); }
  else if(cardId==='bark_skin'){ state.block+=12; }
  else if(cardId==='compost'){ if(state.hand.length>0) state.hand.pop(); drawCards(2); }
  else if(cardId==='pollen'){ state.enemies.forEach(e=>e.vuln+=2); }
  else if(cardId==='root_spike'){ dealDmgAll(12); }
  else if(cardId==='green_house'){ growPlots(); growPlots(); drawCards(3); }
  
  checkCombatEnd();
  render();
};

function plantPlot(cardId){
  for(let p of state.plots){
    if(p.stage===-1 && !p.paved){ p.stage=0; p.card=cardId; log('Planted '+cardId); return; }
  }
}

function growPlots(){
  state.plots.forEach(p=>{
    if(p.stage>=0 && p.stage<2) p.stage++;
    else if(p.stage===2){ triggerBloom(p); p.stage=-1; p.card=null; }
  });
  log('Plots grew!');
}

function bloomFirstPlot(){
  let p=state.plots.find(x=>x.stage>=0 && x.stage<2);
  if(p){ p.stage=2; triggerBloom(p); p.stage=-1; p.card=null; }
}

function clearFirstBloomPlot(){
  let p=state.plots.find(x=>x.stage===2);
  if(p){ state.gold+=15; p.stage=-1; p.card=null; log('Harvested bloom for 15 gold!'); }
}

function clearPavedPlot(){
  let p=state.plots.find(x=>x.paved);
  if(p) p.paved=false;
}

function triggerBloom(p){
  log('A plot bloomed!');
  if(p.card==='sunflower_card'){ state.energy+=2; drawCards(2); }
  if(p.card==='pumpkin_card'){ state.hp=Math.min(state.maxHp,state.hp+12); state.block+=10; }
  if(p.card==='bramble_card') dealDmgAll(16);
}

window.dealDmgAll=function(dmg){
  state.enemies.forEach(e=>{
    e.hp=Math.max(0,e.hp-dmg);
  });
};

window.endTurn=function(){
  state.enemies.forEach(e=>{
    if(e.hp>0){
      let d=e.intents[e.intentIdx].val||7;
      let effectiveDmg=Math.max(0, d-state.block);
      state.block=Math.max(0, state.block-d);
      state.hp=Math.max(0, state.hp-effectiveDmg);
      e.intentIdx=(e.intentIdx+1)%e.intents.length;
    }
  });
  state.discard=state.discard.concat(state.hand);
  state.hand=[];
  drawCards(5);
  state.energy=state.maxEnergy;
  growPlots();
  checkCombatEnd();
  render();
};

function checkCombatEnd(){
  if(state.hp<=0){ state.screen='lose'; return; }
  if(state.enemies.every(e=>e.hp<=0)){
    state.deck = state.deck.concat(state.hand, state.discard);
    state.hand = [];
    state.discard = [];
    if(state.floor>=8){ state.screen='win'; return; }
    if(state.floor<8) {
      state.hp = Math.min(state.maxHp, state.hp + 6);
    }
    state.screen='reward';
    state.rewardType='card';
    state.rewardData={cards:['sun','pumpkin_card','bramble_card'],gold:45};
    state.gold+=45;
  }
}

window.takeReward=function(cardId){
  if(cardId) state.deck.push(cardId);
  state.screen='map';
  log('Reward claimed. Choose next node.');
  render();
};

window.restHeal=function(){
  state.hp=Math.min(state.maxHp,state.hp+35);
  state.screen='map';
  log('Restored 35 HP.');
  render();
};

window.buyShopItem=function(cardId){
  if(state.gold>=75){
    state.gold-=75;
    state.deck.push(cardId);
    log('Purchased '+cardId+'!');
    render();
  } else {
    log('Not enough gold!');
  }
};

window.eventChoice=function(type){
  if(type==='heal'){
    state.hp=Math.min(state.maxHp, state.hp+20);
    log('Event: Healed 20 HP.');
  } else if(type==='gold'){
    state.gold+=40;
    log('Event: Gained 40 Gold.');
  }
  state.screen='map';
  render();
};

document.addEventListener('keydown',(e)=>{
  if(state.screen==='combat'){
    if(e.key>=1&&e.key<=6) window.playCard(parseInt(e.key)-1);
    if(e.key==='e'||e.key==='E') window.endTurn();
  }
});

function render(){
  const app=document.getElementById('app');
  let html=`
    <div class="topbar">
      <div class="brand">🌱 Bloom & Bramble</div>
      <div class="hudstat">
        <span>HP: ${state.hp}/${state.maxHp}</span>
        <span>Gold: 🪙 ${state.gold}</span>
        <span>Floor: ${state.floor}/8</span>
        <div class="relics">
          ${state.relics.map(r=>`<span class="tag">🛡️ ${RELIC_NAMES[r]||r}</span>`).join('')}
        </div>
      </div>
    </div>
  `;
  
  if(state.screen==='map'){
    html+=`
      <div class="screen">
        <div class="mapwrap">
          <div class="floorlabel">GREENHOUSE MAP - choose your next room</div>
          <div style="display:flex;gap:40px;align-items:center;justify-content:center;">
            ${state.map.map((floor,fi)=>`
              <div style="display:flex;flex-direction:column;gap:12px;align-items:center;">
                <span class="maplabel">F${fi+1}</span>
                ${floor.map(n=>`
                  <div class="mapnode ${n.visited?'visited':''} ${n.current?'current':''} ${n.reachable?'reachable':''}" onclick="window.enterNode(${n.id})">
                    ${n.icon}
                    <label style="font-size:9px;color:#333;margin-top:2px;"><span>${n.type}</span></label>
                  </div>
                `).join('')}
              </div>
            `).join('')}
          </div>
          <div class="legend">
            <span>⚔️ Battle</span><span>👹 Elite</span><span>💰 Shop</span><span>🔥 Rest</span><span>❓ Event</span><span>👑 Boss</span>
          </div>
        </div>
        <div class="log">${state.log}</div>
      </div>
    `;
  } else if(state.screen==='combat'){
    html+=`
      <div class="screen">
        <div class="arena">
          <div class="side">
            <div class="cname">YOU (Greenhouse Keeper)</div>
            <div class="hpbar">
              <div class="hpfill" style="width:${(state.hp/state.maxHp)*100}%"></div>
              <div class="hptext">${state.hp}/${state.maxHp} HP</div>
            </div>
            <div class="tag">Block: ${state.block}</div>
          </div>
          
          <div style="display:flex;gap:16px;">
            ${state.enemies.map(e=>`
              <div class="side enemy">
                <div style="font-size:32px;">${e.symbol}</div>
                <div class="cname">${e.name}</div>
                <div class="hpbar">
                  <div class="hpfill" style="width:${(e.hp/e.maxHp)*100}%"></div>
                  <div class="hptext">${e.hp}/${e.maxHp}</div>
                </div>
                <div class="intent">Intent: ${e.intents[e.intentIdx].text}</div>
              </div>
            `).join('')}
          </div>
        </div>
        
        <div class="plots">
          <span class="plotlabel">GARDEN PLOTS - planted cards grow SEED -> SPROUT -> BLOOM</span>
          ${state.plots.map(p=>`
            <div class="plot ${p.paved?'paved':(p.stage>=0?'occupied':'')}">
              <span class="plotlabel">${p.paved?'PAVED':(p.card?ALL_CARDS[p.card].name:'EMPTY')}</span>
              <span class="stage">${p.stage===-1?(p.paved?'':'EMPTY'):(p.stage===0?'SEED':(p.stage===1?'SPROUT':'BLOOM'))}</span>
            </div>
          `).join('')}
        </div>
        
        <div style="display:flex;justify-content:space-between;align-items:center;padding:0 8px;">
          <div class="energy">ENERGY ${state.energy}/${state.maxEnergy}</div>
          <div class="piles">
            <span>DECK (${state.deck.length})</span>
            <span>DISCARD (${state.discard.length})</span>
          </div>
          <button class="endturn" onclick="window.endTurn()">End Turn (E)</button>
        </div>
        
        <div class="hand">
          ${state.hand.map((cardId,idx)=>{
            const c=ALL_CARDS[cardId];
            return `
              <div class="card" onclick="window.playCard(${idx})">
                <div class="cost">${c.cost}</div>
                <div class="playercard">
                  <div class="ctype">${c.type}</div>
                  <div style="font-weight:bold;font-size:14px;color:#16261a;">${c.name}</div>
                </div>
                <div class="ctext">${c.text}</div>
                <div style="font-size:10px;color:#558855;">[Key ${idx+1}]</div>
              </div>
            `;
          }).join('')}
        </div>
        
        <div class="log">${state.log}</div>
      </div>
    `;
  } else if(state.screen==='reward'){
    html+=`
      <div class="screen" style="align-items:center;justify-content:center;">
        <h2>Victory! Rewards Obtained</h2>
        <p>Gained ${state.rewardData.gold} Gold & Select a Card Reward:</p>
        <div class="rewardrow">
          ${state.rewardData.cards.map(cid=>{
            const c=ALL_CARDS[cid];
            return `
              <div class="choice" onclick="window.takeReward('${cid}')">
                <div style="font-weight:bold;font-size:16px;">${c.name}</div>
                <div class="ctype">${c.type}</div>
                <div class="ctext">${c.text}</div>
                <button class="btn" style="margin-top:auto;">Choose</button>
              </div>
            `;
          }).join('')}
        </div>
        <button class="btn" onclick="window.takeReward(null)">Skip Card</button>
      </div>
    `;
  } else if(state.screen==='shop'){
    html+=`
      <div class="screen" style="align-items:center;justify-content:center;">
        <h2>Greenhouse Shop</h2>
        <div class="rewardrow">
          ${state.rewardData.cards.map(cid=>{
            const c=ALL_CARDS[cid];
            return `
              <div class="choice">
                <div style="font-weight:bold;">${c.name} (75 Gold)</div>
                <div class="ctext">${c.text}</div>
                <button class="btn" onclick="window.buyShopItem('${cid}')">Buy</button>
              </div>
            `;
          }).join('')}
        </div>
        <button class="btn" onclick="window.takeReward(null)">Leave Shop</button>
      </div>
    `;
  } else if(state.screen==='rest'){
    html+=`
      <div class="screen" style="align-items:center;justify-content:center;">
        <h2>Rest Site</h2>
        <p>Tend to your garden and recover 35 HP.</p>
        <button class="btn" onclick="window.restHeal()">Rest (+35 HP)</button>
      </div>
    `;
  } else if(state.screen==='event'){
    html+=`
      <div class="screen" style="align-items:center;justify-content:center;">
        <h2>Mysterious Sprout</h2>
        <p>A glowing green anomaly appears in the greenhouse soil.</p>
        <div style="display:flex;gap:16px;margin-top:20px;">
          <button class="btn" onclick="window.eventChoice('heal')">Tend & Heal (+20 HP)</button>
          <button class="btn" onclick="window.eventChoice('gold')">Dig for Relics (+40 Gold)</button>
        </div>
      </div>
    `;
  } else if(state.screen==='win'){
    html+=`
      <div class="overlay">
        <h1>VICTORY!</h1>
        <p>You defeated the Paving King and saved the Greenhouse!</p>
        <button class="btn" onclick="window.startRun()">Play Again</button>
      </div>
    `;
  } else if(state.screen==='lose'){
    html+=`
      <div class="overlay">
        <h1>DEFEATED</h1>
        <p>Your garden withered away...</p>
        <button class="btn" onclick="window.startRun()">Try Again</button>
      </div>
    `;
  }
  app.innerHTML=html;
}

window.stageScreenshotState=function(shot){
  if(shot==='cover'){
    state.screen='combat';
    state.floor=4;
    state.hp=58; state.maxHp=70; state.block=12; state.energy=2; state.maxEnergy=3; state.gold=150;
    state.deck=['root','root','loam','water','sun','bramble_card','sunflower_card','seedling','prune'];
    state.discard=['root','loam','sun','sunflower_card','seedling','prune'];
    state.hand=['root','sunflower_card','water','bramble_card','loam'];
    state.plots=[
      {stage:2,card:'sunflower_card',paved:false},
      {stage:1,card:'bramble_card',paved:false},
      {stage:0,card:'seedling',paved:false}
    ];
    state.enemies=[
      {name:'Thorny Vine',symbol:'🌿',hp:24,maxHp:24,block:0,intentIdx:0,intents:[{type:'atk',val:6,text:'Attack 6'}],poison:0,vuln:0,weak:0},
      {name:'Weedling',symbol:'🌱',hp:16,maxHp:16,block:0,intentIdx:0,intents:[{type:'atk',val:4,text:'Attack 4 / Weak'}],poison:0,vuln:0,weak:0}
    ];
    state.relics=['copper_trowel','dew_drop'];
    state.log='Sunflower bloomed: +2 Energy, draw 2. Plant, grow, bloom!';
  } else if(shot==='map'){
    state.screen='map';
    generateMap();
    state.floor=4;
    state.hp=58;
    state.gold=150;
    state.map.forEach((floor,fi)=>{
      floor.forEach((n,ni)=>{
        if(fi===0||fi===1||fi===2){
          n.visited=(ni===0);
          n.current=false;
          n.reachable=false;
        }else if(fi===3){
          n.visited=(ni===0);
          n.current=(ni===0);
          n.reachable=false;
          if(ni===0) state.currentNode=n.id;
        }else if(fi===4){
          n.visited=false;
          n.current=false;
          n.reachable=true;
        }else{
          n.visited=false;
          n.current=false;
          n.reachable=false;
        }
      });
    });
  } else if(shot==='reward'){
    state.screen='reward';
    state.floor=5;
    state.hp=58;
    state.gold=210;
    state.rewardType='card';
    state.rewardData={cards:['sun','pumpkin_card','bramble_card'],gold:45};
  } else if(shot==='boss'){
    state.screen='combat';
    state.floor=8;
    state.hp=54; state.maxHp=70; state.block=8; state.energy=3; state.maxEnergy=3;
    state.deck=['harvest','root_spike','bark_skin','water','sunflower_card','root','loam','sun'];
    state.discard=['root','loam','sun','seedling','prune','compost','pollen'];
    state.hand=['harvest','root_spike','bark_skin','water','sunflower_card'];
    state.plots=[
      {stage:2,card:'bramble_card',paved:false},
      {stage:1,card:'sunflower_card',paved:false},
      {stage:-1,card:null,paved:true}
    ];
    state.enemies=[
      {name:'The Paving King',symbol:'👑',hp:120,maxHp:120,block:0,intentIdx:0,intents:[{type:'atk',val:12,text:'Attack 12 + Pave'}],poison:0,vuln:0,weak:0}
    ];
    state.relics=['copper_trowel','dew_drop'];
    state.log='Boss battle started against The Paving King.';
  }
  render();
};

window.onload=function(){
  startRun();
  const shot=new URLSearchParams(location.search).get('shot');
  if(shot) stageScreenshotState(shot);
};
})();
