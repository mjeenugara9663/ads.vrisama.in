(() => {
  'use strict';
  const cfg=window.VRISAMA_CONFIG||{};
  const id=String(cfg.ga4MeasurementId||'').trim();
  const enabled=/^G-[A-Z0-9]{6,20}$/.test(id);
  const key='vrisama_analytics_preference_v1';
  const get=()=>{try{return localStorage.getItem(key)}catch{return null}};
  const save=v=>{try{localStorage.setItem(key,v)}catch{/* session only */}};
  let choice=get(),started=false;
  const page=location.origin+location.pathname;
  // Preserve coarse attribution without forwarding the full URL or arbitrary query strings.
  const attribution={};
  let referrer='';try{const r=new URL(document.referrer);if(r.origin!==location.origin && ['http:','https:'].includes(r.protocol))referrer=r.origin;}catch{}
  const query=new URLSearchParams(location.search);
  for(const [input,output] of [['utm_source','campaign_source'],['utm_medium','campaign_medium'],['utm_campaign','campaign_name']]){const v=query.get(input);if(v&&/^[a-zA-Z0-9_-]{1,64}$/.test(v))attribution[output]=v;}

  if(enabled)window['ga-disable-'+id]=choice!=='yes';
  const emit=(event,params={})=>{if(!enabled||choice!=='yes'||!started||typeof window.gtag!=='function')return;
    const safe={page_location:page,page_title:document.title};
    if(['hero','featured','youtube','industry_card','industry_page'].includes(params.placement))safe.placement=params.placement;
    window.gtag('event',event,safe);
  };
  window.vrisamaTrack=(event,params)=>{if(['whatsapp_click','phone_click','email_click','planner_open','planner_save','planner_export','video_play','portfolio_play','youtube_click'].includes(event))emit(event,params);};
  function start(){if(!enabled||choice!=='yes'||started)return;started=true;window['ga-disable-'+id]=false;
    window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());window.gtag('config',id,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:page,page_referrer:referrer,...attribution,cookie_flags:'SameSite=Lax;Secure'});
    window.gtag('event','page_view',{page_location:page,page_title:document.title,page_referrer:referrer,...attribution});
    const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id);document.head.append(tag);
  }
  const footer=document.querySelector('footer');
  const panel=document.createElement('div');panel.id='analytics-preferences';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Analytics preferences');
  const style=document.createElement('style');style.textContent='#analytics-preferences{position:fixed;bottom:14px;left:14px;z-index:10000;width:min(350px,calc(100vw - 28px));padding:18px;background:#fff;color:#14123A;border:1px solid #C5C2DA;border-radius:16px;box-shadow:0 12px 40px #0e0b2e33;font:14px/1.5 system-ui,sans-serif}#analytics-preferences[hidden]{display:none}#analytics-preferences p{color:#625F7A;margin:8px 0 12px}#analytics-preferences button{cursor:pointer;border:1px solid #B9A8FF;padding:9px 12px;border-radius:8px;background:#fff;color:#14123A;font:inherit;font-weight:600;margin:4px 6px 0 0}#analytics-preferences button:first-of-type{background:#5134C8;color:white}#analytics-preferences a{color:#5134C8;text-decoration:underline} .analytics-pref-link{display:block;background:none;border:0;padding:12px 0 0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit;font-size:13px;margin-inline:auto}';document.head.append(style);
  const title=document.createElement('strong');title.textContent='Analytics preferences';const desc=document.createElement('p');const privacy=document.createElement('a');privacy.href='privacy.html';privacy.textContent='Privacy policy';
  const yes=document.createElement('button'),no=document.createElement('button'),close=document.createElement('button');yes.type=no.type=close.type='button';yes.textContent='Allow analytics';no.textContent='Decline';close.textContent='Close';
  const refresh=()=>{desc.textContent=!enabled?'Analytics is not connected. No analytics tag is loaded.':choice==='yes'?'Analytics is allowed. You can withdraw your choice here.':'Optional analytics helps us understand visits and interactions. No analytics tag loads until you allow it.';yes.hidden=!enabled;no.hidden=!enabled;};
  const toggle=document.createElement('button');toggle.type='button';toggle.className='analytics-pref-link';toggle.textContent='Analytics preferences';toggle.addEventListener('click',()=>{refresh();panel.hidden=false;close.focus()});
  const hide=()=>{panel.hidden=true;toggle.focus({preventScroll:true});};
  yes.addEventListener('click',()=>{choice='yes';save(choice);if(started){window['ga-disable-'+id]=false;window.gtag?.('consent','update',{analytics_storage:'granted'});}else start();hide();});
  no.addEventListener('click',()=>{choice='no';save(choice);if(enabled)window['ga-disable-'+id]=true;if(started)window.gtag?.('consent','update',{analytics_storage:'denied'});for(const part of document.cookie.split(';')){const name=part.split('=')[0].trim();if(/^_ga(?:_|$)/.test(name)){for(const domain of ['',location.hostname,'.'+location.hostname,'.vrisama.in'])document.cookie=name+'=; Max-Age=0; path=/'+(domain?'; domain='+domain:'');}}hide();});close.addEventListener('click',hide);
  panel.append(title,desc,privacy,document.createElement('br'),yes,no,close);document.body.append(panel);if(footer)footer.append(toggle);
  refresh();if(enabled&&choice===null)panel.hidden=false;if(choice==='yes')start();
  const email=String(cfg.brandedEmail||'').trim();if(/^[^\s@]+@vrisama\.in$/i.test(email))document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{const original=a.getAttribute('href').slice(7);a.href='mailto:'+email;if(a.textContent.trim().toLowerCase()===original.toLowerCase())a.textContent=email;});
  document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;const href=a.getAttribute('href');if(/^https:\/\/wa\.me\//i.test(href))emit('whatsapp_click');else if(href.startsWith('tel:'))emit('phone_click');else if(href.startsWith('mailto:'))emit('email_click');else if(/^https:\/\/(www\.)?youtube\.com\//i.test(href))emit('youtube_click');else if(href==='scheduler.html')emit('planner_open');},true);
  document.querySelectorAll('video[controls]').forEach(v=>v.addEventListener('play',()=>emit('video_play',{placement:'industry_page'}),{once:true}));
})();
