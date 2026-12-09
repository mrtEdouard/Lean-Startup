const KEY="lyftu-mvp-v2";
const sports={football:{label:"Football",short:"FOOT",metrics:[["goals","Buts"],["assists","Passes décisives"]]},rugby:{label:"Rugby",short:"RUG",metrics:[["tries","Essais"],["conversions","Transformations"]]},running:{label:"Course",short:"RUN",metrics:[["distance","Distance (km)"],["elevation","Dénivelé (m)"]]},strength:{label:"Musculation",short:"MUSC",metrics:[["sets","Séries réalisées"],["exercises","Exercices"]]},tennis:{label:"Tennis",short:"TEN",metrics:[["setsWon","Sets gagnés"],["setsLost","Sets perdus"]]},other:{label:"Autre",short:"SPORT",metrics:[]}};
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
let state=load(),filter="all",toastTimer;

function load(){try{return JSON.parse(localStorage.getItem(KEY))||{profile:null,activities:[]}}catch{return{profile:null,activities:[]}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state))}
function iso(offset=0){const d=new Date();d.setDate(d.getDate()+offset);return d.toISOString().slice(0,10)}
function dateLabel(value){return new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"short"}).format(new Date(value+"T12:00:00"))}
function safe(value){const d=document.createElement("div");d.textContent=value;return d.innerHTML}
function id(){return crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)}

function seed(sport){const metrics={football:{goals:1,assists:1},rugby:{tries:1,conversions:0},running:{distance:6.4,elevation:80},strength:{sets:14,exercises:5},tennis:{setsWon:2,setsLost:1},other:{}};return[
  {id:id(),date:iso(-1),sport,duration:52,intensity:7,metrics:metrics[sport],note:"Bonnes sensations."},
  {id:id(),date:iso(-4),sport,duration:38,intensity:5,metrics:{},note:"Séance de reprise."}
]}

function demoState(){return{
  profile:{name:"Camille",sports:["football","running","strength"],goal:"Reprendre progressivement",frequency:4},
  activities:[
    {id:id(),date:iso(-1),sport:"football",duration:70,intensity:7,metrics:{goals:2,assists:1},note:"Bon rythme, aucune gêne sur les changements d'appui."},
    {id:id(),date:iso(-2),sport:"strength",duration:42,intensity:6,metrics:{sets:16,exercises:5},note:"Séance complète."},
    {id:id(),date:iso(-4),sport:"running",duration:34,intensity:5,metrics:{distance:5.8,elevation:62},note:"Allure facile et régulière."},
    {id:id(),date:iso(-6),sport:"football",duration:55,intensity:6,metrics:{goals:1,assists:0},note:"Reprise avec le groupe."},
    {id:id(),date:iso(-9),sport:"strength",duration:38,intensity:5,metrics:{sets:12,exercises:4},note:"Travail de stabilité."}
  ]
}}

$("#onboarding-form").addEventListener("submit",event=>{event.preventDefault();const selected=$$("#sport-choices input:checked").map(i=>i.value);if(!selected.length){$("#sport-error").textContent="Choisissez au moins un sport.";return}state.profile={name:$("#name").value.trim(),sports:selected,goal:$("#goal").value,frequency:Number($("#frequency").value)};state.activities=seed(selected[0]);save();showApp()});

function showApp(){$("#onboarding").hidden=true;$("#app").hidden=false;render()}
function go(view){$$('.view').forEach(v=>v.classList.toggle("active",v.id===view));$$('[data-view]').forEach(b=>b.classList.toggle("active",b.dataset.view===view));scrollTo({top:0,behavior:"smooth"})}
$$('[data-view]').forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));$$('[data-go]').forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#app-menu-toggle").addEventListener("click",()=>{const menu=$("#app-nav-links"),open=menu.classList.toggle("is-open");$("#app-menu-toggle").setAttribute("aria-expanded",String(open))});
$$('.app-nav-link').forEach(button=>button.addEventListener("click",()=>{$("#app-nav-links").classList.remove("is-open");$("#app-menu-toggle").setAttribute("aria-expanded","false")}));

