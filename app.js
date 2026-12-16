(()=>{
const c=window.KLARPLAN_CONFIG||{},ok=c.supabaseUrl&&c.supabaseAnonKey,$=id=>document.getElementById(id);
let db,user,tasks=[],beers=[],reviews=[],ideas=[],daily=[],editingId=null;
const msg=(id,s)=>$(id).textContent=s||"",esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),empty=s=>`<div class="empty">${s}</div>`;
const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const req=async p=>{let{data,error}=await p;if(error)throw error;return data};
const add=(t,r)=>req(db.from(t).insert({...r,user_id:user.id}).select().single());
async function load(){[tasks,beers,reviews,ideas,daily]=await Promise.all([req(db.from("kp_tasks").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_beers").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_reviews").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_ideas").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_daily").select("*").order("entry_date",{ascending:false}).limit(500))]);render()}
const isImportant=x=>String(x.priority||"").toLowerCase()==="wichtig"||String(x.priority||"").toLowerCase()==="p1";
const dailyTarget=d=>{const w=new Date(d+"T12:00:00").getDay();return w===0||w===6?5:3};
const taskCard=x=>`<article class="item task-item ${isImportant(x)?"important":""}"><input class="check" type="checkbox" data-check="${x.id}" ${x.completed?"checked":""} aria-label="Aufgabe abschliessen"><div class="item-main"><div class="item-title">${esc(x.title)}</div><div class="meta">${Number(x.minutes||0)} min · ${isImportant(x)?'<span class="priority-tag">Wichtig</span>':'Unwichtig'} · ${x.due_date?`Enddatum: ${esc(x.due_date)}`:"Kein Enddatum"}</div>${editingId===x.id?editForm(x):""}</div>${editingId===x.id?"":`<div class="item-actions"><button class="secondary" data-edit-task="${x.id}">Bearbeiten</button><button class="secondary" data-del-task="${x.id}">Löschen</button></div>`}</article>`;
function editForm(x){return `<form class="edit-task-form" data-edit-form="${x.id}"><label>Aufgabe<input name="title" required value="${esc(x.title)}"></label><div class="edit-fields"><label>Wichtigkeit<select name="priority"><option value="Wichtig" ${isImportant(x)?"selected":""}>Wichtig</option><option value="Unwichtig" ${!isImportant(x)?"selected":""}>Unwichtig</option></select></label><label>Zeitaufwand (Minuten)<input name="minutes" type="number" min="1" required value="${Number(x.minutes||1)}"></label><label>Endtermin<input name="due_date" type="date" value="${esc(x.due_date||"")}"></label></div><div class="item-actions"><button type="submit">Speichern</button><button type="button" class="secondary" data-cancel-edit>Abbrechen</button></div></form>`}

