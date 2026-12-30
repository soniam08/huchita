const currency=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"});
export const money=(cents:number)=>currency.format(cents/100);
export const asInput=(cents:number)=>cents?(cents/100).toString().replace(".",","):"";
export const monthLabel=(key:string,month:"short"|"long"="short")=>new Intl.DateTimeFormat("es-ES",{month,year:"numeric",timeZone:"UTC"}).format(new Date(key+"-01T00:00:00Z"));
export const uid=()=>globalThis.crypto?.randomUUID?.()??Date.now().toString(36)+Math.random().toString(36).slice(2);
