import type {Jar,JarColor} from "./types.mjs";
import {parseMoney,blank,expenseType,totals,savings,monthAt,installmentSchedule} from "./budget.mjs";
import {loadBudget,saveBudget} from "./storage.mjs";
import {$,money,asInput,make} from "./dom.mjs";
import {renderCharts} from "./charts.mjs";
import {ding} from "./audio.mjs";

const today=new Date(), now=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0");
const DEMO=true;
const COZY_PIG=new URL("./assets/pig.webp",import.meta.url).href;
const {state,loadError}=loadBudget(now,DEMO);
let selected=now, active: string | null=null, playing: string | null=null, storageError=false;
const month=()=>state.months[selected]??blank();
const editMonth=()=>state.months[selected]??(state.months[selected]=blank());
const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
function say(message: string,err=false){$("status").textContent=message;$("status").classList.toggle("error",err);}
function save(){
  if(!DEMO&&!loadError)try{saveBudget(state);}catch{storageError=true;}
  if(loadError||storageError)$("privacy").textContent="No se ha podido guardar en este navegador. Los cambios de esta sesión pueden perderse.";
}
function syncInputs(){$("income").value=asInput(month().income);$("free").value=asInput(month().free);}
function renderTotals(){
  const m=month(),{fixed,punctual,after,saved,margin}=totals(m);
  $("margin").textContent=money(margin);$("tin").textContent=money(m.income);$("tfixed").textContent=money(fixed);$("tpunctual").textContent=money(punctual);$("tafter").textContent=money(after);$("tjar").textContent=money(saved);$("tfree").textContent=money(m.free);
  $("marginbox").classList.toggle("negative",margin<0);
  $("marginnote").textContent=margin<0?"Tu plan supera los ingresos de este mes.":"";
  renderCharts(m,state.months,selected);
}
function renderBills(){
  const list=$("bills"); list.replaceChildren(); $("nobills").hidden=month().bills.length>0;
  for(const entry of month().bills){
    const isPlan=!!entry.planId;
    const row=make("li"), remove=make("button","",isPlan?"Quitar plan":"Quitar");remove.type="button";remove.setAttribute("aria-label",(isPlan?"Quitar plan: ":"Quitar gasto: ")+entry.name);
    remove.onclick=()=>{
      if(isPlan){
        if(!window.confirm("¿Quitar todas las cuotas de «"+entry.name+"», incluidas las de otros meses?"))return;
        for(const m of Object.values(state.months))if(m)m.bills=m.bills.filter(x=>x.planId!==entry.planId);
      }else{const m=editMonth();m.bills=m.bills.filter(x=>x.id!==entry.id);}
      save();renderTotals();renderBills();$("billname").focus();say(isPlan?"Plan de cuotas quitado.":"Gasto quitado.");
    };
    const label=make("span","",entry.name);
    if(expenseType(entry.type)==="punctual")label.append(make("small","bill-tag","Puntual"));
    if(entry.planId!==undefined)label.append(make("small","bill-detail","Cuota "+entry.part+" de "+entry.parts+" · total "+money(entry.total)));
    row.append(label,make("span","bill-amount",money(entry.cents)),remove);list.append(row);
  }
}
function openDeposit(j: Jar){
  active=j.id;$("dtitle").textContent=j.name;$("available").textContent="Margen disponible: "+money(Math.max(0,totals(month()).margin));$("derr").textContent="";$("depvalue").value="";$("deposit").showModal();$("depvalue").focus();
}
function renderJars(focusId?: string){
  const grid=$("jars");grid.replaceChildren();
  if(!state.jars.length){grid.append(make("p","quiet empty","Crea tu primera hucha."));return;}
  for(const jar of state.jars){
    const card=make("article","jarcard");const stage=make("div","stage"+(playing===jar.id?" saving":""));stage.setAttribute("aria-hidden","true");const color=["sage","ivory"].includes(jar.color)?jar.color:"rose"; const pig=make("img","pig-figure "+color); pig.alt=""; pig.width=420; pig.height=407; pig.src=COZY_PIG; stage.append(pig);
    if(playing===jar.id){const coin=make("span","coin","€");stage.append(coin);setTimeout(()=>{if(playing===jar.id)playing=null;coin.remove();stage.classList.remove("saving");},760);}
    const amount=savings(state.months,jar.id);
    card.append(stage,make("h3","",jar.name),make("p","balance",money(amount)+(jar.goal?" de "+money(jar.goal):" ahorrados")));
    if(jar.goal){const bar=make("progress");bar.max=jar.goal;bar.value=Math.min(jar.goal,amount);bar.setAttribute("aria-label","Progreso: "+jar.name);card.append(bar);}
    const deposit=make("button","strong","Añadir dinero");deposit.type="button";deposit.setAttribute("aria-label","Añadir dinero a "+jar.name);deposit.onclick=()=>openDeposit(jar);
    const edit=make("button","edit","Editar hucha");edit.type="button";edit.setAttribute("aria-label","Editar hucha: "+jar.name);edit.onclick=()=>{active=jar.id;$("editname").value=jar.name;$("editgoal").value=asInput(jar.goal);$("editcolor").value=jar.color;$("editgoal").setCustomValidity("");$("edit").showModal();$("editname").focus();};
    card.append(deposit,edit);grid.append(card);if(jar.id===focusId)deposit.focus();
  }
}
function bindBudget(id: "income" | "free",field: "income" | "free"){const input=$(id);input.addEventListener("input",()=>{const value=parseMoney(input.value);input.setCustomValidity(value===null?"Escribe un importe no negativo con hasta dos decimales.":"");if(value!==null){editMonth()[field]=value;save();renderTotals();}});input.addEventListener("change",()=>{if(!input.checkValidity())input.reportValidity();});}
function resetValidation(el: HTMLInputElement){el.addEventListener("input",()=>el.setCustomValidity(""));}
function amountField(id: "billvalue" | "jargoal" | "editgoal",required=false){
  const el=$(id),n=parseMoney(el.value);
  if(n===null||(required&&n<=0)){el.setCustomValidity(required?"Escribe un importe mayor que cero, con hasta dos decimales.":"Escribe un importe no negativo con hasta dos decimales.");el.reportValidity();return null;}return n;
}
$("mode").textContent=DEMO?"Demo · datos ficticios":"Presupuesto privado";
$("back").hidden=!DEMO;
$("privacy").textContent=DEMO?"Demo con datos ficticios. Se reinicia al recargar.":"Solo en este navegador. Sin conexión al banco.";
if(loadError)$("privacy").textContent="No se han podido leer los datos previos. No se sobrescribirán en esta sesión.";
$("month").value=selected;
$("month").onchange=()=>{if(!monthAt($("month").value,0)){$("month").value=selected;return;}selected=$("month").value;$("bill-feedback").textContent="";renderSplit();$("income").setCustomValidity("");$("free").setCustomValidity("");syncInputs();renderTotals();renderBills();renderJars();say("");};
bindBudget("income","income");bindBudget("free","free");
$("billname").addEventListener("input",()=>$("bill-feedback").textContent="");
(["billvalue","jargoal","editgoal","jarname","billname","editname"] as const).forEach(id=>resetValidation($(id)));
function cleanName(id: "billname" | "jarname" | "editname"){const el=$(id),v=el.value.trim();if(!v){el.setCustomValidity("Escribe un nombre.");el.reportValidity();}return v;}
const fullMonthName=new Intl.DateTimeFormat("es-ES",{month:"long",year:"numeric",timeZone:"UTC"});
const longMonth=(key: string)=>fullMonthName.format(new Date(key+"-01T00:00:00Z"));
function renderSplit(){
  const enabled=$("split-bill").checked, input=$("split-months"), preview=$("split-preview");
  $("split-fields").hidden=!enabled;input.disabled=!enabled;input.required=enabled;
  preview.replaceChildren();if(!enabled)return;
  $("split-start").textContent="La primera cuota va en "+longMonth(selected)+".";
  const value=parseMoney($("billvalue").value), count=Number(input.value), plan=value===null?[]:installmentSchedule(value,count,selected);
  $("split-summary").textContent=plan.length&&value!==null?plan.length+" cuotas · Total "+money(value)
    :value===null||value<=0?"Introduce el importe total para ver las cuotas."
    :!Number.isInteger(count)||count<2||count>60?"Elige entre 2 y 60 meses."
    :value<count?"El importe es demasiado pequeño para ese número de cuotas."
    :"Elige un plazo que quepa en el calendario.";
  for(const entry of plan){
    const row=make("li");row.append(make("span","",longMonth(entry.month)),make("strong","",money(entry.cents)));preview.append(row);
  }
}
$("split-bill").onchange=renderSplit;
$("billvalue").addEventListener("input",()=>{$("split-months").setCustomValidity("");renderSplit();});
$("split-months").addEventListener("input",()=>{$("split-months").setCustomValidity("");renderSplit();});
$("month").addEventListener("change",()=>$("split-months").setCustomValidity(""));
$("billform").onsubmit=e=>{
  e.preventDefault();const name=cleanName("billname"),cents=amountField("billvalue",true);if(!name||cents===null)return;
  const type=expenseType($("billtype").value), split=$("split-bill").checked;
  if(split){
    const input=$("split-months"), plan=installmentSchedule(cents,Number(input.value),selected);
    if(!plan.length){input.setCustomValidity("Elige un plazo válido para este importe.");input.reportValidity();return;}
    const planId=uid();
    for(const [index,entry] of plan.entries()){
      const m=state.months[entry.month]??(state.months[entry.month]=blank());
      m.bills.push({id:uid(),name,type,cents:entry.cents,planId,part:index+1,parts:plan.length,total:cents});
    }
  }else editMonth().bills.push({id:uid(),name,type,cents});
  $("billform").reset();$("split-months").setCustomValidity("");renderSplit();save();renderTotals();renderBills();
  $("bill-feedback").textContent=split?"Gasto repartido entre los meses.":"Gasto añadido.";
};
document.querySelectorAll<HTMLElement>("[data-name]").forEach(b=>b.onclick=()=>{$("jarname").setCustomValidity("");$("jarname").value=b.dataset.name!;$("jarname").focus();});
$("jarform").onsubmit=e=>{e.preventDefault();const name=cleanName("jarname"),goal=amountField("jargoal");if(!name||goal===null)return;const id=uid();state.jars.push({id,name,goal,color:$("jarcolor").value as JarColor});$("jarform").reset();save();$("newjar").close();renderJars(id);say("Hucha creada: "+name+".");};
$("openjar").onclick=()=>{$("newjar").showModal();$("jarname").focus();};
document.querySelectorAll<HTMLElement>("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close as "newjar" | "deposit" | "edit").close());
$("depositform").onsubmit=e=>{
  e.preventDefault();const cents=parseMoney($("depvalue").value);
  if(cents===null||cents<=0){$("derr").textContent="Introduce un importe mayor que cero con hasta dos decimales.";return;}
  if(cents>totals(month()).margin){$("derr").textContent="No hay margen para esa aportación. Prueba con un importe menor.";return;}
  const jar=state.jars.find(j=>j.id===active);if(!jar)return;
  editMonth().deposits.push({id:jar.id,cents});playing=jar.id;save();$("deposit").close();renderTotals();renderJars(jar.id);ding(state.sound);say(money(cents)+" añadidos a "+jar.name+".");
};
$("depvalue").oninput=()=>$("derr").textContent="";
$("editform").onsubmit=e=>{e.preventDefault();const name=cleanName("editname"),goal=amountField("editgoal");if(!name||goal===null)return;const jar=state.jars.find(j=>j.id===active);if(!jar)return;Object.assign(jar,{name,goal,color:$("editcolor").value as JarColor});save();$("edit").close();renderJars(jar.id);say("Hucha actualizada.");};
function showSound(){$("sound").textContent="Sonido: "+(state.sound?"sí":"no");$("sound").setAttribute("aria-pressed",String(state.sound));}
$("sound").onclick=()=>{state.sound=!state.sound;save();showSound();if(state.sound)ding(state.sound);};
showSound();renderSplit();syncInputs();renderTotals();renderBills();renderJars();
