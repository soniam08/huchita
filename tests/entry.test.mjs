import {createServer as createVite} from "vite";
import {renderToStaticMarkup} from "react-dom/server";
import {createElement} from "react";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import path from "node:path";

globalThis.window={location:{search:""}};
let reads=0,writes=0;
globalThis.localStorage={getItem(){reads++;throw Error("La demo no debe leer datos");},setItem(){writes++;throw Error("La demo no debe escribir datos");}};
const vite=await createVite({server:{middlewareMode:true,ws:false},appType:"custom",configFile:false,cacheDir:"/tmp/huchita-react-vite"});
const {App}=await vite.ssrLoadModule("/src/App.tsx");
const {demoBudget}=await vite.ssrLoadModule("/src/demo.mts");
const {totals,budgetHistory,installmentSchedule,monthAt}=await vite.ssrLoadModule("/src/budget.mts");
const {addBills,removeBill,changeMonth}=await vite.ssrLoadModule("/src/mutations.mts");

const markup=renderToStaticMarkup(createElement(App));
assert.match(markup,/id="margin">50,00/);
assert.match(markup,/id="budget"/);
assert.match(markup,/id="chart-breakdown"/);
assert.match(markup,/id="chart-history"/);
assert.match(markup,/Viaje a Japón/);
assert.doesNotMatch(markup,/studio-return|chatgpt\.site|Volver al portfolio/);

const selected="2026-12",initial=demoBudget(selected);
const split=installmentSchedule(2101,3,selected).map(({month,cents},index)=>({month,bill:{name:"Bolso",type:"punctual",planId:"test",part:index+1,parts:3,total:2101,cents}}));
assert.deepEqual(split.map(p=>p.bill.cents),[701,700,700]);
const after=addBills(initial,split);
assert.equal(totals(initial.months[selected]).margin,5000);
assert.equal(totals(after.months[selected]).margin,4299);
assert.equal(totals(after.months[selected]).punctual,701);
assert.equal(budgetHistory(after.months,"2027-01").at(-1).punctual,700);
assert.equal(totals(removeBill(after,selected,split[0].bill).months[selected]).margin,5000);
const beforeSavings=after.months[selected].deposits.length;
const saved=changeMonth(after,selected,m=>({...m,deposits:[...m.deposits,{id:"japan",cents:1000}]}));
assert.equal(saved.months[selected].deposits.length,beforeSavings+1);
assert.equal(totals(saved.months[selected]).margin,3299);
assert.equal(monthAt(selected,1),"2027-01");
assert.equal(reads,0);assert.equal(writes,0);
await vite.close();

const dist=path.resolve("dist");
const server=createServer(async(req,res)=>{
 try{const base=req.url.replace(/^\/huchita\//,"");const file=path.join(dist,base);res.end(await readFile(file));}
 catch{res.statusCode=404;res.end();}
});
await new Promise(ok=>server.listen(0,"127.0.0.1",ok));
try{
 const index=new URL("http://127.0.0.1:"+server.address().port+"/huchita/index.html");
 const res=await fetch(index);
 assert.equal(res.status,200);
 const html=await res.text();
 const js=html.match(/src="(\.\/assets\/[^"]+\.js)"/)[1],css=html.match(/href="(\.\/assets\/[^"]+\.css)"/)[1];
 for(const ref of [js,css,"./assets/pig.webp"])assert.equal((await fetch(new URL(ref,index))).status,200,ref);
 console.log("OK: build HTTP, markup React SSR, gráficos, margen demo, cuotas puntuales, retirada del plan y aportaciones.");
}finally{server.close();}
