const cover = document.querySelector('#cover');
const invitation = document.querySelector('#invitation');
const portrait = document.querySelector('.cover-couple');
const coverSheet = portrait.parentElement;
const insidePortrait = document.querySelector('#inside-portrait');
function displayPage() {
  const opened = location.hash === '#invitation';
  const portraitHost = opened ? insidePortrait : coverSheet;
  if (portrait.parentElement !== portraitHost) portraitHost.prepend(portrait);
  cover.hidden = opened;
  invitation.hidden = !opened;
  if (opened) invitation.focus({preventScroll:true});
  window.scrollTo(0,0);
}
window.addEventListener('hashchange', displayPage);
displayPage();
const phrases = [...document.querySelectorAll('[data-si]')];
phrases.forEach(el => el.dataset.en = el.textContent);
let language = 'en';
const song = document.querySelector('#wedding-audio');
const music = document.querySelector('#music');
let stopped = false;
song.volume = 0.55;
function soundLabel(){
 const on=!song.paused;
 music.setAttribute('aria-pressed',String(on));
 document.querySelector('#soundtext').textContent=language==='si'?(on?'ගීතය නවත්වන්න':'ගීතය අසන්න'):(on?'Stop music':'Play music');
}
for (const code of ['en','si']) {
  document.getElementById(code).onclick = () => {
    language = code;
    document.documentElement.lang = code;
    phrases.forEach(el => el.textContent = el.dataset[code]);
    for (const option of ['en','si']) document.getElementById(option).setAttribute('aria-pressed', String(code === option));
    soundLabel();
  };
}
function playSong(){if(!document.hidden && !stopped && song.paused) song.play().catch(soundLabel);}
function stopSong(){song.pause();song.currentTime=0;soundLabel();}
music.onclick=()=>{if(song.paused){stopped=false;playSong();}else{stopped=true;stopSong();}};
for(const type of ['click','pointerup','keydown']) document.addEventListener(type,event=>{
 if(!music.contains(event.target)) playSong();
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSong();else playSong();});
window.addEventListener('pagehide',stopSong);
window.addEventListener('pageshow',playSong);
song.addEventListener('play',soundLabel);
song.addEventListener('pause',soundLabel);
playSong();

const envelope = document.querySelector('.envelope');
let startY, dragged = false, opening = false;
function revealInvitation() {
  if (opening) return;
  opening = true;
  envelope.classList.add('releasing');
  setTimeout(() => {
    location.hash = 'invitation';
    envelope.classList.remove('releasing');
    envelope.style.removeProperty('--pull');
    opening = false;
  }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1550);
}
envelope.addEventListener('dragstart', event => event.preventDefault());
envelope.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  startY = event.clientY;
  dragged = false;
  envelope.setPointerCapture(event.pointerId);
});
envelope.addEventListener('pointermove', event => {
  if (startY === undefined || !event.isPrimary || opening) return;
  const travel = event.clientY - startY;
  if (Math.abs(travel) > 6) dragged = true;
  envelope.style.setProperty('--pull', Math.max(0, Math.min(40, travel)) + 'px');
  if (travel >= 38) revealInvitation();
});
function releaseThread() {
  startY = undefined;
  if (!opening) envelope.style.removeProperty('--pull');
}
envelope.addEventListener('pointerup', releaseThread);
envelope.addEventListener('pointercancel', releaseThread);
envelope.addEventListener('click', event => {
  event.preventDefault();
  if (!dragged || event.detail === 0) revealInvitation();
  dragged = false;
});

const ceremonyFilm = document.querySelector('.altar-scene video');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
let ceremonyVisible = false;
function updateCeremonyFilm() {
  if (ceremonyVisible && !motionPreference.matches && !document.hidden) {
    ceremonyFilm.play().catch(() => {});
  } else {
    ceremonyFilm.pause();
  }
}
new IntersectionObserver(([entry]) => {
  ceremonyVisible = entry.isIntersecting;
  updateCeremonyFilm();
}).observe(ceremonyFilm);
motionPreference.addEventListener('change', updateCeremonyFilm);
document.addEventListener('visibilitychange', updateCeremonyFilm);

