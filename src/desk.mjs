import {validate,unpack,issue} from "./series.mjs";

export const LOCAL="scrimweave.opt-in.v1";
export function unsaved(book,lastExport,remember,problem){
  return (!remember||Boolean(problem))&&JSON.stringify(book)!==lastExport;
}
export function takeStorage(storage){
  try{
    const item=storage.getItem(LOCAL);
    return item ? {book:unpack(item),remember:true} : {book:null,remember:false};
  }catch{return {book:null,remember:false,warning:"readFailed"};}
}

// Consent to save belongs to a particular local copy. A second tab keeps its
// own in-memory workbook. Under Web Locks only one tab can hold the pen.
// Comparing the exact snapshot also protects copies reopened from history,
// clears from browser settings and clients without Web Locks.
export class LocalCopy {
  constructor(open,locks) {
    this.open=open;this.locks=locks;this.last=null;
    this.writer=false;this.release=null;this.blocked=null;
    this.boot=takeStorage({getItem:k=>(this.last=open().getItem(k))});
    if(this.boot.warning)this.blocked=issue(this.boot.warning);
  }
  check(){
    if(this.blocked)throw this.blocked;
    const s=this.open();
    if(this.last!==s.getItem(LOCAL)){
      this.drop();
      this.blocked=issue("conflict");
      throw this.blocked;
    }
    return s;
  }
  async claim(){
    if(!this.writer&&this.locks){
      await new Promise((resolve,reject)=>{
        this.locks.request(LOCAL,{mode:"exclusive",ifAvailable:true},lock=>{
          if(!lock){reject(issue("busy"));return;}
          return new Promise(release=>{
            this.release=release;this.writer=true;resolve();
          });
        }).catch(reject);
      });
    }else this.writer=true;
    try{this.check();}catch(e){this.drop();throw e;}
  }
  sync(book){
    // The page cache can revive a workbook whose last save failed. An
    // exclusive lock is not proof that this particular version reached disk.
    const current=JSON.stringify(book);
    if(current!==this.last)this.write(current);
  }
  write(data){
    const s=this.check();
    if(!this.writer)throw issue("busy");
    if(data===null)s.removeItem(LOCAL);else s.setItem(LOCAL,data);
    this.last=data;
    if(data===null)this.drop();
  }
  drop(){
    this.writer=false;
    this.release?.();this.release=null;
  }
}
// Changes are validated before they enter the undo chain. A failed import, an
// invalid role change or a failed save cannot clear the current working copy.
export class Desk {
  constructor(book,save=null){
    this.book=validate(book);this.save=save;
    this.past=[];this.future=[];this.warning=null;
  }
  get sheet(){return this.book.sheets[this.book.active];}
  apply(fn){
    const next=structuredClone(this.book);
    const valid=validate(fn(next.sheets[next.active],next)??next);
    if(JSON.stringify(valid)===JSON.stringify(this.book))return false;
    this.past.push(this.book);
    this.trim();
    this.book=valid;
    this.future=[];
    this.persist();
    return true;
  }
  trim(){
    while(this.past.length>60)this.past.shift();
    if(this.past.length<2)return;
    const bytes=JSON.stringify(this.past.at(-1)).length;
    if(bytes>160000)this.past=this.past.slice(-Math.max(2,Math.floor(10000000/bytes)));
  }
  move(direction){
    const back=direction==="undo",from=back?this.past:this.future,to=back?this.future:this.past;
    if(!from.length)return false;
    to.push(this.book);this.book=from.pop();this.persist();return true;
  }
  persist(){
    this.warning=null;
    if(!this.save)return;
    try{this.save(JSON.stringify(this.book));}
    catch(e){this.warning=storageIssue(e);}
  }
}
export function storageIssue(e){
  return ["busy","conflict","readFailed"].includes(e?.code)?e:issue("writeFailed");
}
