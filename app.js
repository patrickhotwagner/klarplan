(()=>{
const c=window.KLARPLAN_CONFIG||{},ok=c.supabaseUrl&&c.supabaseAnonKey,$=id=>document.getElementById(id);
let db,user,tasks=[],beers=[],ideas=[],daily=[],alcoholEntries=[],inventory=[],inventoryReady=false,alcoholReady=false,alcoholSelectedDate=null,editingId=null,brewFormTools={},inventoryRender=()=>{};
const msg=(id,s)=>{const el=$(id);if(el)el.textContent=s||""},esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])),empty=s=>`<div class="empty">${s}</div>`;
const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const req=async p=>{let{data,error}=await p;if(error)throw error;return data};
const add=(t,r)=>req(db.from(t).insert({...r,user_id:user.id}).select().single());
async function load(){[tasks,beers,ideas,daily]=await Promise.all([req(db.from("kp_tasks").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_beers").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_ideas").select("*").order("created_at",{ascending:false}).limit(500)),req(db.from("kp_daily").select("*").order("entry_date",{ascending:false}).limit(500))]);try{inventory=await req(db.from("kp_inventory").select("*").order("category").order("name"));inventoryReady=true}catch(e){inventory=[];inventoryReady=false}try{alcoholEntries=await req(db.from("kp_alcohol_entries").select("*").order("entry_date",{ascending:false}).order("created_at",{ascending:false}).limit(2000));alcoholReady=true}catch(e){alcoholEntries=[];alcoholReady=false}render()}
const isImportant=x=>String(x.priority||"").toLowerCase()==="wichtig"||String(x.priority||"").toLowerCase()==="p1";
const dailyTarget=d=>{const w=new Date(d+"T12:00:00").getDay();return w===0||w===6?5:3};
const taskCard=x=>`<article class="item task-item ${isImportant(x)?"important":""}"><input class="check" type="checkbox" data-check="${x.id}" ${x.completed?"checked":""} aria-label="Aufgabe abschliessen"><div class="item-main"><div class="item-title">${esc(x.title)}</div><div class="meta">${Number(x.minutes||0)} min · ${isImportant(x)?'<span class="priority-tag">Wichtig</span>':'Unwichtig'} · ${x.due_date?`Enddatum: ${esc(x.due_date)}`:"Kein Enddatum"}</div>${editingId===x.id?editForm(x):""}</div>${editingId===x.id?"":`<div class="item-actions"><button type="button" class="secondary" data-edit-task="${x.id}">Bearbeiten</button><button type="button" class="secondary" data-del-task="${x.id}">Löschen</button></div>`}</article>`;
function editForm(x){return `<form class="edit-task-form" data-edit-form="${x.id}"><label>Aufgabe<input name="title" required value="${esc(x.title)}"></label><div class="edit-fields"><label>Wichtigkeit<select name="priority"><option value="Wichtig" ${isImportant(x)?"selected":""}>Wichtig</option><option value="Unwichtig" ${!isImportant(x)?"selected":""}>Unwichtig</option></select></label><label>Zeitaufwand (Minuten)<input name="minutes" type="number" min="1" required value="${Number(x.minutes||1)}"></label><label>Endtermin<input name="due_date" type="date" value="${esc(x.due_date||"")}"></label></div><div class="item-actions"><button type="submit">Speichern</button><button type="button" class="secondary" data-cancel-edit>Abbrechen</button></div></form>`}