const weddingTime = Date.parse(document.querySelector('#wedding-time').dateTime);
const digits = document.querySelectorAll('.clock b');
function refreshCountdown() {
  let remaining = Math.max(0, Math.floor((weddingTime - Date.now()) / 1000));
  [86400, 3600, 60, 1].forEach((unit, index) => {
    digits[index].textContent = String(Math.floor(remaining / unit)).padStart(2, '0');
    remaining %= unit;
  });
}
refreshCountdown();
setInterval(refreshCountdown, 1000);
const revealItems = document.querySelectorAll('#inside-portrait, .letter > .eyebrow, .letter > h2, .vow-message > *, .wedding-date > *, .story > *, .occasion > *, .closing .reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.add('in-view');
      else if (entry.boundingClientRect.top > 0) entry.target.classList.remove('in-view');
    }
  }, {rootMargin: '0px 0px -5% 0px'});
  revealItems.forEach(item => {
    item.classList.add('scroll-item');
    observer.observe(item);
  });
}
document.querySelector('#rsvp-form').addEventListener('submit',event=>{
 event.preventDefault();
 const form=event.currentTarget, guest=form.elements.guest, name=guest.value.trim();
 if(!name){guest.value='';guest.reportValidity();return;}
 const yes=form.elements.attendance.value==='yes';
 const message=['*Hi Hasaral and Rishini!*','','Thank you so much for inviting me to celebrate your special day on *16 January 2027*.','','*My RSVP*','*Guest Name:* '+name,'*Attendance:* '+(yes?'Joyfully Accept':'Regretfully Decline'),'',yes?'_Looking forward to celebrating with you both!_':'_I’m sorry I can’t be there. Wishing you both a beautiful wedding day!_','','With love, '+name].join('\n');
 location.assign('https://wa.me/'+(event.submitter?.value||'94714386276')+'?text='+encodeURIComponent(message));
});
// Eye coordinates in the doubled portrait detail. Keep the brows, nose and cheeks still.
(()=>{
 const canvas=document.querySelector('canvas.settee-eyes'),photo=document.querySelector('.settee img');
 const ctx=canvas.getContext('2d'),detail=document.createElement('canvas');detail.width=700;detail.height=200;
 const eyes=[
 [[50,133,146],[60,104,148],[77,108,151],[89,99,169],[105,87,181],[121,82,180],[141,86,175],[158,99,172],[170,123,171],[178,164,171]],
 [[204,90,129],[208,71,141],[216,60,154],[226,58,153],[238,63,149],[248,80,148],[256,79,95],[262,72,80]],
 [[489,83,122],[494,54,124],[501,39,124],[510,35,125],[520,39,125],[530,55,124],[535,77,121]],
 [[572,99,134],[578,76,134],[588,56,134],[602,44,135],[617,40,136],[632,44,138],[646,54,140],[658,75,142],[664,95,114]]
 ];
 let active=false,frame=0,start=0,due=[0,0];
 function reset(){cancelAnimationFrame(frame);ctx.clearRect(0,0,700,200);if(!active||document.hidden||motionPreference.matches||!photo.naturalWidth)return;
 detail.getContext('2d').drawImage(photo,700,150,350,100,0,0,700,200);start=performance.now();due=[start+1600,start+3200];frame=requestAnimationFrame(draw)}
 function draw(now){ctx.clearRect(0,0,700,200);for(let face=0;face<2;face++){let t=now-due[face];if(t<0)continue;if(t>255){due[face]=now+3150+Math.random()*3200;continue}
 let u=t<90?t/90:t<108?1:1-(t-108)/147;let k=u*u*(3-2*u);
 for(const pts of eyes.slice(face*2,face*2+2))for(let i=1;i<pts.length;i++){const [x0,a,b]=pts[i-1],[x1,c,d]=pts[i];for(let x=x0;x<x1;x++){let f=(x-x0)/(x1-x0),top=a+(c-a)*f-2,bot=b+(d-b)*f+2;
 let edge=Math.min(1,(x-pts[0][0])/4,(pts.at(-1)[0]-x)/4),v=k*edge;
 let newTop=top+(bot-top-3)*.81*v,newBot=bot-(bot-top-3)*.19*v;
 let upper=top-14,lower=bot+7;
 for(const [s,e,y,z] of [[upper,top,upper,newTop],[top,bot,newTop,newBot],[bot,lower,newBot,lower]])ctx.drawImage(detail,x,s,1,e-s,x,y,1,z-y);
 }}}
 frame=requestAnimationFrame(draw)}
 new IntersectionObserver(([e])=>{active=e.isIntersecting;reset()}).observe(photo);photo.addEventListener('load',reset);document.addEventListener('visibilitychange',reset);motionPreference.addEventListener('change',reset)
})();