function buildBrewery(){
 const root=$("view-brewery");
 if(!root || root.dataset.rebuilt==="1") return;
 root.dataset.rebuilt="1";
 root.innerHTML=`<div class="brewery-layout">
  <aside class="brewery-sidebar">
   <button type="button" class="brew-nav active" data-brew-view="create">＋ <span>Rezept erstellen</span></button>
   <button type="button" class="brew-nav" data-brew-view="planned">◷ <span>Sud geplant</span></button>
   <button type="button" class="brew-nav" data-brew-view="aging">◉ <span>In Reifung</span></button>
   <button type="button" class="brew-nav" data-brew-view="brewed">✓ <span>Bier gebraut</span></button>
  </aside>
  <div class="brewery-content">
   <section class="brew-panel" id="brew-panel-create">
    <div class="heading"><div><div class="eyebrow">BRAUEREI</div><h2>Rezept erstellen</h2></div></div>
    <form id="beer-form" class="recipe-form">
     <section class="recipe-section"><h3>Rezept und Bierstil</h3><div class="recipe-two"><label>Rezeptname<input name="beerName" required placeholder="z. B. Sommergold"></label><label>Bierstil<input name="beerStyle" required placeholder="z. B. Helles, IPA, Amber Ale"></label><label>Alkoholgehalt (optional, % vol)<input name="alcohol" type="number" min="0" max="25" step="0.1" placeholder="z. B. 5.2"></label></div></section>
     <section class="recipe-section"><h3>Zutaten</h3>
      ${ingredientRows("Malz","malz","Sorte","Menge (kg)","0.1")}
      ${ingredientRows("Hopfen","hopfen","Sorte","Menge (g)","1")}
      ${ingredientRows("Hefe","hefe","Hefe","Menge (g)","1")}
      ${ingredientRows("Weitere Zutaten","weitere","Zutat","Menge","1")}
     </section>
     <section class="recipe-section"><h3>Im Sudhaus</h3>
      <label>Einmaischtemperatur (°C)<input name="mashInTemp" type="number" step="0.1" placeholder="z. B. 52"></label>
      <h4>Rasten</h4><div class="recipe-rows">${Array.from({length:5},(_,i)=>`<div class="recipe-row"><span class="row-index">${i+1}</span><label>Rastdauer (Min.)<input data-rest="time" type="number" min="0" placeholder="Minuten"></label><label>Temperatur (°C)<input data-rest="temp" type="number" step="0.1" placeholder="°C"></label></div>`).join("")}</div>
      <h4>Hopfenkochen</h4><div class="recipe-rows">${Array.from({length:5},(_,i)=>`<div class="recipe-row"><span class="row-index">${i+1}</span><label>Hopfensorte<input data-boil="name" placeholder="Hopfen"></label><label>Kochzeit (Min.)<input data-boil="time" type="number" min="0" placeholder="Minuten"></label></div>`).join("")}</div>
      <label>Anstellwürze (°Plato)<input name="wortPlato" type="number" step="0.1" placeholder="°Plato"></label>
     </section>
     <section class="recipe-section"><h3>Gärführung</h3><div class="recipe-rows">${Array.from({length:5},(_,i)=>`<div class="recipe-row"><span class="row-index">${i+1}</span><label>Gärschritt / Beschreibung<input data-ferment="name" placeholder="z. B. Hauptgärung"></label><label>Dauer<input data-ferment="time" placeholder="z. B. 7 Tage"></label><label>Temperatur (°C)<input data-ferment="temp" type="number" step="0.1" placeholder="°C"></label></div>`).join("")}</div></section>
     <section class="recipe-section"><h3>Abfüllung</h3><div class="recipe-two"><label>Plato vor Abfüllung<input name="bottlingPlato" type="number" step="0.1" placeholder="°Plato"></label><label>Zuckermenge für Flaschengärung (g)<input name="bottleSugar" type="number" step="0.1" placeholder="Gramm"></label></div></section>
     <section class="recipe-section"><h3>Gärung und Reifung</h3><div class="recipe-two">
      <div class="recipe-subsection"><h4>Flaschengärung</h4><label>Dauer<input name="bottleDuration" placeholder="z. B. 2 Wochen"></label><label>Temperatur (°C)<input name="bottleTemp" type="number" step="0.1" placeholder="°C"></label></div>
      <div class="recipe-subsection"><h4>Reifung</h4><label>Dauer<input name="agingDuration" placeholder="z. B. 3 Monate"></label><label>Temperatur (°C)<input name="agingTemp" type="number" step="0.1" placeholder="°C"></label></div>
     </div></section>
     <section class="recipe-section"><h3>Degustation</h3><div class="tasting-grid">
      ${["Aussehen","Schaum","Geruch","Geschmack","Mundgefühl"].map((x,i)=>`<label>${x}<textarea data-tasting="${i}" rows="2" placeholder="Deine Eindrücke zu ${x.toLowerCase()} ..."></textarea></label>`).join("")}
     </div></section>
     <div class="recipe-submit"><button type="submit">Rezept speichern</button><span class="message" id="brew-message"></span></div>
    </form>
   </section>
   <section class="brew-panel" id="brew-panel-planned" hidden><div class="eyebrow">BRAUEREI</div><h2>Sud geplant</h2><div id="beer-list-planned" class="stack"></div></section>
   <section class="brew-panel" id="brew-panel-aging" hidden><div class="eyebrow">BRAUEREI</div><h2>In Reifung</h2><div id="beer-list-aging" class="stack"></div></section>
   <section class="brew-panel" id="brew-panel-brewed" hidden><div class="eyebrow">BRAUEREI</div><h2>Bier gebraut</h2><div id="beer-list-brewed" class="stack"></div>
    <div class="panel review-panel"><h3>Degustation bewerten</h3><form id="review-form" class="recipe-two"><label>Bier<select id="review-beer" required></select></label><label>Bewertung (1–10)<input id="review-score" type="number" min="1" max="10" required></label><label class="wide">Notizen<textarea id="review-notes"></textarea></label><div><button type="submit">Bewertung speichern</button></div></form><h3>Verkostungen</h3><div id="review-list" class="stack"></div></div>
   </section>
  </div>
 </div>`;
 function ingredientRows(title,kind,nameLabel,amountLabel,step){
  return `<h4>${title}</h4><div class="recipe-rows">${Array.from({length:5},(_,i)=>`<div class="recipe-row ingredient-row"><span class="row-index">${i+1}</span><label>${nameLabel}<input data-ingredient="${kind}" data-field="name" placeholder="${nameLabel}"></label><label>${amountLabel}<input data-ingredient="${kind}" data-field="amount" type="number" min="0" step="${step}" placeholder="${amountLabel}"></label></div>`).join("")}</div>`;
 }
 document.querySelectorAll("[data-brew-view]").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("[data-brew-view]").forEach(x=>x.classList.toggle("active",x===b));
  document.querySelectorAll(".brew-panel").forEach(x=>x.hidden=x.id!=="brew-panel-"+b.dataset.brewView);
 });
 $("beer-form").onsubmit=async e=>{
  e.preventDefault();
  const f=e.currentTarget, val=n=>f.elements[n]?.value?.trim()||"";
  const rows=(selector,attrs)=>[...f.querySelectorAll(selector)].reduce((out,el)=>{
   const row=el.closest(".recipe-row");let item=out.find(x=>x._row===row);
   if(!item){item={_row:row};out.push(item)} item[el.dataset.field||el.dataset[attrs]]=el.value.trim();return out;
  },[]).map(({_row,...x})=>x).filter(x=>Object.values(x).some(v=>v!==""));
  const ingredients={};
  ["malz","hopfen","hefe","weitere"].forEach(k=>{
   ingredients[k]=[...f.querySelectorAll(`[data-ingredient="${k}"]`)].reduce((out,el)=>{
    const row=el.closest(".recipe-row");let item=out.find(x=>x._row===row);
    if(!item){item={_row:row};out.push(item)}item[el.dataset.field]=el.value.trim();return out;
   },[]).map(({_row,...x})=>x).filter(x=>x.name||x.amount);
  });
  const recipe={recipe:true,ingredients,mashInTemp:val("mashInTemp"),
   rests:[...f.querySelectorAll("[data-rest='time']")].map((el,i)=>({time:el.value,temp:f.querySelectorAll("[data-rest='temp']")[i].value})).filter(x=>x.time||x.temp),
   boil:[...f.querySelectorAll("[data-boil='name']")].map((el,i)=>({name:el.value,time:f.querySelectorAll("[data-boil='time']")[i].value})).filter(x=>x.name||x.time),
   wortPlato:val("wortPlato"),
   fermentation:[...f.querySelectorAll("[data-ferment='name']")].map((el,i)=>({name:el.value,time:f.querySelectorAll("[data-ferment='time']")[i].value,temp:f.querySelectorAll("[data-ferment='temp']")[i].value})).filter(x=>x.name||x.time||x.temp),
   bottlingPlato:val("bottlingPlato"),bottleSugar:val("bottleSugar"),
   bottleConditioning:{duration:val("bottleDuration"),temp:val("bottleTemp")},aging:{duration:val("agingDuration"),temp:val("agingTemp")},
   tasting:["Aussehen","Schaum","Geruch","Geschmack","Mundgefühl"].map((label,i)=>({label,note:f.querySelector(`[data-tasting="${i}"]`).value.trim()}))
  };
  try{await add("kp_beers",{name:val("beerName"),style:val("beerStyle"),status:"Sud geplant",alcohol:val("alcohol")||null,notes:JSON.stringify(recipe)});f.reset();msg("brew-message","Rezept gespeichert.");await load();document.querySelector('[data-brew-view="planned"]').click()}
  catch(x){msg("brew-message",x.message)}
 };
}
function parseRecipe(b){try{const x=JSON.parse(b.notes||"");return x&&x.recipe===true?x:null}catch(_){return null}}
function beerCard(b){
 const recipe=parseRecipe(b),next=b.status==="Sud geplant"?"In Reifung":b.status==="In Reifung"?"Bier gebraut":null;
 let details=recipe?`<details class="recipe-details"><summary>Rezeptdetails anzeigen</summary>
  <div class="recipe-detail-grid"><div><b>Zutaten</b><p>${Object.entries(recipe.ingredients||{}).map(([k,arr])=>`${esc(k)}: ${(arr||[]).map(x=>`${esc(x.name)} ${esc(x.amount)}`).join(", ")||"–"}`).join("<br>")}</p></div>
  <div><b>Sudhaus</b><p>Einmaischen: ${esc(recipe.mashInTemp||"–")} °C · Anstellwürze: ${esc(recipe.wortPlato||"–")} °P</p></div>
  <div><b>Gärung und Reifung</b><p>Flaschengärung: ${esc(recipe.bottleConditioning?.duration||"–")} / ${esc(recipe.bottleConditioning?.temp||"–")} °C<br>Reifung: ${esc(recipe.aging?.duration||"–")} / ${esc(recipe.aging?.temp||"–")} °C</p></div>
  <div><b>Degustation</b><p>${(recipe.tasting||[]).map(x=>`${esc(x.label)}: ${esc(x.note||"–")}`).join("<br>")}</p></div></div></details>`:b.notes?`<p>${esc(b.notes)}</p>`:"";
 return `<article class="item beer-item"><div class="item-main"><b>${esc(b.name)}</b><div class="meta">${esc(b.style)} ${b.alcohol?`· ${esc(b.alcohol)}% vol`:""}</div>${details}</div><div class="beer-actions">${next?`<button type="button" class="secondary" data-beer-next="${b.id}">${next==="In Reifung"?"Als in Reifung markieren":"Als gebraut markieren"}</button>`:""}<button type="button" class="secondary" data-del-beer="${b.id}">Löschen</button></div></article>`;
}

