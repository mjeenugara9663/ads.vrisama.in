const menu=document.querySelector('.menu'),nav=document.querySelector('#navlinks');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
/* ===== Your ads on YouTube ========================================================
   Leave VIDEOS empty and the panel plays the latest uploads from the channel below.
   For a chosen set, add one line per video, newest first. The id is the part of the
   link after "v=" or "shorts/".
     const VIDEOS=[
       {id:"abc123XYZ00", title:"Diwali collection launch", tag:"Fashion"},
       {id:"def456UVW11", title:"New branch launch",        tag:"Restaurant"},
     ];
   ================================================================================== */
const VIDEOS=[];
const CHANNEL_UPLOADS="UUUbjFaTcM-M7vjkwJLjemDg";   // the channel id with UC changed to UU

(function(){const box=document.getElementById('yt'),poster=document.getElementById('ytposter'),sub=document.getElementById('ytsub'),list=document.getElementById('vlist');
  const embed=src=>{window.vrisamaTrack?.('portfolio_play',{placement:'youtube'});const f=document.createElement('iframe');f.title='Ads made by Vrisama, on YouTube';
    f.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.src=src;box.replaceChildren(f)};
  const playOne=id=>embed('https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0');
  if(VIDEOS.length){
    poster.style.backgroundImage='url(https://i.ytimg.com/vi/'+encodeURIComponent(VIDEOS[0].id)+'/hqdefault.jpg)';
    sub.textContent=VIDEOS[0].title||'';
    poster.addEventListener('click',()=>playOne(VIDEOS[0].id));
    VIDEOS.forEach(v=>{const b=document.createElement('button');b.type='button';
      const img=document.createElement('img');img.loading='lazy';img.alt='';img.src='https://i.ytimg.com/vi/'+encodeURIComponent(v.id)+'/hqdefault.jpg';
      const sp=document.createElement('span'),sm=document.createElement('small');sm.textContent=v.tag||'';
      sp.append(sm,document.createTextNode(v.title||''));b.append(img,sp);
      b.addEventListener('click',()=>playOne(v.id));list.append(b)});
    list.hidden=false;
  }else{
    poster.addEventListener('click',()=>embed('https://www.youtube-nocookie.com/embed/videoseries?list='+CHANNEL_UPLOADS+'&autoplay=1&rel=0'));
  }})();
/* ===== One real ad per industry card (optional). Put a YouTube video id, or an .mp4 file name, between the quotes.
   A play button appears on that card only when it has a video.
   Example:  fashion:"abc123XYZ00",   restaurant:"cafe-ad.mp4",                                       ===== */
const CARD_VIDEOS={fashion:"vrisama-boutique-ad.mp4",restaurant:"",education:"",retail:"",property:"",local:""};
(function(){const dlg=document.getElementById('adDialog'),stage=document.getElementById('adStage'),ttl=document.getElementById('adTitle');
  const open=(key,name)=>{window.vrisamaTrack?.('portfolio_play',{placement:'industry_card'});const v=CARD_VIDEOS[key];let el;
    if(/\.(mp4|webm)(\?.*)?$/i.test(v)){el=document.createElement('video');el.controls=true;el.playsInline=true;el.autoplay=true;el.src=v}
    else{el=document.createElement('iframe');el.allow='autoplay; encrypted-media; picture-in-picture';el.allowFullscreen=true;el.title=name;el.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(v)+'?autoplay=1&rel=0'}
    ttl.textContent=name;stage.replaceChildren(el);dlg.showModal()};
  document.querySelectorAll('.workcard[data-video]').forEach(card=>{const key=card.dataset.video;if(!CARD_VIDEOS[key])return;
    const name=card.querySelector('h3').textContent,b=document.createElement('button');b.type='button';b.className='playbtn';b.setAttribute('aria-label','Play our ad for '+name);
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';b.addEventListener('click',()=>open(key,name));
    card.querySelector('.cover').append(b);const l=card.querySelector('.label');if(l)l.textContent='Watch our ad'});
  dlg.querySelector('.dclose').addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',()=>stage.replaceChildren());
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()})})();
// assistant in the corner: greets after a moment on wide screens; on smaller ones the message opens once the visitor scrolls past the hero
(function(){const aide=document.getElementById('aide'),hero=document.querySelector('.hero');let greeted=innerWidth>=1560;
  if(!greeted)aide.classList.add('min');
  setTimeout(()=>aide.classList.add('show'),1500);
  document.getElementById('aidex').addEventListener('click',()=>{greeted=true;aide.classList.add('min')});
  addEventListener('scroll',()=>{if(!greeted&&scrollY>hero.offsetHeight*.8){greeted=true;aide.classList.remove('min')}},{passive:true})})();
