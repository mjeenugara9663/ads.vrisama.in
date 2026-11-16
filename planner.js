
(()=>{'use strict';
const KEY='vrisama_ads_planner_v1';
const el=id=>document.getElementById(id);
let plans=[];let editId=null;let selected=null;
const now=new Date();let viewYear=now.getFullYear(),viewMonth=now.getMonth();
const pad=n=>String(n).padStart(2,'0');
const isoDay=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const thisMonth=(y,m)=>new Date(y,m,1);
const offsetDate=(d,n)=>{const v=new Date(d);v.setDate(v.getDate()+n);return v};
const formatDate=(d)=>{const [y,m,day]=d.split('-').map(Number);return new Date(y,m-1,day).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
const money=n=>'₹'+Number(n||0).toLocaleString('en-IN');
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const platformsAll=['Facebook','Instagram','Google Ads','YouTube Ads','LinkedIn Ads'];
const objectives=['Lead generation','Website traffic','Brand awareness','Messages / enquiries','Conversions / sales'];
const zones=['Asia/Kolkata','America/New_York','America/Los_Angeles','Europe/London','UTC'];
const validDate=s=>typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && Number(s.slice(0,4))>=1000 && Number(s.slice(0,4))<=9999 && Number.isFinite(Date.parse(s+'T00:00:00Z')) && new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;
const validTime=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const validText=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max;
const validPlan=p=>Boolean(p&&typeof p==='object'&&typeof p.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(p.id)&&validText(p.name,100)&&validText(p.brand,90)&&Array.isArray(p.platforms)&&p.platforms.length>0&&p.platforms.length<=platformsAll.length&&p.platforms.every(x=>platformsAll.includes(x))&&new Set(p.platforms).size===p.platforms.length&&objectives.includes(p.objective)&&zones.includes(p.timezone)&&validDate(p.startDate)&&validDate(p.endDate)&&validTime(p.startTime)&&validTime(p.endTime)&&`${p.endDate}T${p.endTime}`>`${p.startDate}T${p.startTime}`&&typeof p.budget==='number'&&Number.isInteger(p.budget)&&p.budget>0&&p.budget<=100000000&&(p.notes===undefined||typeof p.notes==='string'&&p.notes.length<=500)&&typeof p.demo==='boolean');
let skipped=0;
const read=()=>{try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');if(!Array.isArray(value)){skipped=1;return [];}const seen=new Set();const clean=value.filter(p=>{if(!validPlan(p)||seen.has(p.id)){skipped++;return false;}seen.add(p.id);return true;});return clean;}catch{skipped=1;return [];}};
const days=p=>Math.round((Date.parse(p.endDate+'T00:00:00Z')-Date.parse(p.startDate+'T00:00:00Z'))/86400000)+1;
const total=p=>p.budget*days(p);
const csvSafe=v=>{let s=String(v??'');if(/^[\s\uFEFF]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(plans));return true}catch{return false}};
const startOfDay=new Date(now.getFullYear(),now.getMonth(),now.getDate());
function setInitialDates(){el('startDate').value=isoDay(now);el('endDate').value=isoDay(offsetDate(now,6))}
function category(p){return p.platforms.includes('Facebook')||p.platforms.includes('Instagram')?'meta':p.platforms.includes('Google Ads')||p.platforms.includes('YouTube Ads')?'google':'linkedin'}
function render(){
 el('draftCount').textContent=plans.length;
 el('upcomingCount').textContent=plans.filter(p=>p.startDate>=isoDay(startOfDay)).length;
 const sum=plans.reduce((a,p)=>a+total(p),0);el('budgetCount').textContent=money(sum);
 const allocation=Object.fromEntries(platformsAll.map(x=>[x,0]));plans.forEach(p=>p.platforms.forEach(x=>allocation[x]+=total(p)/p.platforms.length));el('allocationCount').textContent=plans.length?platformsAll.filter(x=>allocation[x]>0).map(x=>x+': '+money(Math.round(allocation[x]))).join(' · '):'No drafts yet';
 el('monthHeading').textContent=thisMonth(viewYear,viewMonth).toLocaleDateString('en-IN',{month:'long',year:'numeric'});
 const first=new Date(viewYear,viewMonth,1),offset=(first.getDay()+6)%7,monthDays=new Date(viewYear,viewMonth+1,0).getDate();
 const boxes=Math.ceil((offset+monthDays)/7)*7;let cal='';
 for(let i=0;i<boxes;i++){
  const d=new Date(viewYear,viewMonth,i-offset+1);const day=isoDay(d);const inMonth=d.getMonth()===viewMonth;
  const events=plans.filter(p=>p.startDate<=day&&p.endDate>=day);
  const classes=['day',inMonth?'':'outside',day===isoDay(now)?'today':'',day===selected?'selected':''].filter(Boolean).join(' ');
  cal+=`<div class="${classes}" data-day="${day}" role="button" tabindex="${inMonth?0:-1}" aria-label="${escapeHTML(formatDate(day))}: ${events.length} draft campaigns"><span class="number">${d.getDate()}</span>${events.slice(0,2).map(p=>`<span class="event ${category(p)}" title="${escapeHTML(p.name)}">${escapeHTML(p.name)}</span>`).join('')}${events.length>2?`<span class="more">+${events.length-2} more</span>`:''}</div>`;
 }
 el('calendarDays').innerHTML=cal;
 for(const dayEl of el('calendarDays').querySelectorAll('.day:not(.outside)')){
  dayEl.addEventListener('click',()=>{selected=selected===dayEl.dataset.day?null:dayEl.dataset.day;render()});
  dayEl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selected=selected===dayEl.dataset.day?null:dayEl.dataset.day;render()}});
 }
 renderQueue();
}
function renderQueue(){
 const showing=(selected?plans.filter(p=>p.startDate<=selected&&p.endDate>=selected):plans).slice().sort((a,b)=>a.startDate.localeCompare(b.startDate));
 el('queueTitle').textContent=selected?`Drafts for ${formatDate(selected)}`:'Your campaign drafts';
 el('queueHint').textContent=selected?'Click the selected day again to view all drafts':'Plans stored locally on this device';
 if(!showing.length){el('queue').innerHTML=`<div class="empty"><strong>${selected?'Nothing planned for this day':'Your ideas, organized.'}</strong>${selected?'Pick another day, or add a new campaign.':'Add your first campaign on the left or explore with sample campaigns.'}</div>`;return}
 el('queue').innerHTML=showing.map(p=>`<article class="queue-item"><div><h3>${escapeHTML(p.name)} ${p.demo?'<span class="pill">EXAMPLE</span>':''}</h3><div class="meta"><b>${escapeHTML(p.brand)}</b> · ${escapeHTML(formatDate(p.startDate))} ${escapeHTML(p.startTime)} → ${escapeHTML(formatDate(p.endDate))} ${escapeHTML(p.endTime)}<br>${money(p.budget)} / day · ${money(total(p))} estimated total · ${escapeHTML(p.objective)} · ${escapeHTML(p.timezone)}</div><div class="pills">${p.platforms.map(x=>`<span class="pill">${escapeHTML(x)}</span>`).join('')}</div></div><div class="q-actions"><button type="button" data-edit="${escapeHTML(p.id)}" aria-label="Edit ${escapeHTML(p.name)}">Edit</button><button type="button" class="delete" data-delete="${escapeHTML(p.id)}" aria-label="Delete ${escapeHTML(p.name)}">✕</button></div></article>`).join('');
 el('queue').querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>edit(b.dataset.edit)));
 el('queue').querySelectorAll('[data-delete]').forEach(b=>b.addEventListener('click',()=>remove(b.dataset.delete)));
}
function resetForm(){el('campaignForm').reset();el('campaignForm').querySelectorAll('input[name=platform]').forEach(x=>x.checked=['Facebook','Instagram'].includes(x.value));setInitialDates();editId=null;el('formTitle').textContent='New campaign';el('saveBtn').innerHTML='Add to calendar <span>↗</span>';el('formMsg').textContent='';}
function edit(id){const p=plans.find(x=>x.id===id);if(!p)return;editId=p.id;el('name').value=p.name;el('brand').value=p.brand;el('objective').value=p.objective;el('startDate').value=p.startDate;el('endDate').value=p.endDate;el('startTime').value=p.startTime;el('endTime').value=p.endTime;el('budget').value=p.budget;el('timezone').value=p.timezone;el('notes').value=p.notes||'';document.querySelectorAll('input[name=platform]').forEach(x=>x.checked=p.platforms.includes(x.value));el('formTitle').textContent='Edit campaign';el('saveBtn').innerHTML='Save changes <span>↗</span>';el('formMsg').textContent='Editing existing draft.';window.scrollTo({top:0,behavior:'smooth'});el('name').focus({preventScroll:true})}
function remove(id){const p=plans.find(x=>x.id===id);if(!p)return;if(!confirm(`Remove the draft "${p.name}"?`))return;plans=plans.filter(x=>x.id!==id);store();if(editId===id)resetForm();render()}
function submit(e){e.preventDefault();let f=el('campaignForm'),name=el('name').value.trim(),brand=el('brand').value.trim();const platforms=[...f.querySelectorAll('input[name=platform]:checked')].map(x=>x.value);const startDate=el('startDate').value,endDate=el('endDate').value,startTime=el('startTime').value,endTime=el('endTime').value,budget=Number(el('budget').value);const show=t=>{el('formMsg').textContent=t;return false};
 if(!name||!brand)return show('Please enter a campaign name and brand.');if(platforms.length<1)return show('Choose at least one advertising platform.');if(!startDate||!endDate||!startTime||!endTime)return show('Please choose both start and end dates and times.');if(`${endDate}T${endTime}`<=`${startDate}T${startTime}`)return show('End date/time must be later than the start.');if(!Number.isInteger(budget)||budget<=0||budget>100000000)return show('Enter a whole-number daily budget from ₹1 to ₹10 crore.');
 const entry={id:editId||('vrs-'+Date.now()+'-'+Math.random().toString(16).slice(2,7)),name,brand,platforms,objective:el('objective').value,startDate,startTime,endDate,endTime,budget,timezone:el('timezone').value,notes:el('notes').value.trim(),demo:false};
 if(!validPlan(entry))return show('Check all fields, including dates, budget and text length.');if(editId)plans=plans.map(p=>p.id===editId?entry:p);else plans.push(entry);const ok=store();window.vrisamaTrack?.('planner_save');viewYear=Number(startDate.slice(0,4));viewMonth=Number(startDate.slice(5,7))-1;selected=null;resetForm();render();el('formMsg').textContent=ok?'Saved as a draft. It has not been published to any ad account.':'Draft added for this session, but this browser could not save it permanently.';
}
function demo(){if(plans.length&&!confirm('Add sample campaigns to your current drafts?'))return;const base=offsetDate(now,2);const items=[{name:'Seasonal discovery campaign',brand:'Example local business',platforms:['Facebook','Instagram'],budget:450,objective:'Lead generation',startDate:isoDay(base),endDate:isoDay(offsetDate(base,6))},{name:'Website traffic test',brand:'Example services brand',platforms:['Google Ads','YouTube Ads'],budget:650,objective:'Website traffic',startDate:isoDay(offsetDate(base,8)),endDate:isoDay(offsetDate(base,14))},{name:'B2B enquiry pilot',brand:'Example consulting team',platforms:['LinkedIn Ads'],budget:900,objective:'Lead generation',startDate:isoDay(offsetDate(base,17)),endDate:isoDay(offsetDate(base,23))}];
 plans.push(...items.map((p,i)=>({...p,id:'demo-'+Date.now()+'-'+i,startTime:'09:00',endTime:'18:00',timezone:'Asia/Kolkata',notes:'Example only. Not connected to an advertising platform.',demo:true})));store();viewYear=base.getFullYear();viewMonth=base.getMonth();selected=null;render();}
