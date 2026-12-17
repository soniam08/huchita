import type {CSSProperties} from "react";
import {budgetHistory,paymentGroups} from "./budget.mjs";
import type {Month,Months} from "./types.mjs";
import {money,monthLabel} from "./format";

const palette=["#d99b9c","#9db19b","#dfbd89","#aeb5cd","#d6a991","#b8a4c5","#afc6c3","#d4c49c"];
const colors={fixed:"var(--chart-rose)",punctual:"var(--chart-blue)",saved:"var(--chart-sage)"};
const Swatch=({color}:{color:string})=><i className="chart-swatch" aria-hidden="true" style={{"--swatch":color} as CSSProperties}/>;
const ratio=(a:number,b:number)=>b>0?a/b*100:0;
function Breakdown({month}:{month:Month}){
 const groups=paymentGroups(month.bills),total=groups.reduce((sum,entry)=>sum+entry.cents,0);
 let cumulative=0,fixedIndex=0;
 const entries=groups.map(entry=>{
   const oneOff=entry.type==="punctual",color=oneOff?colors.punctual:palette[fixedIndex++%palette.length];
   const start=ratio(cumulative,total);cumulative+=entry.cents;
   return {...entry,oneOff,color,stop:entry.cents>0&&total>0?`${color} ${start}% ${ratio(cumulative,total)}%`:null};
 });
 const stops=entries.flatMap(entry=>entry.stop?[entry.stop]:[]);
 return !entries.length?<p className="chart-empty">Todavía no hay gastos este mes.</p>:<>
   <div className="chart-donut" style={{background:stops.length?`conic-gradient(${stops.join(",")})`:"var(--chart-base)"}}>
     <div className="chart-center"><span>Total del mes</span><strong>{money(total)}</strong></div>
   </div>
   <ul className="chart-list" aria-label="Importes por concepto, de mayor a menor">{entries.map(e=><li key={e.type+e.name}><Swatch color={e.color}/><span className="chart-label">{e.name}{e.oneOff?<span className="chart-type-punctual">Puntual</span>:<span className="chart-sr"> (fijo)</span>}</span><span className="chart-amount">{money(e.cents)}</span></li>)}</ul>
 </>;
}
function History({months,selected}:{months:Months;selected:string}){
 const rows=budgetHistory(months,selected),max=Math.max(0,...rows.flatMap(row=>[row.bills,row.saved]));
 if(!rows.some(row=>row.recorded))return <p className="chart-empty">Añade un pago o una aportación para ver la evolución.</p>;
 return <>
  <div className="chart-key">{[[colors.fixed,"Fijos"],[colors.punctual,"Puntuales"],[colors.saved,"A las huchas"]].map(([color,label])=><span key={label}><Swatch color={color}/><span>{label}</span></span>)}</div>
  <ul className="chart-months" aria-label="Últimos tres meses hasta el mes seleccionado">{rows.map(row=>{
   const chosen=row.key===selected;
   return <li key={row.key} className={"chart-month"+(chosen?" is-selected":"")} aria-current={chosen||undefined}>
    <div className="chart-columns" aria-hidden="true">{row.recorded&&<>
     <div className={"chart-column"+(row.bills?" expenses":" zero")} style={{height:ratio(row.bills,max)+"%"}}>
      {row.fixed>0&&<div className="fixed-piece" style={{height:ratio(row.fixed,row.bills)+"%"}}/>}
      {row.punctual>0&&<div className="punctual-piece" style={{height:ratio(row.punctual,row.bills)+"%"}}/>}
     </div>
     <div className={"chart-column saved"+(row.saved?"":" zero")} style={{height:ratio(row.saved,max)+"%"}}/>
    </>}</div>
    <h4 className="chart-month-label">{monthLabel(row.key)}</h4>
    {row.recorded?<div className="chart-values">{([["Gastos fijos",row.fixed,"Fijos",""],["Gastos puntuales",row.punctual,"Puntuales","history-punctual"],["A las huchas",row.saved,"Huchas",""]] as const).map(([label,cents,short,cls])=><div key={short} className={cls||undefined} aria-label={label+": "+money(cents)}><span>{short}: {money(cents)}</span></div>)}</div>:<span className="chart-gap">Sin registros</span>}
    {chosen&&<span className="chart-period">En vista</span>}
   </li>;
  })}</ul>
 </>;
}
export function Charts({month,months,selected}:{month:Month;months:Months;selected:string}){
 return <section className="budget-charts" aria-labelledby="charts-title">
  <h2 id="charts-title">Tu presupuesto en gráficos</h2><div className="chart-grid">
  <section className="chart-card" aria-labelledby="chart-breakdown-title"><h3 id="chart-breakdown-title">Gastos por concepto</h3><p>En qué se va el dinero este mes.</p><div id="chart-breakdown"><Breakdown month={month}/></div></section>
  <section className="chart-card" aria-labelledby="chart-history-title"><h3 id="chart-history-title">Evolución mensual</h3><p>Los tres últimos meses, en la misma escala.</p><div id="chart-history"><History months={months} selected={selected}/></div></section>
  </div>
 </section>;
}
