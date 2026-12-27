'use strict';
const $ = id => document.getElementById(id);
const say = (id, s) => { $(id).textContent = s; };
const sample = [1,0,"Player 1","Player 2","Both of you have traveled into space.","Neil Armstrong","American astronaut",["Born in Ohio in 1930.","He flew planes as a naval aviator and a test pilot.","He commanded Apollo 11 in 1969."],"He was the first person to walk on the Moon.","0/0d/Neil_Armstrong_pose.jpg",""];
let card;
function readCard() {
  if (!location.hash) return sample;
  const raw = location.hash.slice(1);
  if (!/^[a-zA-Z0-9_-]{10,6000}$/.test(raw)) throw Error();
  const data = Uint8Array.from(atob(raw.replaceAll('-', '+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const a = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
  if (!Array.isArray(a)||a.length!==11||a[0]!==1||!Number.isSafeInteger(a[1])||a[1]<1||
    !Array.isArray(a[7])||!a.slice(2).flat().every(x=>typeof x==='string')||
    !a.slice(2,7).every(x=>typeof x==='string'&&x.trim())||
    ![8,9,10].every(i=>typeof a[i]==='string')) throw Error();
  return a;
}
function cover() {
  $('front').hidden=true;
  $('back').hidden=false;
  $('sheet').open=$('extra').open=false;
  $('portrait').hidden=$('credit').hidden=true;
  $('photo').removeAttribute('src');
  $('credit').removeAttribute('href');
  for(const id of ['facts','answer','role','plot','why']) say(id,'');
}
function loadCard() {
  cover();
  card=null;
  $('ticket').hidden=false;
  try { card=readCard(); } catch {
    say('label','Incomplete link');
    say('title','Missing a piece');
    say('note','Ask for the full card link, including everything after the #.');
    $('show').hidden=$('cluebox').hidden=true;
    say('foot','');
    return;
  }
  const [,n,me,them,clue]=card;
  $('show').hidden=false;
  $('cluebox').hidden=!n;
  say('label',n?'Round '+String(n).padStart(2,'0')+'  /  '+me:'A guessing game for two');
  say('title',n?'For your eyes only':'Common Denominator');
  say('note',n?'Only '+me+' should open this card. Keep your screen hidden from '+them+'.':'Two secret identities. One shared clue. Can you guess who you are first?');
  say('action',n?'Reveal character':'Try a sample card');
  say('foot',n?'Use Hide card before handing over your phone.':'Playing a round? Open the personal link you received.');
  say('clue',clue);
}
function reveal(){
  if(!card) return;
  const [,n,me,them,,name,role,facts,why,file,plot]=card;
  say('recipient',n?me+' • Round '+n:'Sample card');
  say('whose',n?them+'’s identity':'Your opponent’s identity');
  say('answer',name); say('role',role);
  $('facts').replaceChildren(...facts.map(s=>{const li=document.createElement('li');li.textContent=s;return li;}));
  say('why','Clue connection — '+why);
  $('extra').hidden=!plot;
  say('plot',plot);
  if(/^[a-f0-9]\/[a-f0-9]{2}\/[^/?#\\]+\.(jpg|jpeg|png|webp)$/i.test(file)){
    const title=file.split('/')[2];
    $('photo').onload=()=>{if(!$('front').hidden) $('portrait').hidden=false;};
    $('photo').onerror=()=>{$('portrait').hidden=true;};
    $('photo').src='https://thumb.wikimedia.org/wikipedia/commons/thumb/'+file+'/330px-'+title;
    $('credit').href='https://commons.wikimedia.org/wiki/File:'+title;
    $('credit').hidden=false;
  }
  $('cluebox').hidden=$('front').hidden=false;
  $('back').hidden=true;
  say('foot','Hide the card before passing your phone.');
  $('hide').focus({preventScroll:true});
  scrollTo(0,0);
}
function hide(){
  loadCard();
  scrollTo(0,0);
}
$('help').onclick=()=>$('guide').showModal();
$('show').onclick=reveal;
$('hide').onclick=()=>{hide();$('show').focus({preventScroll:true});};
addEventListener('hashchange',hide);
addEventListener('pagehide',cover);
addEventListener('blur',()=>{if(!$('front').hidden)hide();});
addEventListener('pageshow',hide);
document.addEventListener('visibilitychange',()=>{if(document.hidden)hide();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('guide').open)hide();});
loadCard();
