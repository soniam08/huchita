import type {Month,Months} from "./types.mjs";
import {paymentGroups,budgetHistory} from "./budget.mjs";
import {$,make,money} from "./dom.mjs";

const chartMonthName=new Intl.DateTimeFormat("es-ES",{month:"short",year:"numeric",timeZone:"UTC"});
function chartMonthLabel(key: string){return chartMonthName.format(new Date(key+"-01T00:00:00Z"));}
const chartPalette=["#d99b9c","#9db19b","#dfbd89","#aeb5cd","#d6a991","#b8a4c5","#afc6c3","#d4c49c"];
function chartSwatch(color: string){const dot=make("i","chart-swatch");dot.setAttribute("aria-hidden","true");dot.style.setProperty("--swatch",color);return dot;}
function chartColumn(cents: number,max: number,saved=false){
  const bar=make("div","chart-column"+(saved?" saved":"")+(cents>0?"":" zero"));
  bar.style.height=(max>0?cents/max*100:0)+"%";return bar;
}
function expenseColumn(fixed: number,punctual: number,max: number){
  const total=fixed+punctual,bar=chartColumn(total,max);
  if(!total)return bar;
  bar.className="chart-column expenses";
  for(const [kind,cents] of [["fixed",fixed],["punctual",punctual]] as const){
    if(!cents) continue;
    const piece=make("div",kind+"-piece");
    piece.style.height=(cents/total*100)+"%";bar.append(piece);
  }
  return bar;
}
export function renderCharts(month: Month,months: Months,selected: string){
  const target=$("chart-breakdown"),history=$("chart-history");
  const groups=paymentGroups(month.bills), rows=budgetHistory(months,selected);
  target.replaceChildren();history.replaceChildren();
  if(!groups.length)target.append(make("p","chart-empty","Todavía no hay gastos este mes."));
  else{
    const list=make("ul","chart-list"), total=groups.reduce((sum,entry)=>sum+entry.cents,0), stops: string[]=[];
    list.setAttribute("aria-label","Importes por concepto, de mayor a menor");
    let cumulative=0;
    let fixedIndex=0;
    groups.forEach((entry)=>{
      const oneOff=entry.type==="punctual";
      const color=oneOff?"var(--chart-blue)":chartPalette[fixedIndex++%chartPalette.length], start=total>0?cumulative/total*100:0;
      cumulative+=entry.cents;
      if(entry.cents>0&&total>0)stops.push(color+" "+start+"% "+(cumulative/total*100)+"%");
      const item=make("li");
      const title=make("span","chart-label",entry.name);
      if(oneOff)title.append(make("span","chart-type-punctual","Puntual"));
      else title.append(make("span","chart-sr"," (fijo)"));
      item.append(chartSwatch(color),title,make("span","chart-amount",money(entry.cents)));
      list.append(item);
    });
    const ring=make("div","chart-donut"),center=make("div","chart-center");
    ring.style.background=stops.length?"conic-gradient("+stops.join(",")+")":"var(--chart-base)";
    center.append(make("span","","Total del mes"),make("strong","",money(total)));
    ring.append(center);target.append(ring,list);
  }
  if(!rows.some(row=>row.recorded)){history.append(make("p","chart-empty","Añade un pago o una aportación para ver la evolución."));return;}
  const max=Math.max(0,...rows.flatMap(row=>[row.bills,row.saved])), list=make("ul","chart-months"), key=make("div","chart-key");
  for(const [color,label] of [["var(--chart-rose)","Fijos"],["var(--chart-blue)","Puntuales"],["var(--chart-sage)","A las huchas"]]){
    const legend=make("span");legend.append(chartSwatch(color),make("span","",label)); key.append(legend);
  }
  list.setAttribute("aria-label","Últimos tres meses hasta el mes seleccionado");
  for(const row of rows){
    const chosen=row.key===selected, item=make("li",chosen?"chart-month is-selected":"chart-month");
    const bars=make("div","chart-columns");bars.setAttribute("aria-hidden","true");
    if(row.recorded)bars.append(expenseColumn(row.fixed,row.punctual,max),chartColumn(row.saved,max,true));
    const heading=make("h4","chart-month-label",chartMonthLabel(row.key));
    if(chosen)item.setAttribute("aria-current","true");
    item.append(bars,heading);
    if(row.recorded){
      const amounts=make("div","chart-values");
      for(const [label,cents,short,cls] of [["Gastos fijos",row.fixed,"Fijos",""],["Gastos puntuales",row.punctual,"Puntuales","history-punctual"],["A las huchas",row.saved,"Huchas",""]] as const){
        const value=make("div",cls);
        value.setAttribute("aria-label",label+": "+money(cents));
        value.append(make("span","",short+": "+money(cents)));
        amounts.append(value);
      }
      item.append(amounts);
    }else item.append(make("span","chart-gap","Sin registros"));
    if(chosen)item.append(make("span","chart-period","En vista"));
    list.append(item);
  }
  history.append(key,list);
}
