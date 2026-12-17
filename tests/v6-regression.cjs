const fs=require('fs'),vm=require('vm'),assert=require('assert');
function open(file,storage={}){
 const html=fs.readFileSync(file,'utf8'), nodes={},handlers={};
 const context=vm.createContext({console,localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v},document:{getElementById:id=>nodes[id]??(nodes[id]={value:'',innerHTML:'',textContent:'',focus(){},setSelectionRange(){}}),addEventListener:(event,fn)=>handlers[event]=fn},window:{scrollTo(){}},confirm:()=>true,alert:msg=>{throw Error(msg)}});
 const run=code=>vm.runInContext(code,context);
 for(const m of html.matchAll(/<script(?: src="([^"]+)")?>([\s\S]*?)<\/script>/g))run(m[1]?fs.readFileSync(m[1],'utf8'):m[2]);
 const click=d=>handlers.click({target:{closest:()=>({dataset:d})}});
 return {run,nodes,click,storage}
}
let t=open('index.html'),{run,nodes,click}=t;
assert.equal(run('PLAYERS.length'),526);
assert(nodes.app.innerHTML.includes('id="custom1"'));
run("document.getElementById('gm1').value='gm1';document.getElementById('gm2').value='gm2'");nodes.fr1.value='13';nodes.fr2.value='24';
for(const [id,v] of Object.entries({gmname1:'',gmname2:'',custom1:'Vaughan Wolves',custom2:'Thornhill Thunder',cpu:'',inj:'',seed:'2026'}))run('document.getElementById('+JSON.stringify(id)+').value='+JSON.stringify(v));
click({act:'start'});
assert(nodes.app.innerHTML.includes('Vaughan Wolves')&&nodes.app.innerHTML.includes('Thornhill Thunder'));
for(const key of ['rating','pts','reb','ast','stl','blk','ts','three','gp','price','name']){
 assert(run(`(()=>{let s=db.game,t=s.teams[s.humans[s.nom]],key='${key}',rows=sortAuctionPlayers(available(s),s,t,key);sort=key;render();return rows.every((x,i)=>!i||(key==='price'?ask(s,t,rows[i-1])<=ask(s,t,x):key==='name'?rows[i-1].name.localeCompare(x.name)<=0:key==='rating'?rows[i-1].grade>=x.grade:rows[i-1][key]>=x[key]))})()`));
 assert(nodes.app.innerHTML.includes('value="'+key+'" selected'));
}
console.log('PASS: 526 players, setup via click, custom names, all 11 auction sort options');
for(const cpu of [false,true]){
 run(`db.game=createGame(db.profiles,[13,24],${cpu},false,777,['Vaughan Wolves','Thornhill Thunder']);delete db.auctionUndo;page='play';render()`);
 const before=run('JSON.stringify(db.game)');
 const pid=run('available(db.game).filter(p=>eligible(db.game.teams[13],p)&&ask(db.game,db.game.teams[13],p)<=maxBid(db.game.teams[13]))[0].id');
 click({nom:pid});
 assert(run('!!db.auctionUndo'));
 click({act:'undoauction'});
 assert.equal(run('JSON.stringify(db.game)'),before);
 click({nom:pid});
 if(run('!!db.game.auction')){
  const beforeBid=run('JSON.stringify(db.game)');
  run("document.getElementById('bid').value=String(db.game.auction.price+1)");
  click({act:'bid'}); click({act:'undoauction'});
  assert.equal(run('JSON.stringify(db.game)'),beforeBid);
  const beforePass=run('JSON.stringify(db.game)');
  click({act:'pass'});
  const reload=open('index.html',t.storage);
  reload.click({act:'undoauction'});
  assert.equal(reload.run('JSON.stringify(db.game)'),beforePass);
  click({act:'undoauction'});
  assert.equal(run('JSON.stringify(db.game)'),beforePass);
 }
 const beforeAuto=run('JSON.stringify(db.game)');
 click({act:'autoauction'});
 assert(run('db.game.phase==="season"&&db.game.teams.every(t=>t.roster.length===8&&cost(t)<=CAP)&&owned(db.game).size===240'));
 assert(nodes.app.innerHTML.includes('Undo auto auction'));
 click({act:'undoauction'}); assert.equal(run('JSON.stringify(db.game)'),beforeAuto);
 click({act:'autoauction'}); click({sim:'1'});
 assert(run('!db.auctionUndo&&db.game.round===1'));
 console.log('PASS: nomination/bid/pass/reload/auto-auction undo, 240 unique players and cap, CPU='+cpu);
}
function season(file){
 let {run}=open(file);
 return run(`(()=>{let s=createGame(db.profiles,[13,24],true,true,20261217);autoAuction(s);simRound(s,82,true);while(s.phase==='playoffs')playoffStep(s,'round');return JSON.stringify({players:PLAYERS,game:s})})()`)
}
if(fs.existsSync('baseline.html')){assert.equal(season('baseline.html'),season('index.html'));console.log('PASS: full season and playoffs bit-for-bit identical to v5.1');}else console.log('Optional baseline comparison skipped: provide baseline.html from v5.1.');
