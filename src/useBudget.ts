import {useEffect,useState} from "react";
import {blank,monthAt,totals} from "./budget.mjs";
import {demoBudget} from "./demo.mjs";
import type {Bill,Jar,Month} from "./types.mjs";
import {ding} from "./audio.mjs";
import {money,uid} from "./format";
import {addBills,changeMonth,removeBill} from "./mutations.mjs";

const today=new Date(), now=today.getFullYear()+"-"+String(today.getMonth()+1).padStart(2,"0");
export function useBudget(){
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
  return nextId;
 }
 function deposit(jar:Jar,cents:number){
  updateMonth(m=>({...m,deposits:[...m.deposits,{id:jar.id,cents}]}));
  setPlaying({id:jar.id,stamp:Date.now()});ding(budget.sound);setStatus(money(cents)+" añadidos a "+jar.name+".");
 }
 function selectMonth(value:string){if(monthAt(value,0)){setSelected(value);setStatus("");}}
 function toggleSound(){setBudget(prev=>({...prev,sound:!prev.sound}));if(!budget.sound)ding(true);}
 return {budget,selected,status,playing,month,margin,updateMonth,add,remove,saveJar,deposit,selectMonth,toggleSound};
}