function buildBrewery(){
 const maltOptions = ["Bohemian Pilsner Malz","Dinkelmalz","Eraclea Pilsner","Extra Pale Ale","Golden Promise","Karamellmalz Schweiz","Maris Otter","Münchner Malz Schweiz","Münchner Malz Typ 1","Münchner Malz Typ 2","Pale Ale Malz","Pale Ale Malz Schweiz","Pilsner Malz","Pilsner Malz Schweiz","Premium Pilsner Malz","Roggenmalz","Weyermann Isaria 1924","Wiener Malz","Wiener Malz Schweiz","Barke Münchner Malz","Barke Pilsner Malz","Barke Wiener Malz","Böhmisches Dunkles Tennenmalz","Böhmisches Pils Tennenmalz","Böhmisches Weizen Tennenmalz","Crystal Malz","Biscuit Malz","Roggencaramelmalz","CaraAroma","CaraBohemian","CaraBelge","CaraRed","CaraHell","CaraMünch Typ 1","CaraMünch Typ 2","CaraMünch Typ 3","CaraAmber","CaraPils","Brown Malt","Carafa Typ 1","Carafa Typ 2","Carafa Typ 3","Carafa Spezial 1","Carafa Spezial 2","Carafa Spezial 3","Roggenröstmalz","Röstgerste","Weizenmalz hell","Weizenmalz dunkel","Weizenröstmalz","Buchweizenmalz","Abbey Malt","Buchenrauch-Gerstenmalz","Demeter Röstdinkel","Eichenrauch-Weizenmalz","Gerstendiastasemalz","Golden Naked Oats","Hafermalz","Melanoidinmalz","Red X","Sauermalz","Special W","Whiskymalz Heavy","Whiskymalz Light","Reisspelzen"];
 const hopOptions = "Ahtanum|Alora|Amarillo|Aramis|Archer|Ariana|Aurora|Azacca|Barbe Rouge|Belma|Bobek|Bramling Cross|Bravo|Brewers Gold|Callista|Cascade|Centennial|Challenger|Chinook|Citra|Cluster|Columbus (CTZ)|Comet|Crystal|Dr. Rudi|Ekuanot|El Dorado|Elixir|Ella|Eureka|Fuggles|Godiva|Green Bullet|Hallertauer Blanc|Hallertauer Mittelfrüh|Hallertauer Tradition|Harlequin|Herkules|Hersbrucker|Huell Melon|Idaho 7|Junga|Kazbek|Kohatu|Magnum|Mandarina Bavaria|Mount Hood|Northern Brewer|Nugget|Olicana|Opal|Pacificа|Perle|Polaris|Saazer|Saphir|Spalter Select|Sterling|Styrian Aurora|Styrian Dragon|Styrian Fox|Styrian Goldings|Styrian Golding Celeia|Styrian Kolibri|Summit|Tettnanger|Willamettef".split("|");
 const yeastOptions = {"Lallemand":"Nottingham|Windsor|Verdant IPA|New England|BRY-97|Diamond Lager|Munich Classic|Wit|Abbaye|Belle Saison|Voss Kveik|Philly Sour|CBC-1|Köln|Farmhouse|Pomona|NovaLager|LoNa".split("|"),"Mangrove Jacks":"M02 Cider Yeast|M03 Newcastle Dark Ale|M04 Bohemian Lager|M05 Mead Yeast|M06 Bavarian Wheat|M07 Belgian Ale|M10 Workhorse Beer Yeast|M12 Saison Yeast|M15 Empire Ale|M20 Bavarian Wheat|M21 Belgian Wit|M29 French Saison|M31 Belgian Tripel|M36 Liberty Bell Ale|M41 Belgian Ale|M42 New World Strong Ale|M44 US West Coast|M47 Belgian Abbey|M54 Californian Lager|M66 Hophead Ale|M76 Bavarian Lager|M79 Burton Union|M84 Bohemian Lager|M85 Kveik|M88 Newcastle Dark Ale".split("|"),"SafAle":"US-05|S-04|S-33|K-97|T-58|WB-06|BE-134|BE-256|F-2|W-68|BW-20|LDN-3|S-23|S-189|W-34/70|E-30|SH-45".split("|")};

 const root=$("view-brewery");
 if(!root || root.dataset.rebuilt==="1") return;
 root.dataset.rebuilt="1";
 if(!document.getElementById("klarplan-boil-row-style")){
  const style=document.createElement("style");
  style.id="klarplan-boil-row-style";
  style.textContent=".ingredient-autocomplete{position:relative;display:flex;width:100%;min-width:0}.ingredient-autocomplete>input{flex:1;min-width:0;width:100%;box-sizing:border-box}.recipe-row[data-inventory-row]{display:grid;grid-template-columns:28px minmax(0,1fr) minmax(130px,.45fr) auto;gap:10px;align-items:end;margin:8px 0}.recipe-row[data-inventory-row='hefe']{grid-template-columns:28px minmax(140px,.65fr) minmax(0,1fr) minmax(130px,.45fr) auto}.recipe-row[data-inventory-row] label{min-width:0}.recipe-row[data-inventory-row] input,.recipe-row[data-inventory-row] select{width:100%;box-sizing:border-box}.inventory-entry-group{padding:12px 0;border-bottom:1px solid var(--border,#ddd)}@media(max-width:700px){.recipe-row[data-inventory-row],.recipe-row[data-inventory-row='hefe']{grid-template-columns:24px minmax(0,1fr);gap:7px}.recipe-row[data-inventory-row]>label{grid-column:2}.recipe-row[data-inventory-row]>button{grid-column:2;justify-self:start}}.autocomplete-toggle{flex:0 0 34px;padding:0 8px;border:1px solid var(--border,#cbd5e1);border-left:0;border-radius:0 8px 8px 0;background:var(--surface,#fff);color:inherit;cursor:pointer}.ingredient-autocomplete-list{position:absolute;z-index:1000;top:calc(100% + 3px);left:0;right:0;max-height:230px;overflow-y:auto;background:var(--surface,#fff);border:1px solid var(--border,#cbd5e1);border-radius:8px;box-shadow:0 8px 24px #0002;padding:4px}.autocomplete-option{display:block;width:100%;border:0;background:transparent;color:inherit;text-align:left;padding:8px 10px;border-radius:5px;cursor:pointer}.autocomplete-option:hover,.autocomplete-option:focus{background:var(--surface-hover,#eef2f7)}.autocomplete-empty{padding:9px 10px;color:var(--muted,#64748b);font-size:.9em}.recipe-row.hopfen-row{display:grid;grid-template-columns:28px repeat(5,minmax(0,1fr));align-items:end;gap:10px}.recipe-row.hopfen-row>label{min-width:0}.recipe-row.hopfen-row input,.recipe-row.hopfen-row select{width:100%;box-sizing:border-box}@media(max-width:700px){.recipe-row.hopfen-row{grid-template-columns:24px repeat(2,minmax(0,1fr));gap:6px}.recipe-row.hopfen-row>label{font-size:.82em}}";
  document.head.appendChild(style);
 }
 root.innerHTML=`<div class="brewery-layout">
  <aside class="brewery-sidebar">
   <button type="button" class="brew-nav active" data-brew-view="create">＋ <span>Rezept erstellen</span></button>
   <button type="button" class="brew-nav" data-brew-view="planned">◷ <span>Sud geplant</span></button>
   <button type="button" class="brew-nav" data-brew-view="aging">◉ <span>In Reifung</span></button>
   <button type="button" class="brew-nav" data-brew-view="brewed">✓ <span>Bier gebraut</span></button>
   <button type="button" class="brew-nav" data-brew-view="inventory">▤ <span>Lagerbestand</span></button>
  </aside>
  <div class="brewery-content">
   <section class="brew-panel" id="brew-panel-create">
    <div class="heading"><div><div class="eyebrow">BRAUEREI</div><h2>Rezept erstellen</h2></div></div>
    <form id="beer-form" class="recipe-form">
     <section class="recipe-section"><h3>Rezept und Bierstil</h3><div class="recipe-two"><label>Rezeptname<input name="beerName" required placeholder="z. B. Sommergold"></label><label>Bierstil<input name="beerStyle" required placeholder="z. B. Helles, IPA, Amber Ale"></label><label>Fertige Biermenge (Liter)<input name="finishedVolume" type="number" min="0" step="0.1" placeholder="z. B. 8.5"></label><label>Alkoholgehalt (optional, % vol)<input name="alcohol" type="number" min="0" max="25" step="0.1" placeholder="z. B. 5.2"></label><label>Status<select name="beerStatus"><option value="Geplant">Geplant</option><option value="In Reifung">In Reifung</option><option value="Gebraut">Gebraut</option></select></label></div></section>
     <section class="recipe-section"><h3>Zutaten</h3>
      ${ingredientRows("Malz","malz","Sorte","Menge (g)","1")}
      <h4>Hopfen</h4><div class="recipe-rows" data-ingredient-rows="hopfen">${hopfenRow(1)}</div><button type="button" class="secondary add-ingredient" data-add-ingredient="hopfen">＋ Hopfen hinzufügen</button>
      ${ingredientRows("Weitere Zutaten","weitere","Zutat","Menge (g)","1")}
      <h4>Hefe</h4><div class="recipe-rows" data-ingredient-rows="hefe">${yeastRow(1)}</div><button type="button" class="secondary add-ingredient" data-add-ingredient="hefe">＋ Hefe hinzufügen</button>
     </section>
     <section class="recipe-section"><h3>Im Sudhaus</h3>
      <div class="recipe-two"><label>Einmaischtemperatur (°C)<input name="mashInTemp" type="number" step="0.1" placeholder="z. B. 52"></label><label>Einmaischzeit (Min.)<input name="mashInTime" type="number" min="0" step="1" placeholder="Minuten"></label></div>
      <h4>Rasten</h4><div class="recipe-rows">${["Ferulasäurerast","Eiweissrast","Maltoserast","Verzuckerungsrast","Abmaischen"].map((name,i)=>`<div class="recipe-row rest-row" style="display:grid;grid-template-columns:minmax(150px,1fr) repeat(2,minmax(0,1fr));gap:12px;align-items:end"><strong>${name}</strong><label>Rastdauer (Min.)<input data-rest="time" data-rest-name="${name}" type="number" min="0" placeholder="Minuten"></label><label>Temperatur (°C)<input data-rest="temp" type="number" step="0.1" placeholder="°C"></label></div>`).join("")}</div>
      <label>Anstellwürze (°Plato)<input name="wortPlato" type="number" step="0.1" placeholder="°Plato"></label>
      <label>Gesamte Hopfenkochzeit (Min.)<input name="totalBoilTime" type="number" min="0" step="1" placeholder="z. B. 60 Minuten"></label>
     </section>
     <section class="recipe-section"><h3>Gärführung</h3><div class="recipe-rows">${Array.from({length:5},(_,i)=>`<div class="recipe-row"><span class="row-index">${i+1}</span><label>Gärschritt / Beschreibung<input data-ferment="name" placeholder="z. B. Hauptgärung"></label><label>Dauer<input data-ferment="time" placeholder="z. B. 7 Tage"></label><label>Temperatur (°C)<input data-ferment="temp" type="number" step="0.1" placeholder="°C"></label></div>`).join("")}</div></section>
     <section class="recipe-section"><h3>Abfüllung</h3><div class="recipe-two"><label>Plato vor Abfüllung<input name="bottlingPlato" type="number" step="0.1" placeholder="°Plato"></label><label>Zuckermenge für Flaschengärung (g)<input name="bottleSugar" type="number" step="0.1" placeholder="Gramm"></label></div></section>
     <section class="recipe-section"><h3>Gärung und Reifung</h3><div class="recipe-two">
      <div class="recipe-subsection"><h4>Flaschengärung</h4><label>Dauer<input name="bottleDuration" placeholder="z. B. 2 Wochen"></label><label>Temperatur (°C)<input name="bottleTemp" type="number" step="0.1" placeholder="°C"></label></div>
      <div class="recipe-subsection"><h4>Reifung</h4><label>Dauer<input name="agingDuration" placeholder="z. B. 3 Monate"></label><label>Temperatur (°C)<input name="agingTemp" type="number" step="0.1" placeholder="°C"></label></div>
     </div></section>
     <div class="recipe-submit"><button type="submit">Rezept speichern</button><span class="message" id="brew-message"></span></div>
    </form>
   </section>
   <section class="brew-panel" id="brew-panel-planned" hidden><div class="eyebrow">BRAUEREI</div><h2>Sud geplant</h2><div id="beer-list-planned" class="stack"></div></section>
   <section class="brew-panel" id="brew-panel-aging" hidden><div class="eyebrow">BRAUEREI</div><h2>In Reifung</h2><div id="beer-list-aging" class="stack"></div></section>
   <section class="brew-panel" id="brew-panel-brewed" hidden><div class="eyebrow">BRAUEREI</div><h2>Bier gebraut</h2><div id="beer-list-brewed" class="stack"></div>
   </section>
   <section class="brew-panel" id="brew-panel-inventory" hidden><div class="eyebrow">BRAUEREI</div><h2>Lagerbestand</h2><p class="muted small">Vorhandener Bestand wird mit dem Bedarf aus allen offenen Rezepten verglichen.</p>
    <form id="inventory-form" class="recipe-section"><h3>Bestand erfassen</h3><p class="muted small">Jede Zutat einzeln erfassen. Die Namen werden wie beim Rezept während der Eingabe vorgeschlagen.</p>
     <div class="inventory-entry-group"><h4>Malz</h4><div class="recipe-rows" data-inventory-rows="malz"></div><button type="button" class="secondary" data-inventory-add="malz">＋ Malz hinzufügen</button></div>
     <div class="inventory-entry-group"><h4>Hopfen</h4><div class="recipe-rows" data-inventory-rows="hopfen"></div><button type="button" class="secondary" data-inventory-add="hopfen">＋ Hopfen hinzufügen</button></div>
     <div class="inventory-entry-group"><h4>Hefe</h4><div class="recipe-rows" data-inventory-rows="hefe"></div><button type="button" class="secondary" data-inventory-add="hefe">＋ Hefe hinzufügen</button></div>
     <div class="inventory-entry-group"><h4>Weitere Zutaten</h4><div class="recipe-rows" data-inventory-rows="weitere"></div><button type="button" class="secondary" data-inventory-add="weitere">＋ Weitere Zutat hinzufügen</button></div>
     <button type="submit">Alle Bestände speichern</button><span class="message" id="inventory-message"></span></form>
    <div id="inventory-table-wrap"></div>
   </section>
  </div>
 </div>`;
 const inventoryIngredientRow=(kind,index)=>{
  const maker=kind==="hefe"?`<label>Hersteller<select data-inventory-field="manufacturer"><option value="">Bitte wählen</option><option>Lallemand</option><option>Mangrove Jacks</option><option>SafAle</option></select></label>`:"";
  const name=kind==="malz"||kind==="hopfen"||kind==="hefe"?`<div class="ingredient-autocomplete"><input data-inventory-autocomplete="${kind}" data-inventory-field="name" placeholder="${kind==="malz"?"Malzsorte":kind==="hopfen"?"Hopfensorte":"Hefesorte"}" autocomplete="off"><button type="button" class="autocomplete-toggle" aria-label="Vorschläge anzeigen">▾</button><div class="ingredient-autocomplete-list" hidden></div></div>`:`<input data-inventory-field="name" placeholder="Zutat" autocomplete="off">`;
  return `<div class="recipe-row ingredient-row" data-inventory-row="${kind}"><span class="row-index">${index}</span>${maker}<label>${kind==="malz"?"Malzsorte":kind==="hopfen"?"Hopfensorte":kind==="hefe"?"Hefesorte":"Zutat"}${name}</label><label>${kind==="hefe"?"Anzahl Pack":"Menge (g)"}<input data-inventory-field="amount" type="number" min="0" step="0.1" placeholder="${kind==="hefe"?"Pack":"Gramm"}"></label><button type="button" class="secondary" data-inventory-remove aria-label="Zeile entfernen">Entfernen</button></div>`;
 };
 const addInventoryRow=kind=>{const wrap=$(`[data-inventory-rows="${kind}"]`);if(!wrap)return;wrap.insertAdjacentHTML("beforeend",inventoryIngredientRow(kind,wrap.children.length+1));};
 ["malz","hopfen","hefe","weitere"].forEach(addInventoryRow);
 const renderInventoryTable=()=>{if(!$("inventory-table-wrap"))return;if(!inventoryReady){$("inventory-table-wrap").innerHTML='<p class="message">Die Tabelle kp_inventory fehlt noch. Bitte zuerst die beiliegende SQL-Datei im Supabase SQL Editor ausführen.</p>';return;}const planned=new Map();const addNeed=(cat,name,amount)=>{if(!name||!Number.isFinite(Number(amount))||Number(amount)<=0)return;const key=cat+"|"+name.trim().toLocaleLowerCase("de-CH");const old=planned.get(key)||{category:cat,name:name.trim(),amount:0};old.amount+=Number(amount);planned.set(key,old)};beers.filter(b=>!(["Gebraut","Abgefüllt","Fertig"].includes(b.status))).forEach(b=>{const r=parseRecipe(b);if(!r)return;for(const cat of ["malz","hopfen","hefe","weitere"])(r.ingredients?.[cat]||[]).forEach(v=>{const amount=cat==="malz"?maltAmountInGrams(r,v.amount):Number(v.amount);addNeed(cat,v.name,amount)})});const keys=new Set([...inventory.map(x=>x.category+"|"+x.name.trim().toLocaleLowerCase("de-CH")),...planned.keys()]);const rows=[...keys].map(key=>{const st=inventory.filter(x=>x.category+"|"+x.name.trim().toLocaleLowerCase("de-CH")===key).reduce((n,x)=>n+Number(x.amount||0),0),pl=planned.get(key),cat=pl?.category||key.split("|")[0],name=pl?.name||inventory.find(x=>x.category+"|"+x.name.trim().toLocaleLowerCase("de-CH")===key)?.name||"",need=pl?.amount||0,unit=cat==="hefe"?"Pack":"g";return {cat,name,st,need,diff:st-need,unit}}).sort((a,b)=>["malz","hopfen","hefe","weitere"].indexOf(a.cat)-["malz","hopfen","hefe","weitere"].indexOf(b.cat)||a.name.localeCompare(b.name,"de-CH"));$("inventory-table-wrap").innerHTML=rows.length?`<div class="table-scroll"><table class="data-table"><thead><tr><th>Bereich</th><th>Name</th><th>Bestand</th><th>Geplant benötigt</th><th>Differenz</th><th></th></tr></thead><tbody>${rows.map(x=>`<tr><td>${({malz:"Malz",hopfen:"Hopfen",hefe:"Hefe",weitere:"Weitere Zutaten"})[x.cat]}</td><td>${esc(x.name)}</td><td>${x.st.toLocaleString("de-CH")} ${x.unit}</td><td>${x.need.toLocaleString("de-CH",{maximumFractionDigits:1})} ${x.unit}</td><td><strong>${(x.diff<0?"−":"")+Math.abs(x.diff).toLocaleString("de-CH",{maximumFractionDigits:1})} ${x.unit}</strong></td><td><button type="button" class="secondary" data-inventory-delete="${esc(x.cat)}|${esc(x.name)}">Entfernen</button></td></tr>`).join("")}</tbody></table></div>`:'<div class="empty">Noch kein Lagerbestand und kein Bedarf aus offenen Rezepten vorhanden.</div>';$("inventory-table-wrap").querySelectorAll("[data-inventory-delete]").forEach(btn=>btn.onclick=async()=>{const [cat,name]=btn.dataset.inventoryDelete.split("|");if(!confirm(`${name} aus dem Lagerbestand entfernen?`))return;try{await req(db.from("kp_inventory").delete().eq("user_id",user.id).eq("category",cat).eq("name",name));await load()}catch(e){msg("inventory-message",e.message)}})};
 inventoryRender=renderInventoryTable;
 $("inventory-form").onsubmit=async e=>{e.preventDefault();const rows=[...$("inventory-form").querySelectorAll("[data-inventory-row]")].map(row=>({category:row.dataset.inventoryRow,name:row.querySelector('[data-inventory-field="name"]')?.value.trim()||"",amount:Number(row.querySelector('[data-inventory-field="amount"]')?.value),manufacturer:row.querySelector('[data-inventory-field="manufacturer"]')?.value||null})).filter(x=>x.name&&Number.isFinite(x.amount)&&x.amount>=0);if(!rows.length){msg("inventory-message","Bitte mindestens eine Zutat mit Menge erfassen.");return}try{for(const row of rows){const {error}=await db.from("kp_inventory").upsert({user_id:user.id,category:row.category,name:row.name,manufacturer:row.manufacturer,amount:row.amount,unit:row.category==="hefe"?"Pack":"g"},{onConflict:"user_id,category,name"});if(error)throw error}await load();["malz","hopfen","hefe","weitere"].forEach(k=>{$(`[data-inventory-rows="${k}"]`).innerHTML="";addInventoryRow(k)});msg("inventory-message","Lagerbestände gespeichert.")}catch(x){msg("inventory-message",x.message)}};
 function ingredientRows(title,kind,nameLabel,amountLabel,step){
  const addLabel=kind==="malz"?"Malz hinzufügen":"Weitere Zutat hinzufügen";
  return `<h4>${title}</h4><div class="recipe-rows" data-ingredient-rows="${kind}">${ingredientRow(kind,1,nameLabel,amountLabel,step)}</div><button type="button" class="secondary add-ingredient" data-add-ingredient="${kind}">＋ ${addLabel}</button>`;
 }
 function autocompleteInput(kind,placeholder){return `<div class="ingredient-autocomplete"><input data-ingredient="${kind}" data-field="name" data-autocomplete="${kind}" placeholder="${placeholder}" autocomplete="off"><button type="button" class="autocomplete-toggle" aria-label="Auswahlliste anzeigen">▾</button><div class="ingredient-autocomplete-list" hidden></div></div>`}
 function ingredientRow(kind,index,nameLabel="Sorte",amountLabel="Menge (g)",step="1"){
  const manufacturer=kind==="hefe"?`<label>Hersteller<select data-ingredient="hefe" data-field="manufacturer"><option value="">Bitte wählen</option><option>Lallemand</option><option>Mangrove Jacks</option><option>SafAle</option></select></label>`:"";
  const nameField=kind==="malz"||kind==="hefe"?autocompleteInput(kind,nameLabel):`<input data-ingredient="${kind}" data-field="name" placeholder="${nameLabel}">`;
  return `<div class="recipe-row ingredient-row"><span class="row-index">${index}</span>${manufacturer}<label>${nameLabel}${nameField}</label><label>${amountLabel}<input data-ingredient="${kind}" data-field="amount" type="number" min="0" step="${step}" placeholder="${amountLabel}"></label></div>`;
 }
 function hopfenRow(index){return `<div class="recipe-row hopfen-row"><span class="row-index">${index}</span><label>Sorte${autocompleteInput("hopfen","Hopfensorte")}</label><label>Menge (g)<input data-ingredient="hopfen" data-field="amount" type="number" min="0" step="1" placeholder="Gramm"></label><label>Verwendung<select data-ingredient="hopfen" data-field="use"><option value="Kochen">Kochen</option><option value="Whirlpool">Whirlpool</option><option value="Stopfen">Stopfen</option></select></label><label class="hopfen-time-field">Kochzeit (Min.)<input data-ingredient="hopfen" data-field="time" type="number" min="0" placeholder="Minuten"></label><label>Notiz<input data-ingredient="hopfen" data-field="note" placeholder="Notiz"></label></div>`}
 function autocompleteOptions(input){const kind=input.dataset.autocomplete||input.dataset.inventoryAutocomplete;if(kind==="malz")return maltOptions;if(kind==="hopfen")return hopOptions;const maker=input.closest(".recipe-row")?.querySelector('[data-field="manufacturer"], [data-inventory-field="manufacturer"]')?.value;return maker?(yeastOptions[maker]||[]):[]}
 function showAutocomplete(input,forceAll=false){const wrap=input.closest(".ingredient-autocomplete"),list=wrap?.querySelector(".ingredient-autocomplete-list");if(!list)return;const all=autocompleteOptions(input);if((input.dataset.autocomplete==="hefe"||input.dataset.inventoryAutocomplete==="hefe")&&!all.length){list.innerHTML='<div class="autocomplete-empty">Bitte zuerst Hersteller wählen</div>';list.hidden=false;return;}const q=forceAll?"":input.value.trim().toLocaleLowerCase("de-CH"),matches=all.filter(x=>x.toLocaleLowerCase("de-CH").includes(q));list.innerHTML=matches.length?matches.map(x=>`<button type="button" class="autocomplete-option" data-autocomplete-value="${esc(x)}">${esc(x)}</button>`).join(""):'<div class="autocomplete-empty">Keine passenden Einträge</div>';list.hidden=false;}
 function closeAutocomplete(except){root.querySelectorAll(".ingredient-autocomplete-list").forEach(list=>{if(list!==except)list.hidden=true})}
 function yeastRow(index){return ingredientRow("hefe",index,"Hefesorte","Anzahl Pack","1")}
 function addIngredientRow(kind){const wrap=$("beer-form").querySelector(`[data-ingredient-rows="${kind}"]`);if(!wrap)return;const index=wrap.querySelectorAll(".recipe-row").length+1;wrap.insertAdjacentHTML("beforeend",kind==="hopfen"?hopfenRow(index):kind==="hefe"?yeastRow(index):ingredientRow(kind,index,kind==="malz"?"Malzsorte":"Zutat","Menge (g)","1"));if(kind==="hopfen")updateHopfenRow(wrap.lastElementChild);}
 function updateHopfenRow(row){const use=row?.querySelector('[data-ingredient="hopfen"][data-field="use"]')?.value||"Kochen",field=row?.querySelector(".hopfen-time-field"),time=row?.querySelector('[data-ingredient="hopfen"][data-field="time"]');if(field)field.hidden=use!=="Kochen";if(time&&use!=="Kochen")time.value="";}
 function resetIngredientRows(){
  ["malz","hopfen","hefe","weitere"].forEach(kind=>{
   const wrap=$("beer-form").querySelector(`[data-ingredient-rows="${kind}"]`);
   if(!wrap)return;
   const rows=[...wrap.querySelectorAll(".recipe-row")];
   rows.slice(1).forEach(row=>row.remove());
   rows[0]?.querySelectorAll("input,select,textarea").forEach(input=>{input.value=input.tagName==="SELECT"?(input.querySelector("option")?.value||""):""});
   if(rows[0]){rows[0].querySelector(".row-index").textContent="1";if(kind==="hopfen")updateHopfenRow(rows[0]);}
  });
 }
 brewFormTools={resetIngredientRows,addIngredientRow,updateHopfenRow};
 root.addEventListener("change",e=>{const maker=e.target.closest('[data-ingredient="hefe"][data-field="manufacturer"]');if(maker){const row=maker.closest(".recipe-row"),name=row.querySelector('[data-field="name"]');name.value="";const list=row.querySelector(".ingredient-autocomplete-list");if(list)list.hidden=true;}const inventoryMaker=e.target.closest('[data-inventory-field="manufacturer"]');if(inventoryMaker){const row=inventoryMaker.closest("[data-inventory-row]");row.querySelector('[data-inventory-field="name"]').value="";row.querySelector(".ingredient-autocomplete-list")?.setAttribute("hidden","");}const use=e.target.closest('[data-ingredient="hopfen"][data-field="use"]');if(use)updateHopfenRow(use.closest(".recipe-row"));});
 root.addEventListener("input",e=>{const input=e.target.closest("input[data-autocomplete],input[data-inventory-autocomplete]");if(input){closeAutocomplete(input.closest(".ingredient-autocomplete-list"));showAutocomplete(input);}});
 root.addEventListener("focusin",e=>{const input=e.target.closest("input[data-autocomplete],input[data-inventory-autocomplete]");if(input){closeAutocomplete(input.closest(".ingredient-autocomplete-list"));showAutocomplete(input);}});
 root.addEventListener("click",e=>{const toggle=e.target.closest(".autocomplete-toggle");if(toggle){const wrap=toggle.closest(".ingredient-autocomplete"),input=wrap.querySelector("input[data-autocomplete],input[data-inventory-autocomplete]"),list=wrap.querySelector(".ingredient-autocomplete-list");if(list.hidden){closeAutocomplete(list);showAutocomplete(input,true)}else list.hidden=true;return;}
  const option=e.target.closest("[data-autocomplete-value]");if(option){const wrap=option.closest(".ingredient-autocomplete"),input=wrap.querySelector("input[data-autocomplete],input[data-inventory-autocomplete]");input.value=option.dataset.autocompleteValue;wrap.querySelector(".ingredient-autocomplete-list").hidden=true;input.dispatchEvent(new Event("change",{bubbles:true}));return;}
  const addButton=e.target.closest("[data-add-ingredient]");if(addButton){addIngredientRow(addButton.dataset.addIngredient);return;}
  const inventoryAdd=e.target.closest("[data-inventory-add]");if(inventoryAdd){addInventoryRow(inventoryAdd.dataset.inventoryAdd);return;}
  const inventoryRemove=e.target.closest("[data-inventory-remove]");if(inventoryRemove){const row=inventoryRemove.closest("[data-inventory-row]");row?.remove();return;}
  if(!e.target.closest(".ingredient-autocomplete"))closeAutocomplete();
 });
 document.querySelectorAll("[data-brew-view]").forEach(b=>b.onclick=()=>{
  if(b.dataset.brewView==="create"){
   const form=$("beer-form");
   if(form.dataset.openingEdit){delete form.dataset.openingEdit;}
   else{
    form.reset();
    resetIngredientRows();
    delete form.dataset.editBeerId;
    delete form.dataset.hiddenWeitere;
    form.querySelector('[type="submit"]').textContent="Rezept speichern";
    msg("brew-message","");
   }
  }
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
  if(f.dataset.hiddenWeitere){try{ingredients.weitere.push(...JSON.parse(f.dataset.hiddenWeitere))}catch(_){}}
  const recipe={recipe:true,maltUnit:"g",ingredients,mashInTemp:val("mashInTemp"),mashInTime:val("mashInTime"),totalBoilTime:val("totalBoilTime"),
   rests:[...f.querySelectorAll("[data-rest='time']")].map((el,i)=>({name:el.dataset.restName||["Ferulasäurerast","Eiweissrast","Maltoserast","Verzuckerungsrast","Abmaischen"][i],time:el.value,temp:f.querySelectorAll("[data-rest='temp']")[i].value})).filter(x=>x.time||x.temp),
   wortPlato:val("wortPlato"),finishedVolume:val("finishedVolume"),
   fermentation:[...f.querySelectorAll("[data-ferment='name']")].map((el,i)=>({name:el.value,time:f.querySelectorAll("[data-ferment='time']")[i].value,temp:f.querySelectorAll("[data-ferment='temp']")[i].value})).filter(x=>x.name||x.time||x.temp),
   bottlingPlato:val("bottlingPlato"),bottleSugar:val("bottleSugar"),
   bottleConditioning:{duration:val("bottleDuration"),temp:val("bottleTemp")},aging:{duration:val("agingDuration"),temp:val("agingTemp")}
  };
  try{
   const payload={name:val("beerName"),style:val("beerStyle"),status:val("beerStatus")||"Geplant",alcohol:val("alcohol")||null,notes:JSON.stringify(recipe)};
   const editId=f.dataset.editBeerId;
   if(editId){await req(db.from("kp_beers").update(payload).eq("id",editId));delete f.dataset.editBeerId;delete f.dataset.hiddenWeitere;f.querySelector('[type="submit"]').textContent="Rezept speichern";msg("brew-message","Rezept aktualisiert.");}
   else{await add("kp_beers",payload);delete f.dataset.hiddenWeitere;msg("brew-message","Rezept gespeichert.");}
   f.reset();resetIngredientRows();await load();
   document.querySelector(`[data-brew-view="${payload.status==="Geplant"?"planned":payload.status==="In Reifung"?"aging":"brewed"}"]`).click();
  }catch(x){msg("brew-message",x.message)}
 };
}
function parseRecipe(b){try{let x=b?.notes;if(typeof x==="string"){if(!x.trim())return null;x=JSON.parse(x)}if(!x||typeof x!=="object")return null;if(x.recipe===true)return x;if(x.ingredients&&typeof x.ingredients==="object")return {...x,recipe:true};if(b?.recipe&&typeof b.recipe==="object")return {...b.recipe,recipe:true};return null}catch(_){return null}}
function maltAmountInGrams(recipe,amount){const n=Number(amount);if(!Number.isFinite(n))return amount??"";return recipe?.maltUnit==="g"?n:n*1000}
function formatAmount(value){const n=Number(value);return Number.isFinite(n)?String(Number(n.toFixed(3))):String(value??"")} 
function beerCard(b){
 const recipe=parseRecipe(b),next=b.status==="Geplant"?"In Reifung":b.status==="In Reifung"?"Gebraut":null;
 let details=recipe?`<details class="recipe-details"><summary>Rezeptdetails anzeigen</summary>
  <div class="recipe-detail-grid"><div><b>Zutaten</b><p>${Object.entries(recipe.ingredients||{}).map(([k,arr])=>`${esc(k)}: ${(arr||[]).map(x=>`${esc(x.name)} ${esc(k==="malz"?formatAmount(maltAmountInGrams(recipe,x.amount)):x.amount)}${x.amount?(k==="hefe"?" Pack":(k==="malz"||k==="weitere"||k==="hopfen")?" g":""):""}${k==="hopfen"&&x.use?` (${esc(x.use)})`:""}`).join(", ")||"–"}`).join("<br>")}</p></div>
  <div><b>Sudhaus</b><p>Einmaischen: ${esc(recipe.mashInTemp||"–")} °C / ${esc(recipe.mashInTime||"–")} min · Gesamte Hopfenkochzeit: ${esc(recipe.totalBoilTime||"–")} min · Anstellwürze: ${esc(recipe.wortPlato||"–")} °P<br>Fertige Biermenge: ${recipe.finishedVolume?esc(recipe.finishedVolume)+" Liter":"–"}</p></div>
  <div><b>Gärung und Reifung</b><p>Flaschengärung: ${esc(recipe.bottleConditioning?.duration||"–")} / ${esc(recipe.bottleConditioning?.temp||"–")} °C<br>Reifung: ${esc(recipe.aging?.duration||"–")} / ${esc(recipe.aging?.temp||"–")} °C</p></div></div></details>`:b.notes?`<p>${esc(b.notes)}</p>`:"";
 return `<article class="item beer-item"><div class="item-main"><b>${esc(b.name)}</b><div class="meta">${esc(b.style)} ${b.alcohol?`· ${esc(b.alcohol)}% vol`:""} ${recipe?.finishedVolume?`· ${esc(recipe.finishedVolume)} l fertig`:""}</div>${details}</div><div class="beer-actions"><button type="button" class="secondary" data-edit-beer="${b.id}">Bearbeiten</button><button type="button" class="secondary" data-export-beer="${b.id}">PDF-Rezept</button>${next?`<button type="button" class="secondary" data-beer-next="${b.id}">${next==="In Reifung"?"Als in Reifung markieren":"Als gebraut markieren"}</button>`:""}<button type="button" class="secondary" data-del-beer="${b.id}">Löschen</button></div></article>`;
}


let pdfLibPromise;
function loadPdfLibrary(){
 if(window.jspdf?.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
 if(pdfLibPromise)return pdfLibPromise;
 pdfLibPromise=new Promise((resolve,reject)=>{
  const s=document.createElement("script");
  s.src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
  s.onload=()=>window.jspdf?.jsPDF?resolve(window.jspdf.jsPDF):reject(new Error("PDF-Bibliothek konnte nicht gestartet werden."));
  s.onerror=()=>reject(new Error("PDF-Bibliothek konnte nicht geladen werden. Bitte Internetverbindung prüfen."));
  document.head.appendChild(s);
 });
 return pdfLibPromise;
}
async function exportBeerPDF(beer){
 const recipe=parseRecipe(beer);
 if(!recipe){alert("Für dieses Bier sind keine strukturierten Rezeptdaten gespeichert.");return}
 const button=document.querySelector(`[data-export-beer="${CSS.escape(String(beer.id))}"]`);
 if(button){button.disabled=true;button.textContent="PDF wird erstellt…"}
 try{
  const JsPDF=await loadPdfLibrary(),doc=new JsPDF({orientation:"portrait",unit:"mm",format:[210,315]});
  const img=new Image();img.src=new URL("rezeptvorlage.png",location.href).href;
  await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error("Die neue Rezeptvorlage rezeptvorlage.png wurde nicht gefunden. Bitte die Bilddatei zusammen mit app.js im gleichen GitHub-Ordner ablegen."))});
  doc.addImage(img,"PNG",0,0,210,315);
  const X=v=>v*210/1024,Y=v=>v*315/1536;
  const clean=v=>String(v??"").trim();
  const write=(txt,x,y,size=9.5,maxWidth=60,align="left")=>{
   txt=clean(txt);if(!txt)return;
   doc.setFont("helvetica","normal");doc.setFontSize(size);doc.setTextColor(15,35,20);
   const lines=doc.splitTextToSize(txt,X(maxWidth));doc.text(lines,X(x),Y(y),{align});
  };
  const center=(txt,x1,x2,y,size=9.5)=>write(txt,(x1+x2)/2,y+1.5,size,x2-x1,"center");
  // Leere Vorlagenzeilen werden abgedeckt, damit nur tatsächlich erfasste Einträge erscheinen.
  const hideRows=(xs,xe,ys,rowCount,maxRows,rowGap=30)=>{
   if(rowCount>=maxRows)return;
   doc.setFillColor(252,233,172);
   for(let i=rowCount;i<maxRows;i++)doc.rect(X(xs),Y(ys+i*rowGap-13),X(xe-xs),Y(26),"F");
  };
  const sumByHop=rows=>{
   const map=new Map();
   (rows||[]).filter(v=>clean(v.name)||clean(v.amount)).forEach(v=>{
    const name=clean(v.name),key=name.toLocaleLowerCase("de-CH"),amount=Number(String(v.amount??"").replace(",",".")),old=map.get(key);
    if(old){if(Number.isFinite(amount))old.amount+=amount;}
    else map.set(key,{name,amount:Number.isFinite(amount)?amount:0,raw:v.amount});
   });
   return [...map.values()];
  };
  const malts=(recipe.ingredients?.malz||[]).filter(v=>clean(v.name)||clean(v.amount)).slice(0,5);
  const hops=sumByHop(recipe.ingredients?.hopfen).slice(0,5);
  const rests=(recipe.rests||[]).filter(v=>clean(v.name)||clean(v.time)||clean(v.temp)).slice(0,5);
  const boil=(recipe.ingredients?.hopfen||[]).filter(v=>clean(v.name)||clean(v.amount)||clean(v.time)).slice(0,5);
  const fermentation=(recipe.fermentation||[]).filter(v=>clean(v.name)||clean(v.time)||clean(v.temp)).slice(0,5);
  // Rezeptname, Bierstil und Hefe.
  center(beer.name,45,500,374,12);
  center(beer.style,205,325,425,9);
  const yeasts=(recipe.ingredients?.hefe||[]).filter(v=>clean(v.name)||clean(v.amount)).map(v=>`${v.name||""}${v.amount?` ${v.amount} Pack`:""}`.trim()).join(" · ");
  center(yeasts,560,975,412,9.5);
  // Malze: nur vorhandene Sorten, Mengen in Gramm.
  hideRows(43,438,560,malts.length,5,30);
  malts.forEach((v,i)=>{
   const y=568+i*30;
   center(v.name,45,325,y,9.5);
   center(formatAmount(maltAmountInGrams(recipe,v.amount)),355,408,y,9.5);
   doc.setFillColor(252,233,172);doc.rect(X(405),Y(y-10),X(34),Y(15),"F");
   center("g",410,438,y,9.5);
  });
  // Hopfenübersicht: gleiche Sorten zusammengefasst.
  hideRows(510,975,560,hops.length,5,30);
  hops.forEach((v,i)=>{
   const y=568+i*30;
   center(v.name,510,850,y,9.5);
   center(v.raw!==undefined&&v.amount===0?v.raw:formatAmount(v.amount),875,940,y,9.5);
  });
  // Neues Layout: Unterer Rezeptbereich in zwei Spalten, danach Notizen über die ganze Breite.
  const SX=v=>v*1024/1460, SY=v=>708+v*828/1078;
  const centerS=(txt,x1,x2,y,size=9.5)=>center(txt,SX(x1),SX(x2),SY(y),size);
  const writeS=(txt,x,y,size=8.1,maxWidth=1120)=>write(txt,SX(x),SY(y),size,SX(maxWidth));
  const hideSectionRows=(left,right,rowCount,rowCenters,bottom)=>{
   if(rowCount>=rowCenters.length)return;
   const start=rowCount===0?rowCenters[0]-16:(rowCenters[rowCount-1]+rowCenters[rowCount])/2;
   doc.setFillColor(252,233,172);
   doc.rect(X(SX(left)),Y(SY(start)),X(SX(right-left)),Y(SY(bottom)-SY(start)),'F');
  };
  // Maischplan: fünf mögliche Rasten, nicht ausgefüllte Zeilen verschwinden.
  const mashRows=[199,227,255,283,311];
  hideSectionRows(120,666,rests.length,mashRows,331);
  rests.forEach((v,i)=>{
   const y=mashRows[i]+7;
   centerS(v.name||`${i+1}. Rast`,168,354,y,9.0);
   centerS(v.temp,386,480,y,9.2);
   centerS(v.time,518,653,y,9.2);
  });
  // Kochplan: sämtliche erfassten Hopfengaben, jeweils mit Menge und Kochzeit.
  const boilRows=[199,227,255,283,311];
  hideSectionRows(727,1325,boil.length,boilRows,331);
  boil.forEach((v,i)=>{
   const y=boilRows[i]+7;
   centerS(v.name,735,975,y,9.0);
   centerS(v.amount?`${formatAmount(v.amount)} g`:'',1001,1117,y,9.0);
   const use=clean(v.use||"Kochen");
   const boilLabel=use==="Whirlpool"?"Whirlpool":use==="Stopfen"?"stopfen":clean(v.time);
   centerS(boilLabel,1136,1307,y,9.0);
  });
  // Gärung: nur tatsächlich befüllte Schritte anzeigen.
  const durationDays=value=>{const text=clean(value).toLocaleLowerCase('de-CH');if(!text)return '';const match=text.match(/[0-9]+(?:[.,][0-9]+)?/);if(!match)return text;let n=Number(match[0].replace(',','.'));if(/wochen|woche|weeks|week/.test(text))n*=7;else if(/monate|monat|months|month/.test(text))n*=30;else if(/jahre|jahr|years|year/.test(text))n*=365;return formatAmount(n)};
  const fermentationRows=[488,535,582,629,676];
  hideSectionRows(85,680,fermentation.length,fermentationRows,694);
  fermentation.forEach((v,i)=>{
   const y=fermentationRows[i]+7;
   centerS(v.temp,175,342,y,9.2);
   centerS(durationDays(v.time),410,572,y,9.2);
  });
  // Karbonisierung / Lagerung. Eingaben in Wochen/Monaten werden für die Vorlage in Tage umgerechnet.
  const volume=Number(String(recipe.finishedVolume??'').replace(',','.'));
  const sugar=Number(String(recipe.bottleSugar??'').replace(',','.'));
  const sugarPerLiter=volume>0&&Number.isFinite(sugar)?(sugar/volume):null;
  centerS(sugarPerLiter!==null?formatAmount(sugarPerLiter):'',835,1245,510,9.5);
  centerS(recipe.bottleConditioning?.temp||'',1023,1135,579,9.0);
  centerS(durationDays(recipe.bottleConditioning?.duration),1170,1268,579,9.0);
  centerS(recipe.aging?.temp||'',925,1135,653,9.0);
  centerS(durationDays(recipe.aging?.duration),1170,1268,653,9.0);
  // Notizen / Tipps: vier Zeilen im durchgehenden Feld am Seitenende.
  const hopNotes=(recipe.ingredients?.hopfen||[]).filter(v=>clean(v.note)).map(v=>`${v.name||'Hopfen'}: ${v.note}`).join(' · ');
  const otherIngredients=(recipe.ingredients?.weitere||[]).filter(v=>clean(v.name)||clean(v.amount)).map(v=>`${v.name||'Zutat'} ${v.amount?`${v.amount} g`:''}`.trim()).join(' · ');
  const noteLines=[
   [`Status: ${beer.status||'Geplant'}`,`Einmaischen: ${recipe.mashInTemp||'–'} °C / ${recipe.mashInTime||'–'} min`].join('  ·  '),
   [`Hopfenkochzeit: ${recipe.totalBoilTime||'–'} min`,`Anstellwürze: ${recipe.wortPlato||'–'} °P`,`Fertige Biermenge: ${recipe.finishedVolume||'–'} Liter`].join('  ·  '),
   hopNotes,
   otherIngredients
  ].filter(Boolean);
  [858,902,946,970].forEach((y,i)=>{if(noteLines[i])writeS(noteLines[i],150,y,8.8,1160)});
  const safeName=clean(beer.name).replace(/[^a-z0-9äöüß_-]+/gi,"-").replace(/^-|-$/g,"")||"Bierrezept";
  doc.save(`${safeName}-Rezept-Brauerei-Hoti.pdf`);
 }catch(err){alert(err.message||"Das PDF konnte nicht erstellt werden.")}finally{if(button){button.disabled=false;button.textContent="PDF-Rezept"}}
}