function exportCSV(){if(!plans.length){alert('Add a campaign draft first.');return;}const columns=['name','brand','platforms','objective','startDate','startTime','endDate','endTime','budget','estimatedTotalINR','timezone','notes','demo'];const rows=[columns.map(csvSafe).join(','),...plans.map(p=>columns.map(c=>csvSafe(c==='platforms'?p.platforms.join('; '):c==='estimatedTotalINR'?total(p):p[c])).join(','))];const blob=new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'});const link=document.createElement('a');const url=URL.createObjectURL(blob);link.href=url;link.download='vrisama-ads-campaign-drafts.csv';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);window.vrisamaTrack?.('planner_export');}
plans=read();el('year').textContent=now.getFullYear();setInitialDates();el('campaignForm').addEventListener('submit',submit);el('resetBtn').addEventListener('click',resetForm);el('prevMonth').addEventListener('click',()=>{viewMonth--;if(viewMonth<0){viewMonth=11;viewYear--}selected=null;render()});el('nextMonth').addEventListener('click',()=>{viewMonth++;if(viewMonth>11){viewMonth=0;viewYear++}selected=null;render()});el('todayBtn').addEventListener('click',()=>{viewYear=now.getFullYear();viewMonth=now.getMonth();selected=null;render()});el('demoBtn').addEventListener('click',demo);el('exportBtn').addEventListener('click',exportCSV);el('clearBtn').addEventListener('click',()=>{if(!plans.length)return;if(confirm('Permanently clear all campaign drafts saved in this browser?')){plans=[];store();resetForm();selected=null;render()}});
const queueHead=el('queueTitle');queueHead.addEventListener('click',()=>{if(selected){selected=null;render()}});render();if(skipped)el('formMsg').textContent='Some saved drafts could not be read and were not loaded. Existing browser storage is unchanged until you save or clear drafts.';
})();
