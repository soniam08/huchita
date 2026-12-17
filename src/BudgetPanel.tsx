import {useRef,useState,type FormEvent,type ChangeEvent} from "react";
import {expenseType,installmentSchedule,parseMoney,totals} from "./budget.mjs";
import {asInput,money,monthLabel,uid} from "./format";
import type {Bill,Month,Months} from "./types.mjs";
import {Charts} from "./Charts";

type Add=(bills:{month:string;bill:Bill}[])=>void;
export function BudgetPanel({month,months,selected,onValue,onAdd,onRemove}:{month:Month;months:Months;selected:string;onValue:(k:"income"|"free",v:number)=>void;onAdd:Add;onRemove:(bill:Bill)=>void}){
 const {fixed,punctual,after,saved}=totals(month),nameRef=useRef<HTMLInputElement>(null);
 return <details className="panel budget" id="budget"><summary>Mi presupuesto</summary>
  <section className="totals" aria-label="Resumen del mes"><div>Ingresos<output id="tin">{money(month.income)}</output></div><div>Gastos fijos<output id="tfixed">{money(fixed)}</output></div><div className="total-punctual">Gastos puntuales<output id="tpunctual">{money(punctual)}</output></div><div className="after-expenses">Después de gastos<output id="tafter">{money(after)}</output></div><div>A las huchas<output id="tjar">{money(saved)}</output></div><div>Para gastar<output id="tfree">{money(month.free)}</output></div></section>
  <div className="formline" key={selected}><BudgetField name="income" label="Ingresos (€)" initial={month.income} onValue={onValue}/><BudgetField name="free" label="Reserva para gastar (€)" initial={month.free} onValue={onValue}/></div>
  <ExpenseForm selected={selected} onAdd={onAdd} nameRef={nameRef}/>
  <ul className="bills" id="bills">{month.bills.map((bill,index)=><li key={bill.id??index}><span>{bill.name}
   {expenseType(bill.type)==="punctual"&&<small className="bill-tag">Puntual</small>}
   {bill.planId!==undefined&&<small className="bill-detail">Cuota {bill.part} de {bill.parts} · total {money(bill.total)}</small>}</span>
   <span className="bill-amount">{money(bill.cents)}</span>
   <button type="button" aria-label={(bill.planId?"Quitar plan: ":"Quitar gasto: ")+bill.name} onClick={()=>{onRemove(bill);nameRef.current?.focus();}}>{bill.planId?"Quitar plan":"Quitar"}</button></li>)}</ul>
  <p className="quiet" id="nobills" hidden={month.bills.length>0}>Todavía no hay pagos anotados.</p>
  <Charts month={month} months={months} selected={selected}/>
 </details>;
}
function BudgetField({name,label,initial,onValue}:{name:"income"|"free";label:string;initial:number;onValue:(k:"income"|"free",v:number)=>void}){
 function update(e:ChangeEvent<HTMLInputElement>){
  const n=parseMoney(e.currentTarget.value);
  e.currentTarget.setCustomValidity(n===null?"Escribe un importe no negativo con hasta dos decimales.":"");
  if(n!==null)onValue(name,n);
 }
 return <label>{label}<input id={name} defaultValue={asInput(initial)} inputMode="decimal" maxLength={24} autoComplete="off" onChange={update} onBlur={e=>{if(!e.currentTarget.checkValidity())e.currentTarget.reportValidity();}}/></label>;
}
function ExpenseForm({selected,onAdd,nameRef}:{selected:string;onAdd:Add;nameRef:React.RefObject<HTMLInputElement|null>}){
 const [type,setType]=useState("fixed"),[amount,setAmount]=useState(""),[split,setSplit]=useState(false),[count,setCount]=useState("3"),[feedback,setFeedback]=useState({month:"",text:""});
 const value=parseMoney(amount),term=Number(count),plan=split&&value!==null?installmentSchedule(value,term,selected):[],monthsRef=useRef<HTMLInputElement>(null);
 const summary=plan.length&&value!==null?plan.length+" cuotas · Total "+money(value)
  :value===null||value<=0?"Introduce el importe total para ver las cuotas."
  :!Number.isInteger(term)||term<2||term>60?"Elige entre 2 y 60 meses."
  :value<term?"El importe es demasiado pequeño para ese número de cuotas."
  :"Elige un plazo que quepa en el calendario.";
 const clearFeedback=()=>setFeedback({month:selected,text:""});
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=e.currentTarget, name=nameRef.current?.value.trim();
  if(!name){nameRef.current?.setCustomValidity("Escribe un nombre.");nameRef.current?.reportValidity();return;}
  const moneyInput=form.elements.namedItem("billvalue") as HTMLInputElement;
  if(value===null||value<=0){moneyInput.setCustomValidity("Escribe un importe mayor que cero, con hasta dos decimales.");moneyInput.reportValidity();return;}
  if(split&&!plan.length){monthsRef.current?.setCustomValidity("Elige un plazo válido para este importe.");monthsRef.current?.reportValidity();return;}
  const planId=uid(),kind=expenseType(type);
  onAdd(split?plan.map((p,i)=>({month:p.month,bill:{id:uid(),name,type:kind,cents:p.cents,planId,part:i+1,parts:plan.length,total:value}})):[{month:selected,bill:{id:uid(),name,type:kind,cents:value}}]);
  form.reset();setAmount("");setType("fixed");setCount("3");setSplit(false);
  setFeedback({month:selected,text:split?"Gasto repartido entre los meses.":"Gasto añadido."});
 }
 return <form id="billform" className="billform" onSubmit={submit}>
  <div className="bill-fields">
   <div className="field bill-type"><label htmlFor="billtype">Tipo de gasto</label><select id="billtype" name="billtype" value={type} onChange={e=>setType(e.target.value)}><option value="fixed">Fijo</option><option value="punctual">Puntual</option></select></div>
   <div className="field bill-name"><label htmlFor="billname">Concepto del gasto</label><input ref={nameRef} id="billname" name="billname" type="text" inputMode="text" autoComplete="off" autoCapitalize="sentences" maxLength={45} placeholder="Ej.: Luz o un regalo" required onInput={e=>{e.currentTarget.setCustomValidity("");clearFeedback();}}/></div>
   <div className="field bill-total"><label htmlFor="billvalue">Importe total (€)</label><input id="billvalue" name="billvalue" type="text" maxLength={24} inputMode="decimal" autoComplete="off" placeholder="0,00" required value={amount} onChange={e=>{e.target.setCustomValidity("");monthsRef.current?.setCustomValidity("");setAmount(e.target.value);}}/></div>
  </div>
  <label className="split-choice"><input type="checkbox" id="split-bill" aria-controls="split-fields" checked={split} onChange={e=>{monthsRef.current?.setCustomValidity("");setSplit(e.target.checked);}}/> Fraccionar en cuotas mensuales</label>
  <div id="split-fields" hidden={!split}><label htmlFor="split-months">Número de meses</label><input ref={monthsRef} id="split-months" type="number" inputMode="numeric" min="2" max="60" step="1" value={count} disabled={!split} required={split} onChange={e=>{e.target.setCustomValidity("");setCount(e.target.value);}}/>
   <p className="quiet split-hint" id="split-start">{split?"La primera cuota va en "+monthLabel(selected,"long")+".":""}</p>
   <p className="quiet split-hint" id="split-summary" aria-live="polite">{split?summary:""}</p>
   <ol id="split-preview" className="split-preview" tabIndex={0} aria-label="Importe de cada cuota por mes">{plan.map(p=><li key={p.month}><span>{monthLabel(p.month,"long")}</span><strong>{money(p.cents)}</strong></li>)}</ol>
  </div>
  <button type="submit" className="strong add-expense">Añadir gasto</button><p className="status bill-feedback" id="bill-feedback" role="status">{feedback.month===selected?feedback.text:""}</p>
 </form>;
}