function render(){
 const completedToday=tasks.filter(x=>x.completed&&String(x.updated_at||"").slice(0,10)===today()),mins=completedToday.reduce((n,x)=>n+Number(x.minutes||0),0),targetToday=dailyTarget(today());
 $("task-count").textContent=`${completedToday.length} / ${targetToday}`;$ ("minutes-count").textContent=`${mins} min gesamt`;
 $("task-meter").style.width=Math.min(100,completedToday.length/targetToday*100)+"%";$("minutes-meter").style.width="0%";
 const open=tasks.filter(x=>!x.completed).sort((a,b)=>{const priority=Number(isImportant(b))-Number(isImportant(a));if(priority)return priority;if(a.due_date&&b.due_date&&a.due_date!==b.due_date)return b.due_date.localeCompare(a.due_date);if(a.due_date&&!b.due_date)return -1;if(!a.due_date&&b.due_date)return 1;return String(a.created_at||"").localeCompare(String(b.created_at||""))});
 $("task-list").innerHTML=open.map(taskCard).join("")||empty("Keine offenen Aufgaben. Gut gemacht!");
 const done=tasks.filter(x=>x.completed).sort((a,b)=>String(b.updated_at||"").localeCompare(String(a.updated_at||"")));
 $("done-list").innerHTML=done.map(x=>`<article class="item done-task-item"><div class="item-main"><div class="item-title">${esc(x.title)}</div><div class="meta">Abgeschlossen: ${x.updated_at?new Date(x.updated_at).toLocaleDateString("de-CH"):"Datum unbekannt"} · ${Number(x.minutes||0)} min ${isImportant(x)?"· Wichtig":""}</div></div><button class="secondary" data-del-done-task="${x.id}">Löschen</button></article>`).join("")||empty("Noch keine abgeschlossenen Aufgaben.");
 document.querySelectorAll("[data-check]").forEach(e=>e.onchange=async()=>{try{await req(db.from("kp_tasks").update({completed:e.checked,updated_at:new Date().toISOString()}).eq("id",e.dataset.check));await load()}catch(x){msg("app-message",x.message)}});
 document.querySelectorAll("[data-del-task]").forEach(e=>e.onclick=async()=>{if(!confirm("Diese Aufgabe endgültig löschen?"))return;try{await req(db.from("kp_tasks").delete().eq("id",e.dataset.delTask));await load()}catch(x){msg("app-message",x.message)}});
 document.querySelectorAll("[data-del-done-task]").forEach(e=>e.onclick=async()=>{if(!confirm("Diese abgeschlossene Aufgabe endgültig löschen? Sie wird danach auch aus der Analyse entfernt."))return;try{await req(db.from("kp_tasks").delete().eq("id",e.dataset.delDoneTask));await load()}catch(x){msg("app-message",x.message)}});
 document.querySelectorAll("[data-edit-task]").forEach(e=>e.onclick=()=>{editingId=e.dataset.editTask;render()});document.querySelectorAll("[data-cancel-edit]").forEach(e=>e.onclick=()=>{editingId=null;render()});
 document.querySelectorAll("[data-edit-form]").forEach(f=>f.onsubmit=async e=>{e.preventDefault();let fd=new FormData(f),id=f.dataset.editForm;try{await req(db.from("kp_tasks").update({title:fd.get("title"),priority:fd.get("priority"),minutes:Number(fd.get("minutes")),due_date:fd.get("due_date")||null}).eq("id",id));editingId=null;await load()}catch(x){msg("app-message",x.message)}});
 const normalized=beers.map(b=>({...b,status:({"Geplant":"Sud geplant","In Gärung":"In Reifung","Abgefüllt":"Bier gebraut","Fertig":"Bier gebraut"}[b.status]||b.status)}));
 $("beer-list-planned").innerHTML=normalized.filter(b=>b.status==="Sud geplant"||!["In Reifung","Bier gebraut"].includes(b.status)).map(beerCard).join("")||empty("Noch keine geplanten Sude.");
 $("beer-list-aging").innerHTML=normalized.filter(b=>b.status==="In Reifung").map(beerCard).join("")||empty("Aktuell keine Biere in Reifung.");
 $("beer-list-brewed").innerHTML=normalized.filter(b=>b.status==="Bier gebraut").map(beerCard).join("")||empty("Noch keine gebrauten Biere.");
 $("review-beer").innerHTML=beers.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join("");$("review-list").innerHTML=reviews.map(r=>`<article class="item"><div class="item-main"><b>${esc(beers.find(b=>b.id===r.beer_id)?.name||"Bier")} · ${r.score}/10</b><div class="meta">${esc(r.notes)}</div></div></article>`).join("")||empty("Noch keine Verkostungen.");
 document.querySelectorAll("[data-del-beer]").forEach(e=>e.onclick=async()=>{if(!confirm("Dieses Bier endgültig löschen?"))return;try{await req(db.from("kp_beers").delete().eq("id",e.dataset.delBeer));await load()}catch(x){msg("app-message",x.message)}});
 document.querySelectorAll("[data-beer-next]").forEach(e=>e.onclick=async()=>{const b=beers.find(x=>String(x.id)===String(e.dataset.beerNext));if(!b)return;const status=b.status==="Sud geplant"||b.status==="In Gärung"?"In Reifung":"Bier gebraut";try{await req(db.from("kp_beers").update({status}).eq("id",b.id));await load()}catch(x){msg("app-message",x.message)}});
 $("idea-list").innerHTML=ideas.map(i=>`<article class="item"><div class="item-main"><b>${esc(i.title)}</b><div class="meta">${esc(i.notes)}</div></div><button class="secondary" data-del-idea="${i.id}">Löschen</button></article>`).join("")||empty("Noch keine Ideen.");document.querySelectorAll("[data-del-idea]").forEach(e=>e.onclick=async()=>{try{await req(db.from("kp_ideas").delete().eq("id",e.dataset.delIdea));await load()}catch(x){msg("app-message",x.message)}});
 $("total-reviews").textContent=reviews.length;$("progress-total-tasks").textContent=done.length;$("progress-total-minutes").textContent=done.reduce((n,x)=>n+Number(x.minutes||0),0)+" min";
 ["total-tasks","total-minutes"].forEach(id=>{const el=$(id);if(el){const card=el.closest(".panel")||el.parentElement;if(card)card.hidden=true;}});
 const openPanel=$("task-panel-open"),stats=openPanel?.querySelector(":scope > .stats"),openHeading=openPanel?[...openPanel.querySelectorAll("h3")].find(h=>h.textContent.trim()==="Offene Aufgaben"):null;if(stats&&openHeading)openPanel.insertBefore(stats,openHeading);
 const days=Array.from({length:14},(_,i)=>{let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-13+i);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`});
 $("weekly-progress").innerHTML=`<div class="chart" role="img" aria-label="Anzahl erledigter Aufgaben der letzten 14 Tage; grün bei erreichtem Tagesziel">${days.map(d=>{let day=tasks.filter(t=>t.completed&&String(t.updated_at||"").slice(0,10)===d),target=dailyTarget(d),hit=day.length>=target;return `<div class="chart-day"><div class="chart-bar-wrap"><div class="chart-bar ${hit?"reached":"missed"}" style="height:${Math.min(100,day.length/5*100)}%" title="${day.length} erledigte Aufgaben · Ziel ${target}"></div></div><b>${hit?"Ziel erreicht":""}</b><span>${d.slice(5)}</span><small>${day.length} Aufg.</small></div>`}).join("")}</div><div class="chart-legend"><span><i class="legend-bar"></i> Erledigte Aufgaben</span></div>`;$("progress-weekly").innerHTML=days.map(d=>{let day=tasks.filter(t=>t.completed&&String(t.updated_at||"").slice(0,10)===d),m=day.reduce((n,t)=>n+Number(t.minutes||0),0);return `<div class="item"><span class="item-main">${d}</span><b>${day.length} Aufgaben · ${m} min</b></div>`}).join("");
 $("today-label").textContent=new Date().toLocaleDateString("de-CH",{weekday:"long",day:"2-digit",month:"long"});
}
async function dailyLoad(){let x=daily.find(r=>r.entry_date===$("daily-date").value);for(let i=1;i<=5;i++)$("daily-"+i).value=x?.["answer"+i]||""}
async function enter(){$("login").hidden=true;$ ("workspace").hidden=false;$ ("daily-date").value=today();try{await load();await dailyLoad()}catch(e){msg("app-message",e.message)}}
function init(){if(!ok){msg("auth-message","Bitte Supabase URL und öffentlichen Key in config.js eintragen.");return}if(!window.supabase){msg("auth-message","Supabase konnte nicht geladen werden.");return}db=window.supabase.createClient(c.supabaseUrl,c.supabaseAnonKey);db.auth.getSession().then(({data})=>{if(data.session){user=data.session.user;enter()}});db.auth.onAuthStateChange((_e,s)=>{if(s){user=s.user;enter()}else{$("workspace").hidden=true;$("login").hidden=false}})}
 buildBrewery();
 $("auth-form").onsubmit=async e=>{e.preventDefault();if(!ok)return init();let{data,error}=await db.auth.signInWithPassword({email:$ ("email").value,password:$ ("password").value});if(error)msg("auth-message",error.message);else{user=data.user;enter()}};
 $("signup").onclick=async()=>{if(!ok)return init();let{error}=await db.auth.signUp({email:$ ("email").value,password:$ ("password").value});msg("auth-message",error?.message||"Konto erstellt. Falls nötig, E-Mail bestätigen und danach anmelden.")};$("logout").onclick=()=>db.auth.signOut();
 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.hidden=x.id!=="view-"+b.dataset.view)});
 document.querySelectorAll("[data-task-view]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-task-view]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".task-panel").forEach(x=>x.hidden=x.id!=="task-panel-"+b.dataset.taskView)});
 $("task-form").onsubmit=async e=>{e.preventDefault();try{await add("kp_tasks",{title:$ ("task-title").value,minutes:+$ ("task-minutes").value,priority:$ ("task-priority").value,due_date:$ ("task-due").value||null,completed:false});e.target.reset();$ ("task-minutes").value=30;await load();document.querySelector('[data-task-view="open"]').click()}catch(x){msg("app-message",x.message)}};
 
 $("review-form").onsubmit=async e=>{e.preventDefault();try{await add("kp_reviews",{beer_id:+$ ("review-beer").value,score:+$ ("review-score").value,notes:$ ("review-notes").value});e.target.reset();await load()}catch(x){msg("app-message",x.message)}};
 $("daily-date").onchange=dailyLoad;$("daily-form").onsubmit=async e=>{e.preventDefault();try{let r={user_id:user.id,entry_date:$ ("daily-date").value};for(let i=1;i<=5;i++)r["answer"+i]=$ ("daily-"+i).value;let{error}=await db.from("kp_daily").upsert(r,{onConflict:"user_id,entry_date"});if(error)throw error;await load();msg("daily-message","Tagesabschluss gespeichert.")}catch(x){msg("daily-message",x.message)}};
 $("export-csv").onclick=()=>{let rows=[["Datum","Erreicht","Gelernt","Verbessert","Zeit verschwendet","Morgen besser machen"],...daily.map(x=>[x.entry_date,...[1,2,3,4,5].map(i=>x["answer"+i]||"")])],csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="klarplan-tagesabschluesse.csv";a.click();URL.revokeObjectURL(a.href)};
 $("idea-form").onsubmit=async e=>{e.preventDefault();try{await add("kp_ideas",{title:$ ("idea-title").value,notes:$ ("idea-notes").value});e.target.reset();await load()}catch(x){msg("app-message",x.message)}};init();
})();
