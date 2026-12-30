import type {Budget} from "./types.mjs";
import {monthAt} from "./budget.mjs";

export const demoBudget=(now: string): Budget=>({
  months:{[monthAt(now,-2)!]:{income:140000,free:30000,bills:[{id:"rent",name:"Alquiler",cents:65000},{id:"energy",name:"Luz",cents:8000},{id:"phone",name:"Móvil e internet",cents:4500},{id:"move",name:"Transporte",cents:4000},{id:"books",name:"Libros",cents:2500,type:"punctual"}],deposits:[{id:"reserve",cents:16000}]},[monthAt(now,-1)!]:{income:140000,free:30000,bills:[{id:"rent",name:"Alquiler",cents:65000},{id:"energy",name:"Luz",cents:6500},{id:"phone",name:"Móvil e internet",cents:4500},{id:"move",name:"Transporte",cents:6000}],deposits:[{id:"japan",cents:18000},{id:"reserve",cents:3000}]},[now]:{income:140000,free:30000,bills:[{id:"rent",name:"Alquiler",cents:65000},{id:"energy",name:"Luz",cents:5500},{id:"phone",name:"Móvil e internet",cents:4500},{id:"move",name:"Transporte",cents:5000}],deposits:[{id:"japan",cents:20000},{id:"reserve",cents:5000}]}},
  jars:[{id:"japan",name:"Viaje a Japón",goal:160000,color:"rose"},{id:"reserve",name:"Colchón",goal:60000,color:"sage"}],sound:false
});
