import {money} from "./format";
import {BudgetPanel} from "./BudgetPanel";
import {Jars} from "./Jars";
import {useBudget} from "./useBudget";

export function App(){
 const {budget,selected,status,playing,month,margin,updateMonth,add,remove,saveJar,deposit,selectMonth,toggleSound}=useBudget();
 return <main className="shell">
  <header className="head"><span className="badge" id="mode">Demo · datos ficticios</span><label className="month">Mes<input id="month" type="month" value={selected} onChange={e=>selectMonth(e.currentTarget.value)}/></label></header>
  <section className="hero" aria-labelledby="title"><div><h1 id="title">Huchita</h1></div><div id="marginbox" className={margin<0?"negative":undefined}><span>Margen sin repartir</span><br/><strong id="margin">{money(margin)}</strong><p id="marginnote" className="quiet">{margin<0?"Tu plan supera los ingresos de este mes.":""}</p></div></section>
  <div className="layout"><BudgetPanel month={month} months={budget.months} selected={selected} onValue={(field,value)=>updateMonth(m=>({...m,[field]:value}))} onAdd={add} onRemove={remove}/><Jars jars={budget.jars} months={budget.months} margin={margin} onSave={saveJar} onDeposit={deposit} playing={playing?.id??null}/></div>
  <footer className="foot"><p id="status" className="status" role="status">{status}</p><div className="footline"><small id="privacy">Demo con datos ficticios. Se reinicia al recargar.</small><button id="sound" type="button" aria-pressed={budget.sound} onClick={toggleSound}>Sonido: {budget.sound?"sí":"no"}</button></div></footer>
 </main>;
}