function buildAlcoholUI(){
 const root=$("view-progress");if(!root||root.dataset.alcoholBuilt==="1")return;root.dataset.alcoholBuilt="1";
 root.innerHTML=`<div class="alcohol-page">
  <div class="heading"><div><div class="eyebrow">FORTSCHRITT</div><h2>Alkohol-Auswertung</h2><div class="muted small">Unabhängig von deinen To-do-Aufgaben · Reinalkohol in Gramm</div></div></div>
  <section class="recipe-section alcohol-entry-section"><h3>Alkoholkonsum erfassen</h3>
   <button type="button" class="alcohol-zero" id="alcohol-zero">○ <span>An diesem Tag nichts getrunken</span><small>0.0 g Reinalkohol</small></button>
   <form id="alcohol-form" class="alcohol-form"><div class="alcohol-date-picker" style="display:block;margin:0 0 18px 0;max-width:360px"><label for="alcohol-date" style="display:block;font-weight:600">Datum auswählen</label><input id="alcohol-date" type="date" required style="display:block;width:100%;margin-top:8px;min-height:48px"></div><div class="alcohol-form-row"><label>Drink<select id="alcohol-drink" required><option value="Bier">Bier</option><option value="Wein">Wein</option><option value="Met">Met</option><option value="Whisky/Gin">Whisky/Gin</option><option value="Likör">Likör</option><option value="Aperol/Suser">Aperol/Suser</option></select></label><label>Menge (dl)<input id="alcohol-amount" type="number" min="0.1" step="0.1" placeholder="z. B. 5" required></label><button type="submit">Eintrag hinzufügen</button></div><div class="muted small" id="alcohol-entry-date"></div><div class="message" id="alcohol-message"></div></form>
   <div id="alcohol-today-entries" class="stack"></div>
  </section>
  <section class="recipe-section"><div class="heading"><div><h3>Letzte 14 Tage</h3><div class="muted small">Tägliche Gesamtmenge an Reinalkohol</div></div></div><div id="alcohol-chart"></div></section>
  <section class="recipe-section"><div class="heading"><h3>Erfasste Tage</h3><button type="button" class="secondary" id="alcohol-clear-all">Alle bisherigen Einträge löschen</button></div><p class="muted small">Du kannst für jeden Eintrag ein beliebiges Datum wählen. Der heutige Tag ist vorausgewählt.</p><div id="alcohol-history" class="stack"></div></section>
 </div>`;
 $("alcohol-date").value=today();$("alcohol-date").onchange=()=>{alcoholSelectedDate=$("alcohol-date").value||today();renderAlcohol()};
 $("alcohol-form").onsubmit=async e=>{e.preventDefault();alcoholSelectedDate=$("alcohol-date").value||today();const drink=$("alcohol-drink").value,amount=Number($("alcohol-amount").value);if(!Number.isFinite(amount)||amount<=0){msg("alcohol-message","Bitte eine Menge grösser als 0 dl eingeben.");return}try{await add("kp_alcohol_entries",{entry_date:alcoholSelectedDate,drink,amount_dl:amount});$("alcohol-amount").value="";await load();msg("alcohol-message","Eintrag hinzugefügt.")}catch(x){msg("alcohol-message",x.message)}};
 $("alcohol-clear-all").onclick=async()=>{if(!confirm("Wirklich alle bisherigen Fortschritt-/Alkoholeinträge endgültig löschen?"))return;try{const {error}=await db.from("kp_alcohol_entries").delete().eq("user_id",user.id);if(error)throw error;alcoholSelectedDate=today();$("alcohol-date").value=today();await load();msg("alcohol-message","Alle bisherigen Einträge wurden gelöscht.")}catch(x){msg("alcohol-message",x.message)}};
 $("alcohol-zero").onclick=async()=>{try{const d=$("alcohol-date").value||today();if(alcoholEntries.some(x=>x.entry_date===d)){msg("alcohol-message","Für diesen Tag ist bereits ein Eintrag vorhanden. Bitte ergänze ihn bei Bedarf.");return}await add("kp_alcohol_entries",{entry_date:d,drink:"Heute nichts getrunken",amount_dl:0});alcoholSelectedDate=d;await load();msg("alcohol-message","0.0 g für den gewählten Tag erfasst.")}catch(x){msg("alcohol-message",x.message)}};
}
const alcoholPercent={"Bier":5,"Wein":12,"Met":15,"Whisky/Gin":40,"Likör":25,"Aperol/Suser":8,"Heute nichts getrunken":0};
const alcoholGrams=x=>Number(x.amount_dl||0)*100*(Number(alcoholPercent[x.drink]||0)/100)*0.789;
const alcoholDayTotal=d=>alcoholEntries.filter(x=>x.entry_date===d).reduce((n,x)=>n+alcoholGrams(x),0);
const alcoholClass=g=>g===0?"alcohol-green":g>24?"alcohol-red":"alcohol-orange";
const alcoholDateLabel=d=>new Date(d+"T12:00:00").toLocaleDateString("de-CH",{weekday:"long",day:"2-digit",month:"long",year:"numeric"});
function renderAlcohol(){
 const root=$("view-progress");if(!root||root.dataset.alcoholBuilt!=="1")return;
 if(!alcoholReady){$("alcohol-chart").innerHTML=empty("Bitte zuerst die SQL-Datei alcohol_setup.sql im Supabase SQL Editor ausführen. Danach werden die Einträge gespeichert.");$("alcohol-history").innerHTML="";$("alcohol-today-entries").innerHTML="";msg("alcohol-entry-date","Datenbanktabelle noch nicht eingerichtet.");return}
 if(!alcoholSelectedDate)alcoholSelectedDate=today();
 if($("alcohol-date")&&!$("alcohol-date").value)$("alcohol-date").value=alcoholSelectedDate;
 $("alcohol-entry-date").textContent="Eintrag für: "+alcoholDateLabel(alcoholSelectedDate)+(alcoholSelectedDate===today()?" (heute)":" (Ergänzung eines vergangenen Tages)");
 const todays=alcoholEntries.filter(x=>x.entry_date===today()).sort((a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||"")));
 $("alcohol-zero").disabled=todays.length>0;$("alcohol-zero").classList.toggle("selected",todays.some(x=>x.drink==="Heute nichts getrunken"));
 $("alcohol-today-entries").innerHTML=todays.length?`<div class="alcohol-total">Heute insgesamt: <strong>${alcoholDayTotal(today()).toFixed(1)} g</strong> Reinalkohol</div>`+todays.map(x=>`<div class="item alcohol-entry-item"><div class="item-main"><b>${esc(x.drink)}</b><div class="meta">${Number(x.amount_dl||0).toFixed(1)} dl · ${alcoholGrams(x).toFixed(1)} g Reinalkohol</div></div></div>`).join(""):empty("Für heute ist noch nichts eingetragen.");
 const days=Array.from({length:14},(_,i)=>{let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-13+i);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`});
 const vals=days.map(d=>({date:d,total:alcoholDayTotal(d)})),max=Math.max(24,...vals.map(x=>x.total));
 $("alcohol-chart").innerHTML=`<div class="chart alcohol-chart">${vals.map(x=>{const cls=alcoholClass(x.total),height=x.total===0?4:Math.max(5,Math.min(100,x.total/max*100));return `<div class="chart-day"><div class="chart-bar-wrap"><div class="chart-bar ${cls}" style="height:${height}%" title="${x.total.toFixed(1)} g Reinalkohol"></div></div><b>${x.total.toFixed(1)} g</b><span>${x.date.slice(5)}</span></div>`}).join("")}</div><div class="chart-legend alcohol-legend"><span><i class="legend-bar alcohol-green"></i> 0 g</span><span><i class="legend-bar alcohol-orange"></i> 0 bis 24 g</span><span><i class="legend-bar alcohol-red"></i> über 24 g</span></div>`;
 const dates=[...new Set(alcoholEntries.map(x=>x.entry_date))].sort((a,b)=>b.localeCompare(a));
 $("alcohol-history").innerHTML=dates.length?dates.map(d=>{const total=alcoholDayTotal(d),items=alcoholEntries.filter(x=>x.entry_date===d);return `<article class="item alcohol-history-item ${alcoholClass(total)}"><div class="item-main"><b>${esc(alcoholDateLabel(d))}</b><div class="meta">${items.map(x=>`${esc(x.drink)}: ${Number(x.amount_dl||0).toFixed(1)} dl`).join(" · ")}</div></div><strong>${total.toFixed(1)} g</strong><button type="button" class="secondary" data-alcohol-add="${d}">Ergänzen</button></article>`}).join(""):empty("Noch keine Tage erfasst.");
 document.querySelectorAll("[data-alcohol-add]").forEach(b=>b.onclick=()=>{alcoholSelectedDate=b.dataset.alcoholAdd;$("alcohol-date").value=alcoholSelectedDate;$("alcohol-entry-date").textContent="Eintrag für: "+alcoholDateLabel(alcoholSelectedDate)+" (Ergänzung eines vergangenen Tages)";$("alcohol-drink").focus();$("alcohol-form").scrollIntoView({behavior:"smooth",block:"center"})});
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

 const normalized=beers.map(b=>({...b,status:({"Sud geplant":"Geplant","Bier gebraut":"Gebraut","In Gärung":"In Reifung","Abgefüllt":"Gebraut","Fertig":"Gebraut"}[b.status]||b.status||"Geplant")}));
 $("beer-list-planned").innerHTML=normalized.filter(b=>b.status==="Geplant"||!["In Reifung","Gebraut"].includes(b.status)).map(beerCard).join("")||empty("Noch keine geplanten Sude.");
 $("beer-list-aging").innerHTML=normalized.filter(b=>b.status==="In Reifung").map(beerCard).join("")||empty("Aktuell keine Biere in Reifung.");
 $("beer-list-brewed").innerHTML=normalized.filter(b=>b.status==="Gebraut").map(beerCard).join("")||empty("Noch keine gebrauten Biere.");

 document.querySelectorAll("[data-edit-beer]").forEach(e=>e.onclick=()=>{
  const b=beers.find(x=>String(x.id)===String(e.dataset.editBeer));if(!b)return;
  const recipe=parseRecipe(b);if(!recipe){alert("Dieses ältere Bier enthält keine strukturierten Rezeptdaten zum Bearbeiten.");return}
  const form=$("beer-form"),set=(name,value)=>{if(form.elements[name])form.elements[name].value=value??""};
  form.reset();brewFormTools.resetIngredientRows();delete form.dataset.hiddenWeitere;set("beerName",b.name);set("beerStyle",b.style);set("alcohol",b.alcohol);
  set("beerStatus",({"Sud geplant":"Geplant","Bier gebraut":"Gebraut","Abgefüllt":"Gebraut","Fertig":"Gebraut"}[b.status]||b.status||"Geplant"));
  set("mashInTemp",recipe.mashInTemp);set("mashInTime",recipe.mashInTime);set("totalBoilTime",recipe.totalBoilTime);set("wortPlato",recipe.wortPlato);set("finishedVolume",recipe.finishedVolume);set("bottlingPlato",recipe.bottlingPlato);set("bottleSugar",recipe.bottleSugar);
  set("bottleDuration",recipe.bottleConditioning?.duration);set("bottleTemp",recipe.bottleConditioning?.temp);set("agingDuration",recipe.aging?.duration);set("agingTemp",recipe.aging?.temp);
  ["malz","hopfen","hefe","weitere"].forEach(k=>{const values=recipe.ingredients?.[k]||[];const wrap=form.querySelector(`[data-ingredient-rows="${k}"]`);while(wrap&&wrap.querySelectorAll(".recipe-row").length<Math.max(1,values.length))brewFormTools.addIngredientRow(k);const rows=[...form.querySelectorAll(`[data-ingredient="${k}"][data-field="name"]`)].map(el=>el.closest(".recipe-row"));values.forEach((v,i)=>{const row=rows[i];if(!row)return;const manufacturer=row.querySelector('[data-field="manufacturer"]');if(manufacturer)manufacturer.value=v.manufacturer||"";["name","amount","use","time","note"].forEach(field=>{const el=row.querySelector(`[data-field="${field}"]`);if(el){let value=v[field]??"";if(field==="amount"&&k==="malz")value=formatAmount(maltAmountInGrams(recipe,v.amount));if(field==="use"&&!value)value="Kochen";el.value=value;}});if(k==="hopfen")brewFormTools.updateHopfenRow(row);})});
  (recipe.rests||[]).forEach((v,i)=>{const t=form.querySelectorAll("[data-rest='time']")[i],p=form.querySelectorAll("[data-rest='temp']")[i];if(t)t.value=v.time||"";if(p)p.value=v.temp||""});
  (recipe.boil||[]).forEach((v,i)=>{const row=form.querySelectorAll('[data-ingredient="hopfen"][data-field="name"]')[i]?.closest(".recipe-row");if(row){const time=row.querySelector('[data-field="time"]'),note=row.querySelector('[data-field="note"]'),use=row.querySelector('[data-field="use"]');if(use&&v.use)use.value=v.use;if(time&&!time.value)time.value=v.time||"";if(note&&!note.value)note.value=v.note||"";brewFormTools.updateHopfenRow(row)}});
  (recipe.fermentation||[]).forEach((v,i)=>{const n=form.querySelectorAll("[data-ferment='name']")[i],t=form.querySelectorAll("[data-ferment='time']")[i],p=form.querySelectorAll("[data-ferment='temp']")[i];if(n)n.value=v.name||"";if(t)t.value=v.time||"";if(p)p.value=v.temp||""});
  form.dataset.editBeerId=b.id;form.querySelector('[type="submit"]').textContent="Änderungen speichern";
  msg("brew-message","Du bearbeitest jetzt dieses Rezept.");
  document.querySelectorAll("[data-brew-view]").forEach(nav=>nav.classList.toggle("active",nav.dataset.brewView==="create"));
  document.querySelectorAll(".brew-panel").forEach(panel=>panel.hidden=panel.id!=="brew-panel-create");
  form.scrollIntoView({behavior:"smooth",block:"start"});
 });

 document.querySelectorAll("[data-export-beer]").forEach(e=>e.onclick=()=>{const b=beers.find(x=>String(x.id)===String(e.dataset.exportBeer));if(b)exportBeerPDF(b)});
 document.querySelectorAll("[data-del-beer]").forEach(e=>e.onclick=async()=>{if(!confirm("Dieses Bier endgültig löschen?"))return;try{await req(db.from("kp_beers").delete().eq("id",e.dataset.delBeer));await load()}catch(x){msg("app-message",x.message)}});
 document.querySelectorAll("[data-beer-next]").forEach(e=>e.onclick=async()=>{const b=beers.find(x=>String(x.id)===String(e.dataset.beerNext));if(!b)return;const status=b.status==="Geplant"||b.status==="Sud geplant"||b.status==="In Gärung"?"In Reifung":"Gebraut";try{await req(db.from("kp_beers").update({status}).eq("id",b.id));await load()}catch(x){msg("app-message",x.message)}});
 $("idea-list").innerHTML=ideas.map(i=>`<article class="item"><div class="item-main"><b>${esc(i.title)}</b><div class="meta">${esc(i.notes)}</div></div><button class="secondary" data-del-idea="${i.id}">Löschen</button></article>`).join("")||empty("Noch keine Ideen.");document.querySelectorAll("[data-del-idea]").forEach(e=>e.onclick=async()=>{try{await req(db.from("kp_ideas").delete().eq("id",e.dataset.delIdea));await load()}catch(x){msg("app-message",x.message)}});
 if($("progress-total-tasks"))$("progress-total-tasks").textContent=done.length;if($("progress-total-minutes"))$("progress-total-minutes").textContent=done.reduce((n,x)=>n+Number(x.minutes||0),0)+" min";
 const openPanel=$("task-panel-open"),stats=openPanel?.querySelector(":scope > .stats"),openHeading=openPanel?[...openPanel.querySelectorAll("h3")].find(h=>h.textContent.trim()==="Offene Aufgaben"):null;if(stats&&openHeading)openPanel.insertBefore(stats,openHeading);

 renderAlcohol();inventoryRender();
}
async function dailyLoad(){let x=daily.find(r=>r.entry_date===$("daily-date").value);for(let i=1;i<=5;i++)$("daily-"+i).value=x?.["answer"+i]||""}
let activeAuthUserId=null,authListenerAttached=false;
async function enter(){
 if(!user?.id)return;
 if(activeAuthUserId===user.id)return;
 activeAuthUserId=user.id;
 const login=$("login"),workspace=$("workspace"),date=$("daily-date");
 if(login)login.hidden=true;if(workspace)workspace.hidden=false;if(date)date.value=today();
 try{await load();await dailyLoad()}catch(e){msg("app-message",e.message||"Die App-Daten konnten nicht geladen werden.")}
}
async function init(){
 if(!ok){msg("auth-message","Supabase-Konfiguration fehlt: Bitte config.js mit URL und öffentlichem Key prüfen.");return}
 if(!window.supabase){msg("auth-message","Supabase konnte nicht geladen werden. Bitte die Internetverbindung prüfen.");return}
 try{
  if(!db)db=window.supabase.createClient(c.supabaseUrl,c.supabaseAnonKey);
  if(!authListenerAttached){
   authListenerAttached=true;
   db.auth.onAuthStateChange((_event,session)=>{
    setTimeout(()=>{
     if(session){user=session.user;enter()}
     else{user=null;activeAuthUserId=null;if($("workspace"))$("workspace").hidden=true;if($("login"))$("login").hidden=false}
    },0);
   });
  }
  const {data,error}=await db.auth.getSession();
  if(error)throw error;
  if(data?.session){user=data.session.user;await enter()}
 }catch(e){msg("auth-message","Anmeldung konnte nicht initialisiert werden: "+(e.message||e))}
}
const authForm=$("auth-form");
if(authForm)authForm.onsubmit=async e=>{
 e.preventDefault();
 try{
  if(!db){await init();if(!db)return}
  const email=$("email")?.value?.trim()||"",password=$("password")?.value||"";
  if(!email||!password){msg("auth-message","Bitte E-Mail-Adresse und Passwort eingeben.");return}
  const {data,error}=await db.auth.signInWithPassword({email,password});
  if(error)throw error;
  user=data.user;await enter();msg("auth-message","");
 }catch(x){msg("auth-message",x.message||"Anmeldung fehlgeschlagen.")}
};
const signupButton=$("signup");
if(signupButton)signupButton.onclick=async()=>{
 try{
  if(!db){await init();if(!db)return}
  const email=$("email")?.value?.trim()||"",password=$("password")?.value||"";
  if(!email||!password){msg("auth-message","Bitte E-Mail-Adresse und Passwort eingeben.");return}
  const {data,error}=await db.auth.signUp({email,password});
  if(error)throw error;
  msg("auth-message",data?.session?"Konto erstellt und angemeldet.":"Konto erstellt. Falls nötig, E-Mail bestätigen und danach anmelden.");
 }catch(x){msg("auth-message",x.message||"Registrierung fehlgeschlagen.")}
};
const logoutButton=$("logout");
if(logoutButton)logoutButton.onclick=async()=>{try{if(db)await db.auth.signOut()}catch(x){msg("app-message",x.message||"Abmeldung fehlgeschlagen.")}};
// Auth wird vor dem Aufbau der übrigen Module gestartet, damit ein UI-Fehler den Login nicht blockiert.
init();
 buildBrewery();
 buildAlcoholUI();
 // Delegierte Ereignisse: bleiben auch dann aktiv, wenn die Aufgabenliste neu aufgebaut wird.
 const taskList=$("task-list");
 taskList.addEventListener("click",e=>{
  const edit=e.target.closest("[data-edit-task]");
  if(edit){editingId=edit.dataset.editTask;render();const title=taskList.querySelector(`[data-edit-form="${CSS.escape(edit.dataset.editTask)}"] input[name="title"]`);if(title){title.focus();title.select()}return}
  if(e.target.closest("[data-cancel-edit]")){editingId=null;render()}
 });
 taskList.addEventListener("submit",async e=>{
  const form=e.target.closest("[data-edit-form]");if(!form)return;
  e.preventDefault();
  const fd=new FormData(form),id=form.dataset.editForm;
  const title=String(fd.get("title")||"").trim(),minutes=Number(fd.get("minutes"));
  if(!title||!Number.isFinite(minutes)||minutes<1){msg("app-message","Bitte Aufgabenname und Zeitaufwand korrekt ausfüllen.");return}
  const save=form.querySelector('button[type="submit"]');if(save){save.disabled=true;save.textContent="Speichert …"}
  try{
   await req(db.from("kp_tasks").update({title,priority:fd.get("priority"),minutes,due_date:fd.get("due_date")||null}).eq("id",id).select("id").single());
   editingId=null;msg("app-message","Aufgabe aktualisiert.");await load();
  }catch(x){if(save){save.disabled=false;save.textContent="Speichern"}msg("app-message","Aufgabe konnte nicht gespeichert werden: "+(x.message||x))}
 });
 document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".view").forEach(x=>x.hidden=x.id!=="view-"+b.dataset.view)});
 document.querySelectorAll("[data-task-view]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-task-view]").forEach(x=>x.classList.toggle("active",x===b));document.querySelectorAll(".task-panel").forEach(x=>x.hidden=x.id!=="task-panel-"+b.dataset.taskView)});
 $("task-form").onsubmit=async e=>{e.preventDefault();try{await add("kp_tasks",{title:$ ("task-title").value,minutes:+$ ("task-minutes").value,priority:$ ("task-priority").value,due_date:$ ("task-due").value||null,completed:false});e.target.reset();$ ("task-minutes").value=30;await load();document.querySelector('[data-task-view="open"]').click()}catch(x){msg("app-message",x.message)}};
 
 $("daily-date").onchange=dailyLoad;$("daily-form").onsubmit=async e=>{e.preventDefault();try{let r={user_id:user.id,entry_date:$ ("daily-date").value};for(let i=1;i<=5;i++)r["answer"+i]=$ ("daily-"+i).value;let{error}=await db.from("kp_daily").upsert(r,{onConflict:"user_id,entry_date"});if(error)throw error;await load();msg("daily-message","Tagesabschluss gespeichert.")}catch(x){msg("daily-message",x.message)}};
 $("export-csv").onclick=()=>{let rows=[["Datum","Erreicht","Gelernt","Verbessert","Zeit verschwendet","Morgen besser machen"],...daily.map(x=>[x.entry_date,...[1,2,3,4,5].map(i=>x["answer"+i]||"")])],csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\r\n"),a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="klarplan-tagesabschluesse.csv";a.click();URL.revokeObjectURL(a.href)};
 $("idea-form").onsubmit=async e=>{e.preventDefault();try{await add("kp_ideas",{title:$ ("idea-title").value,notes:$ ("idea-notes").value});e.target.reset();await load()}catch(x){msg("app-message",x.message)}};
})();
