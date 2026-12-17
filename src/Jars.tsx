import {useEffect,useRef,useState,type FormEvent,type ReactNode} from "react";
import {parseMoney,savings} from "./budget.mjs";
import {asInput,money} from "./format";
import type {Jar,JarColor,Months} from "./types.mjs";

type DialogState={kind:"new"}|{kind:"edit"|"deposit";jar:Jar};
type JarInput=Pick<Jar,"name"|"goal"|"color">;
export function Jars({jars,months,margin,onSave,onDeposit,playing}:{jars:Jar[];months:Months;margin:number;onSave:(input:JarInput,id?:string)=>void;onDeposit:(jar:Jar,cents:number)=>void;playing:string|null}){
 const [dialog,setDialog]=useState<DialogState|null>(null),focusRef=useRef<string|null>(null),buttons=useRef(new Map<string,HTMLButtonElement>());
 useEffect(()=>{if(!dialog&&focusRef.current){buttons.current.get(focusRef.current)?.focus();focusRef.current=null;}},[dialog,jars]);
 return <>
  <section className="panel huchas"><header className="sectionhead"><h2>Tus huchas</h2><button className="strong" id="openjar" type="button" onClick={()=>setDialog({kind:"new"})}>Nueva hucha</button></header>
   <div className="shelf" id="jars">{jars.length?jars.map(jar=>{
    const amount=savings(months,jar.id),color=["sage","ivory"].includes(jar.color)?jar.color:"rose";
    return <article className="jarcard" key={jar.id}>
     <div className={"stage"+(playing===jar.id?" saving":"")} aria-hidden="true"><img className={"pig-figure "+color} alt="" width={420} height={407} src="./assets/pig.webp"/>{playing===jar.id&&<span className="coin">€</span>}</div>
     <h3>{jar.name}</h3><p className="balance">{money(amount)+(jar.goal?" de "+money(jar.goal):" ahorrados")}</p>
     {jar.goal>0&&<progress max={jar.goal} value={Math.min(jar.goal,amount)} aria-label={"Progreso: "+jar.name}/>}
     <button ref={node=>{if(node)buttons.current.set(jar.id,node);else buttons.current.delete(jar.id);}} type="button" className="strong" aria-label={"Añadir dinero a "+jar.name} onClick={()=>setDialog({kind:"deposit",jar})}>Añadir dinero</button>
     <button type="button" className="edit" aria-label={"Editar hucha: "+jar.name} onClick={()=>setDialog({kind:"edit",jar})}>Editar hucha</button>
    </article>;
   }):<p className="quiet empty">Crea tu primera hucha.</p>}</div>
  </section>
  {dialog&&(dialog.kind==="deposit"?<DepositDialog jar={dialog.jar} margin={margin} close={()=>setDialog(null)} onSubmit={cents=>{focusRef.current=dialog.jar.id;onDeposit(dialog.jar,cents);setDialog(null);}}/>:
  <JarDialog jar={dialog.kind==="edit"?dialog.jar:undefined} close={()=>setDialog(null)} onSubmit={input=>{const jar=dialog.kind==="edit"?dialog.jar:undefined;if(jar)focusRef.current=jar.id;onSave(input,jar?.id);setDialog(null);}}/>)}
 </>;
}
function Modal({id,title,close,children}:{id:string;title:string;close:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null);
 useEffect(()=>{ref.current?.showModal();ref.current?.querySelector("input")?.focus();},[]);
 return <dialog id={id} ref={ref} aria-labelledby={title} onCancel={e=>{e.preventDefault();close();}}>{children}</dialog>;
}
function DepositDialog({jar,margin,close,onSubmit}:{jar:Jar;margin:number;close:()=>void;onSubmit:(cents:number)=>void}){
 const [error,setError]=useState("");
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const input=e.currentTarget.elements.namedItem("depvalue") as HTMLInputElement,cents=parseMoney(input.value);
  if(cents===null||cents<=0)return setError("Introduce un importe mayor que cero con hasta dos decimales.");
  if(cents>margin)return setError("No hay margen para esa aportación. Prueba con un importe menor.");
  onSubmit(cents);
 }
 return <Modal id="deposit" title="dtitle" close={close}><form id="depositform" onSubmit={submit}><h2 id="dtitle">{jar.name}</h2><p id="available" className="quiet">Margen disponible: {money(Math.max(0,margin))}</p><label>¿Cuánto quieres aportar? (€)<input id="depvalue" name="depvalue" inputMode="decimal" maxLength={24} required onInput={()=>setError("")}/></label><p id="derr" className="status error" role="alert">{error}</p><div className="actions"><button type="button" onClick={close}>Cancelar</button><button className="strong">Meter moneda</button></div></form></Modal>;
}
function JarDialog({jar,close,onSubmit}:{jar?:Jar;close:()=>void;onSubmit:(input:JarInput)=>void}){
 const nameRef=useRef<HTMLInputElement>(null),editing=!!jar,id=editing?"edit":"newjar",title=editing?"edtitle":"newtitle",titleText=editing?"Editar hucha":"Nueva hucha";
 function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=e.currentTarget,field=form.elements.namedItem("goal") as HTMLInputElement,goal=parseMoney(field.value),name=nameRef.current?.value.trim();
  if(!name){nameRef.current?.setCustomValidity("Escribe un nombre.");nameRef.current?.reportValidity();return;}
  if(goal===null){field.setCustomValidity("Escribe un importe no negativo con hasta dos decimales.");field.reportValidity();return;}
  onSubmit({name,goal,color:(form.elements.namedItem("color") as HTMLSelectElement).value as JarColor});
 }
 const name=<label>{editing?"Nombre":"Nombre de la nueva hucha"}<input ref={nameRef} id={editing?"editname":"jarname"} required maxLength={40} placeholder={editing?undefined:"Tu próximo plan"} defaultValue={jar?.name} onInput={e=>e.currentTarget.setCustomValidity("")}/></label>;
 const goal=<label>Meta (€), opcional<input name="goal" id={editing?"editgoal":"jargoal"} maxLength={24} inputMode="decimal" defaultValue={jar?asInput(jar.goal):""} onInput={e=>e.currentTarget.setCustomValidity("")}/></label>;
 const colors=<label>Esmalte<select name="color" id={editing?"editcolor":"jarcolor"} defaultValue={jar?.color??"rose"}><option value="rose">Rosa empolvado</option><option value="sage">Verde salvia</option><option value="ivory">Marfil y miel</option></select></label>;
 return <Modal id={id} title={title} close={close}><form id={editing?"editform":"jarform"} className={editing?undefined:"newform"} onSubmit={submit}><h2 id={title}>{titleText}</h2>
  {editing?<>{name}{goal}{colors}</>:<><div className="formline">{name}{goal}</div><div className="tokens" aria-label="Sugerencias">{["Viaje a Japón","Colchón","Un capricho"].map(n=><button type="button" key={n} onClick={()=>{if(nameRef.current){nameRef.current.setCustomValidity("");nameRef.current.value=n;nameRef.current.focus();}}}>{n}</button>)}</div><div className="formline">{colors}</div></>}
  <div className="actions"><button type="button" onClick={close}>Cancelar</button><button className="strong">{editing?"Guardar":"Crear hucha"}</button></div></form></Modal>;
}
