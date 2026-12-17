import {useEffect,useState} from "react";
import {blank,monthAt,totals} from "./budget.mjs";
import {demoBudget} from "./demo.mjs";
import type {Bill,Jar,Month} from "./types.mjs";
import {ding} from "./audio.mjs";
import {money,uid} from "./format";
import {BudgetPanel} from "./BudgetPanel";
import {Jars} from "./Jars";
import {addBills,changeMonth,removeBill} from "./mutations.mjs";

const today=new Date(), now=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0");
export function App(){
 const [budget,setBudget]=useState(()=>demoBudget(now)),[selected,setSelected]=useState(now),[status,setStatus]=useState(""),[playing,setPlaying]=useState<{id:string;stamp:number}|null>(null);
 const month=budget.months[selected]??blank(),{margin}=totals(month);
 useEffect(()=>{if(!playing)return;const id=window.setTimeout(()=>setPlaying(null),760);return()=>window.clearTimeout(id);},[playing]);
 function updateMonth(recipe:(month:Month)=>Month){
  setBudget(prev=>changeMonth(prev,selected,recipe));
 }
 function add(entries:{month:string;bill:Bill}[]){
  setBudget(prev=>addBills(prev,entries));
 }
 function remove(bill:Bill){
  if(bill.planId&&!window.confirm("¿Quitar todas las cuotas de «"+bill.name+"», incluidas las de otros meses?"))return;
  setBudget(prev=>removeBill(prev,selected,bill));
  setStatus(bill.planId?"Plan de cuotas quitado.":"Gasto quitado.");
 }
 function saveJar(input:Pick<Jar,"name"|"goal"|"color">,id?:string){
  const nextId=id??uid();
  setBudget(prev=>({...prev,jars:id?prev.jars.map(j=>j.id===id?{...j,...input}:j):[...prev.jars,{...input,id:nextId}]}));
  setStatus(id?"Hucha actualizada.":"Hucha creada: "+input.name+".");
  if(!id)requestAnimationFrame(()=>[...document.querySelectorAll<HTMLButtonElement>(".jarcard button.strong")].at(-1)?.focus());
 }
 function deposit(jar:Jar,cents:number){
  updateMonth(m=>({...m,deposits:[...m.deposits,{id:jar.id,cents}]}));
  setPlaying({id:jar.id,stamp:Date.now()});ding(budget.sound);setStatus(money(cents)+" añadidos a "+jar.name+".");
 }
 return <main className="shell">
  <header className="head"><span className="badge" id="mode">Demo · datos ficticios</span><label className="month">Mes<input id="month" type="month" value={selected} onChange={e=>{const value=e.target.value;if(monthAt(value,0)){setSelected(value);setStatus("");}}}/></label></header>
  <section className="hero" aria-labelledby="title"><div><h1 id="title">Huchita</h1></div><div id="marginbox" className={margin<0?"negative":undefined}><span>Margen sin repartir</span><br/><strong id="margin">{money(margin)}</strong><p id="marginnote" className="quiet">{margin<0?"Tu plan supera los ingresos de este mes.":""}</p></div></section>
  <div className="layout"><BudgetPanel month={month} months={budget.months} selected={selected} onValue={(field,value)=>updateMonth(m=>({...m,[field]:value}))} onAdd={add} onRemove={remove}/><Jars jars={budget.jars} months={budget.months} margin={margin} onSave={saveJar} onDeposit={deposit} playing={playing?.id??null}/></div>
  <footer className="foot"><p id="status" className="status" role="status">{status}</p><div className="footline"><small id="privacy">Demo con datos ficticios. Se reinicia al recargar.</small><button id="sound" type="button" aria-pressed={budget.sound} onClick={()=>{setBudget(prev=>({...prev,sound:!prev.sound}));if(!budget.sound)ding(true);}}>Sonido: {budget.sound?"sí":"no"}</button></div></footer>
 </main>;
}
