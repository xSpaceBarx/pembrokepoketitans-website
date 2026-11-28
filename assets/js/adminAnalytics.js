import { app } from './firebase.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.0.0/firebase-auth.js';

// Dedicated read-only Analytics Worker (not the graphics or notification Worker).
const WORKER_URL = 'https://poketitans-analytics.xspacebarx.workers.dev';
const root = document.getElementById('analytics');
const auth = getAuth(app);
const number = n => Number(n || 0).toLocaleString();
const events = [
  ['campfire_click','Campfire link clicks'],['trainer_code_copy','Friend Code copies'],
  ['trainer_submit_click','Trainer submission attempts'],['alert_setup_start','Alert setup starts'],
  ['alert_preferences_save','Alert preference saves'],['notification_click','Notification clicks'],
  ['app_install','Android app installs'],['android_install_click','Android install clicks'],
  ['iphone_setup_guide_open','iPhone setup guide opens'],['meetup_share_click','Meetup shares'],
  ['meetup_calendar_click','Meetup calendar adds (clicks)'],['directions_click','Directions clicks'],
  ['graphic_open','Graphic enlargements'],['tool_click','Trainer tool clicks'],
  ['resource_click','Resource clicks'],['community_link_click','Community link clicks'],
  ['event_link_click','Event external-link clicks']
];
const style = document.createElement('style');
style.textContent = `
#analytics{grid-column:1/-1;text-align:left;min-width:0}
#analytics .ga-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}
#analytics select{min-height:42px;padding:8px;border:1px solid #cfd4da;border-radius:8px;font:inherit;background:#fff;color:#153a5b}
#analytics .ga-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:12px 0}
#analytics .ga-panel{background:#f5f7fa;border:1px solid #dbe3ec;border-radius:12px;padding:14px;min-width:0;color:#153a5b}
#analytics .ga-panel h3{font-size:1.05rem;margin:0 0 10px;color:#153a5b}
#analytics .ga-kpis{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#analytics .ga-kpi{background:#fff;border-radius:8px;padding:10px;display:grid;gap:3px;min-width:0}
#analytics .ga-kpi strong{font-size:1.45rem;color:#153a5b;font-variant-numeric:tabular-nums}
#analytics .ga-kpi span,#analytics .ga-note{font-size:.8rem;color:#475569}
#analytics .ga-line{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;padding:8px 0;border-bottom:1px solid #dbe3ec;font-size:.9rem;align-items:center}
#analytics .ga-line span{overflow-wrap:anywhere} #analytics .ga-line strong{font-variant-numeric:tabular-nums}
#analytics .ga-wide{grid-column:1/-1} #analytics .ga-trend{display:flex;align-items:end;gap:3px;height:105px;margin:12px 0 4px}
#analytics .ga-bar{background:#f57c00;border-radius:3px 3px 0 0;flex:1;min-width:0}
#analytics .ga-trend-label{display:flex;justify-content:space-between;font-size:.75rem;color:#475569}
#analytics .ga-status{margin:8px 0;font-size:.88rem;overflow-wrap:anywhere}
@media(max-width:700px){#analytics .ga-grid{grid-template-columns:1fr}#analytics .ga-panel{padding:12px}#analytics .ga-kpi strong{font-size:1.3rem}}
`;
function el(tag, text, cls) { const node=document.createElement(tag); if(text!==undefined) node.textContent=text; if(cls) node.className=cls; return node; }
function panel(title, wide=false){const node=el('div',undefined,'ga-panel'+(wide?' ga-wide':''));node.append(el('h3',title));return node;}
function line(parent,label,value){const row=el('div',undefined,'ga-line');row.append(el('span',label),el('strong',value));parent.append(row);}
function reportRows(data,key){return data.reports?.[key]?.rows || [];}
function available(data,key){return !!data.reports?.[key];}
function rangePanel(data,key,title){const p=panel(title);if(!available(data,key)){p.append(el('p','Report unavailable.'));return p;}const row=reportRows(data,key)[0]||{};const grid=el('div',undefined,'ga-kpis');for(const [field,label] of [['activeUsers','Active users'],['newUsers','New users'],['sessions','Sessions'],['screenPageViews','Page views']]){const item=el('div',undefined,'ga-kpi');item.append(el('strong',number(row[field])),el('span',label));grid.append(item);}p.append(grid);return p;}
function readableDate(s){return /^\d{8}$/.test(s||'')?s.slice(4,6)+'/'+s.slice(6,8):s||'';}
function render(data,target){
  const grid=el('div',undefined,'ga-grid');
  grid.append(rangePanel(data,'summary7','Last 7 completed days'),rangePanel(data,'summary30','Last 30 completed days'));
  const trend=panel('Daily page views — '+data.days+' days',true);
  const rows=reportRows(data,'trend');
  if(rows.length){const chart=el('div',undefined,'ga-trend');chart.setAttribute('aria-hidden','true');const max=Math.max(1,...rows.map(r=>r.screenPageViews));for(const row of rows){const bar=el('div',undefined,'ga-bar');bar.style.height=Math.max(2,100*row.screenPageViews/max)+'%';bar.title=readableDate(row.date)+': '+number(row.screenPageViews)+' views';chart.append(bar);}const labels=el('div',undefined,'ga-trend-label');labels.append(el('span',readableDate(rows[0].date)),el('span',readableDate(rows.at(-1).date)));trend.append(chart,labels,el('p','Peak daily views: '+number(Math.max(...rows.map(r=>r.screenPageViews))),'ga-note'));}else trend.append(el('p',available(data,'trend')?'No page views recorded.':'Report unavailable.'));
  grid.append(trend);
  for(const [key,title,dim,metric] of [['devices','Device usage','deviceCategory','activeUsers'],['audience','New vs. returning users','newVsReturning','activeUsers'],['pages','Most visited pages','pagePath','screenPageViews']]){
    const p=panel(title);const records=reportRows(data,key);for(const r of records) line(p,r[dim]||'(not set)',number(r[metric]));if(!records.length)p.append(el('p',available(data,key)?'No data recorded.':'Report unavailable.'));if(key==='audience'||key==='devices')p.append(el('p','User counts may overlap across categories.','ga-note'));grid.append(p);
  }
  const actions=panel('Trainer actions — '+data.days+' days');
  if(available(data,'events')){const map=new Map(reportRows(data,'events').map(r=>[r.eventName,r.eventCount]));for(const [event,label] of events)line(actions,label,map.has(event)?number(map.get(event)):'—');actions.append(el('p','— means no matching event was returned. Clicks and saves are not necessarily unique people or completed registrations.','ga-note'));}else actions.append(el('p','Event report unavailable.'));
  grid.append(actions);
  target.replaceChildren(grid);
}
if(root){
  document.head.append(style);
  const heading=el('h2','📊 Website Analytics');const note=el('p','Google Analytics 4 • Read-only • Completed days, through yesterday.','ga-note');
  const controls=el('div',undefined,'ga-controls');const label=el('label','Detail period');label.htmlFor='ga-period';const period=el('select');period.id='ga-period';for(const d of [7,30]){const option=el('option',d+' days');option.value=String(d);period.append(option);}period.value='30';
  const button=el('button','Load Analytics','btn-orange');button.type='button';button.disabled=true;
  const status=el('p','Sign in to load analytics.','ga-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');const results=el('div');controls.append(label,period,button);root.replaceChildren(heading,note,controls,status,results);
  let busy=false, generation=0;
  onAuthStateChanged(auth,user=>{generation++;busy=false;button.disabled=!user;period.disabled=!user;button.textContent='Load Analytics';status.textContent=user?'Select a period and load your analytics.':'Sign in to load analytics.';results.replaceChildren();});
  button.addEventListener('click',async()=>{
    if(busy||!auth.currentUser)return;busy=true;const run=++generation;button.disabled=true;period.disabled=true;status.textContent='Loading analytics…';results.replaceChildren();
    try{
      if(WORKER_URL.includes('REPLACE-WITH'))throw new Error('Set the Analytics Worker URL in adminAnalytics.js first.');
      const token=await auth.currentUser.getIdToken();const response=await fetch(WORKER_URL.replace(/\/$/,'')+'/report?days='+period.value,{method:'POST',headers:{Authorization:'Bearer '+token}});const data=await response.json();if(!response.ok)throw new Error(data.error||'Analytics request failed.');if(run!==generation)return;render(data,results);const limited=Object.values(data.reports||{}).some(r=>r.limited);status.textContent='Updated '+new Date(data.updatedAt).toLocaleString()+(data.unavailable?.length?' • Some reports unavailable.':'')+(limited?' • Google applied privacy thresholds or other reporting limits.':'')+' • GA4 processing can be delayed.';button.textContent='Refresh Analytics';
    }catch(e){if(run===generation)status.textContent=e.message||'Unable to load analytics.';}finally{if(run===generation){busy=false;button.disabled=!auth.currentUser;period.disabled=!auth.currentUser;}}
  });
}
