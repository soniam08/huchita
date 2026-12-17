import type {Budget} from "./types.mjs";
import {monthAt} from "./budget.mjs";

export const STORAGE_KEY="huchita-local-v1";
const initial=(now: string,demo: boolean): Budget=>demo?({
  months:{[monthAt(now,-2)!]:{income:140000,free:30000,bills:[{id:"rent",name:"Alquiler",cents:65000},{id:"energy",name:"Luz",cents:8000},{id:"phone",name:"Móvil e internet",cents:4500},{id:"move",name:"Transporte",cents:4000},{id:"books",name:"Libros",cents:2500,type:"punctual"}],deposits:[{id:"reserve",cents:16000}]},[monthAt(now,-1)!]:{income:140000,free:30000,bills:[{id:"rent",name:"Alquiler",cents:65000},{id:"energy",name:"Luz",cents:6500},{id:"phone",name:"Móvil e internet",cents:4500},{id:"move",name:"Transporte",cents:6000}],deposits:[{id:"japan",cents:18000},{id:"reserve",cents:3000}]},[now]:{income:140000,free:30000,bills:[{id:"rent",name:"Alquiler",cents:65000},{id:"energy",name:"Luz",cents:5500},{id:"phone",name:"Móvil e internet",cents:4500},{id:"move",name:"Transporte",cents:5000}],deposits:[{id:"japan",cents:20000},{id:"reserve",cents:5000}]}},
  jars:[{id:"japan",name:"Viaje a Japón",goal:160000,color:"rose"},{id:"reserve",name:"Colchón",goal:60000,color:"sage"}],sound:false
}):({months:{},jars:[],sound:false});

export function loadBudget(now: string,demo: boolean): {state: Budget; loadError: boolean}{
  const initialState=initial(now,demo);
  if(!demo){
    try{
      const data=localStorage.getItem(STORAGE_KEY);
      if(data){
        const stored=JSON.parse(data) as Budget;
        if(!stored || !Array.isArray(stored.jars) || !stored.months || typeof stored.months!=="object")throw Error("Datos no válidos");
        return {state:stored,loadError:false};
      }
    }catch{return {state:initialState,loadError:true};}
  }
  return {state:initialState,loadError:false};
}
export function saveBudget(state: Budget){
  localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
}
