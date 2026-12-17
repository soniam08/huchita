type FieldLookup = {
  "month": HTMLInputElement;
  "income": HTMLInputElement;
  "free": HTMLInputElement;
  "billform": HTMLFormElement;
  "billtype": HTMLSelectElement;
  "billname": HTMLInputElement;
  "billvalue": HTMLInputElement;
  "split-bill": HTMLInputElement;
  "split-months": HTMLInputElement;
  "newjar": HTMLDialogElement;
  "jarform": HTMLFormElement;
  "jarname": HTMLInputElement;
  "jargoal": HTMLInputElement;
  "jarcolor": HTMLSelectElement;
  "deposit": HTMLDialogElement;
  "depositform": HTMLFormElement;
  "depvalue": HTMLInputElement;
  "edit": HTMLDialogElement;
  "editform": HTMLFormElement;
  "editname": HTMLInputElement;
  "editgoal": HTMLInputElement;
  "editcolor": HTMLSelectElement;
};
type ElementFor<K extends string> = K extends keyof FieldLookup ? FieldLookup[K] : HTMLElement;
const $=<K extends string>(id: K): ElementFor<K> => {
  const element=document.getElementById(id);
  if(!element)throw Error("Falta el elemento #"+id);
  return element as ElementFor<K>;
};
const number=new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"});
const money=(n: number)=>number.format(n/100);
const asInput=(n: number)=>n?(n/100).toString().replace(".",","):"";
const make=<T extends keyof HTMLElementTagNameMap>(tag: T,cls="",value="")=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el;};

export {$,money,asInput,make};
