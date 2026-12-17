import {blank} from "./budget.mjs";
import type {Bill,Budget,Month} from "./types.mjs";
export function changeMonth(prev:Budget,selected:string,recipe:(month:Month)=>Month):Budget{
 return {...prev,months:{...prev.months,[selected]:recipe(prev.months[selected]??blank())}};
}
export function addBills(prev:Budget,entries:{month:string;bill:Bill}[]):Budget{
 const months={...prev.months};
 for(const entry of entries){const m=months[entry.month]??blank();months[entry.month]={...m,bills:[...m.bills,entry.bill]};}
 return {...prev,months};
}
export function removeBill(prev:Budget,selected:string,bill:Bill):Budget{
 if(!bill.planId)return changeMonth(prev,selected,m=>({...m,bills:m.bills.filter(x=>x!==bill)}));
 const months={...prev.months};
 for(const [key,m] of Object.entries(months))if(m)months[key]={...m,bills:m.bills.filter(x=>x.planId!==bill.planId)};
 return {...prev,months};
}