function weekActivities(){const start=new Date();start.setDate(start.getDate()-6);start.setHours(0,0,0,0);return state.activities.filter(a=>new Date(a.date+"T12:00:00")>=start)}
function render(){const p=state.profile;$("#hello-name").textContent=p.name;$("#hello-goal").textContent="Objectif : "+p.goal;$("#current-week").textContent=weekLabel();$("#summary-name").textContent=p.name;$("#summary-goal").textContent=p.goal;$("#summary-sports").textContent=p.sports.map(s=>sports[s].label).join(", ");renderStats();renderChart();renderActivities();renderFilters();prepareForm()}
function weekLabel(){const start=new Date(),end=new Date();start.setDate(start.getDate()-((start.getDay()+6)%7));end.setDate(start.getDate()+6);const day=new Intl.DateTimeFormat("fr-FR",{day:"numeric"}).format(start),finish=new Intl.DateTimeFormat("fr-FR",{day:"numeric",month:"short"}).format(end);return `${day}–${finish}`}
function renderStats(){const list=weekActivities(),minutes=list.reduce((n,a)=>n+a.duration,0),load=list.reduce((n,a)=>n+a.duration*a.intensity,0),target=state.profile.frequency;$("#sessions").textContent=list.length;$("#target").textContent="objectif : "+target;$("#duration").textContent=minutes+" min";$("#regularity").textContent=Math.min(100,Math.round(list.length/target*100))+"%";$("#load").textContent=load}
function renderChart(){const format=new Intl.DateTimeFormat("fr-FR",{weekday:"short"}),days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const day=d.toISOString().slice(0,10);return{label:format.format(d).replace(".",""),value:state.activities.filter(a=>a.date===day).reduce((n,a)=>n+a.duration,0)}}),max=Math.max(60,...days.map(d=>d.value));$("#chart").innerHTML=days.map(d=>`<div class="chart-day" title="${d.value} minutes"><div class="chart-bar" style="height:${Math.max(2,d.value/max*100)}%"></div><span>${d.label}</span></div>`).join("")}
function metricText(a){return sports[a.sport].metrics.filter(([k])=>a.metrics?.[k]!==undefined&&a.metrics[k]!=="").map(([k,l])=>`${a.metrics[k]} ${l.toLowerCase()}`).join(" · ")}
function row(a,detailed=false){const metric=metricText(a),note=detailed&&a.note?` · ${safe(a.note)}`:"";return`<article class="activity-row"><div class="activity-icon">${sports[a.sport].short}</div><div><h3>${sports[a.sport].label}</h3><p><time>${dateLabel(a.date)}</time>${metric?" · "+metric:""}${note}</p></div><div class="numbers"><div><span>DURÉE</span><strong>${a.duration} min</strong></div><div><span>INTENSITÉ</span><strong>${a.intensity}/10</strong></div></div></article>`}
function renderActivities(){const sorted=[...state.activities].sort((a,b)=>b.date.localeCompare(a.date));$("#recent").innerHTML=sorted.length?sorted.slice(0,3).map(a=>row(a)).join(""):'<p class="empty">Aucune activité.</p>';const shown=filter==="all"?sorted:sorted.filter(a=>a.sport===filter);$("#all-activities").innerHTML=shown.length?shown.map(a=>row(a,true)).join(""):'<p class="empty">Aucune activité pour ce filtre.</p>'}
function renderFilters(){const options=[["all","Toutes"],...state.profile.sports.map(s=>[s,sports[s].label])];$("#filters").innerHTML=options.map(([k,l])=>`<button class="filter ${filter===k?"active":""}" data-filter="${k}">${l}</button>`).join("");$$('[data-filter]').forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;renderFilters();renderActivities()}))}

function prepareForm(){$("#activity-sport").innerHTML=state.profile.sports.map(s=>`<option value="${s}">${sports[s].label}</option>`).join("");$("#activity-date").value=iso();renderMetrics()}
function renderMetrics(){const sport=sports[$("#activity-sport").value];$("#sport-metrics").innerHTML=sport.metrics.map(([k,l])=>`<label class="field"><span>${l}</span><input type="number" min="0" step="${k==="distance"?".1":"1"}" value="0" data-metric="${k}"></label>`).join("")}
function openDialog(){prepareForm();$("#activity-dialog").showModal()}
$$('.add').forEach(b=>b.addEventListener("click",openDialog));$$('.close').forEach(b=>b.addEventListener("click",()=>$("#activity-dialog").close()));$("#activity-sport").addEventListener("change",renderMetrics);$("#intensity").addEventListener("input",e=>$("#intensity-value").value=e.target.value);
$("#activity-form").addEventListener("submit",event=>{event.preventDefault();const metrics={};$$('[data-metric]').forEach(i=>metrics[i.dataset.metric]=Number(i.value));state.activities.push({id:id(),sport:$("#activity-sport").value,date:$("#activity-date").value,duration:Number($("#activity-duration").value),intensity:Number($("#intensity").value),metrics,note:$("#note").value.trim()});save();$("#activity-dialog").close();event.target.reset();render();notify("Activité enregistrée.")});
function notify(text){const toast=$("#toast");toast.textContent=text;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
$("#start-session").addEventListener("click",()=>notify("Le lecteur de séance arrive dans l’itération 2."));
$("#reset").addEventListener("click",()=>{if(confirm("Réinitialiser toutes les données de démonstration ?")){localStorage.removeItem(KEY);location.reload()}});

if(!state.profile){state=demoState();save()}
showApp();