// the assistant steps aside over the footer, so it never covers the footer links
(function(){const aide=document.getElementById('aide'),foot=document.querySelector('footer');
  if(!('IntersectionObserver' in window))return;
  new IntersectionObserver(e=>aide.classList.toggle('away',e[0].isIntersecting),{threshold:.01}).observe(foot)})();
// Playback: use a lower-bandwidth rendition on mobile and respect visitor preferences.
(() => {
 const videos = [...document.querySelectorAll('video[data-src]')];
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const saveData = navigator.connection?.saveData === true;
 const state = new Map(videos.map(v=>[v,{manualPause:false,manualPlay:false,visible:false,tracked:false}]));
 function load(v){if(!v.getAttribute('src')) v.src=(matchMedia('(max-width: 640px)').matches || saveData) ? v.dataset.mobile : v.dataset.src;}
 function sync(v){const b=document.querySelector(`[data-video-toggle="${v.id}"]`); const playing=!v.paused; b.textContent=playing?'Pause':'Play';b.setAttribute('aria-label',(playing?'Pause':'Play')+' advertisement');b.setAttribute('aria-pressed',String(playing));}
 function play(v){load(v);v.play().catch(()=>sync(v));}
 function update(v){const st=state.get(v);if(document.hidden || !st.visible || st.manualPause || ((reduced.matches||saveData)&&!st.manualPlay)){v.pause();return;}play(v);}
 videos.forEach(v=>{
  const st=state.get(v),toggle=document.querySelector(`[data-video-toggle="${v.id}"]`),sound=document.getElementById(v.id==='fv'?'snd':'bsnd');
  const soundState=()=>{const on=!v.muted;sound.querySelector('use').setAttribute('href',on?'#vol':'#mute');sound.querySelector('span').textContent=on?'Mute':'Tap for sound';sound.setAttribute('aria-pressed',String(on));if(on) videos.filter(x=>x!==v).forEach(x=>x.muted=true);};
  toggle.addEventListener('click',()=>{if(v.paused){st.manualPause=false;st.manualPlay=true;play(v);}else{st.manualPause=true;v.pause();}});
  sound.addEventListener('click',()=>{v.muted=!v.muted;if(!v.muted){st.manualPause=false;st.manualPlay=true;play(v);}soundState();});
  v.addEventListener('volumechange',soundState);v.addEventListener('pause',()=>sync(v));v.addEventListener('play',()=>sync(v));
  v.addEventListener('playing',()=>{if(!st.tracked && st.manualPlay){st.tracked=true;window.vrisamaTrack?.('video_play',{placement:v.id==='fv'?'hero':'featured'});}});
  v.addEventListener('error',()=>{if(v.getAttribute('src')===v.dataset.mobile){v.src=v.dataset.src;play(v);return;}if(!v.parentElement.querySelector('.media-error')){const msg=document.createElement('div');msg.className='media-error';msg.textContent='Video unavailable. Try Play again or visit our YouTube channel.';v.parentElement.append(msg);}sync(v);});
  if('IntersectionObserver' in window){new IntersectionObserver(entries=>{st.visible=entries[0].isIntersecting;update(v);},{threshold:0.35}).observe(v);}else{st.visible=true;sync(v);}
  sync(v);soundState();
 });
 document.addEventListener('visibilitychange',()=>videos.forEach(update));reduced.addEventListener?.('change',()=>videos.forEach(update));
})();
