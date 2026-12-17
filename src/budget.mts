import type {Bill, ExpenseType, Installment, Month, Months, PaymentGroup} from "./types.mjs";

const parseMoney = (s: string): number | null => {
  s = String(s).trim();
  if (!s) return 0;
  if (!/^\d{1,8}([.,]\d{1,2})?$/.test(s)) return null;
  const [whole, fraction = ""] = s.replace(",",".").split(".");
  return Number(whole)*100 + Number(fraction.padEnd(2,"0"));
};
const sum = (list: number[]) => list.reduce((a,b)=>a+b,0);
const blank = (): Month => ({income:0, free:0, bills:[], deposits:[]});
const expenseType = (type: unknown): ExpenseType => type==="punctual"?"punctual":"fixed";
function totals(m: Month){
  let fixed=0,punctual=0;
  for(const entry of m.bills){
    if(expenseType(entry.type)==="punctual")punctual+=entry.cents;
    else fixed+=entry.cents;
  }
  const bills=fixed+punctual,after=m.income-bills,saved=sum(m.deposits.map(d=>d.cents));
  return {bills,fixed,punctual,after,saved,margin:after-saved-m.free};
}
function savings(months: Months,id: string){
  return sum(Object.values(months).flatMap(m=>m?.deposits.filter(d=>d.id===id).map(d=>d.cents)??[]));
}
function monthAt(key: string, offset: number): string | null {
  if(typeof key!=="string"||!/^\d{4}-(0[1-9]|1[0-2])$/.test(key)||key.startsWith("0000")||!Number.isInteger(offset))return null;
  const [year, month] = key.split("-").map(Number);
  const index = year * 12 + month - 1 + offset;
  if (index < 12 || index >= 120000) return null;
  return String(Math.floor(index / 12)).padStart(4, "0") + "-" + String(index % 12 + 1).padStart(2, "0");
}
function installmentSchedule(total: number, count: number, start: string): Installment[] {
  if(!Number.isSafeInteger(total)||!Number.isInteger(count)||count<2||count>60||total<count||!monthAt(start,count-1))return [];
  const base=Math.floor(total/count), extra=total%count;
  return Array.from({length:count},(_,index)=>({month:monthAt(start,index)!,cents:base+(index<extra?1:0)}));
}
function paymentGroups(bills: Bill[]): PaymentGroup[] {
  const byName = new Map<string, PaymentGroup>();
  for (const {name,cents,type} of bills) {
    const label = name.trim().replace(/\s+/g," ");
    const kind=expenseType(type);
    const key = kind+":"+label.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase("es");
    const prior = byName.get(key);
    if (prior) prior.cents += cents;
    else byName.set(key, {name:label,cents,type:kind});
  }
  return [...byName.values()].sort((a,b)=>b.cents-a.cents || a.name.localeCompare(b.name,"es"));
}
function budgetHistory(months: Months, selected: string) {
  return [-2,-1,0].map(offset=>monthAt(selected,offset)).filter((key): key is string => key !== null).map(key=>{
    const m=months[key];
    return {key, recorded:!!m && (m.bills.length>0 || m.deposits.length>0), ...totals(m??blank())};
  });
}

export {parseMoney,blank,expenseType,totals,savings,monthAt,paymentGroups,budgetHistory,installmentSchedule};
