import test from "node:test";
import assert from "node:assert/strict";
import * as v from "../src/views.mjs";
import * as d from "../src/dialogs.mjs";
import * as r from "../src/brief.mjs";
import {setLanguage} from "../src/marks.mjs";
import {Desk} from "../src/desk.mjs";
import {lesson,workbook,blank,play,current,action,finish,flipLost} from "../src/series.mjs";
import {frame,examine,simulate} from "../src/analysis.mjs";

for(const lng of ["en","es"])test("All views, menu legends and the complete record in "+lng,()=>{
  setLanguage(lng);
  for(const book of [lesson(),workbook(blank("Session","B&B","Fork",1))]){
    const desk=new Desk(book),s=desk.sheet;
    s.note='</textarea><invalid data-test="unsafe">';
    const check=(...strings)=>{
      for(const html of strings){
        assert.equal(typeof html,"string");
        assert(html.length>0);assert.doesNotMatch(html,/undefined|NaN|<invalid/);
      }
    };
    for(const t of [0,1]){
      const a=examine(frame(s,t));
      check(v.bar(desk,t,"coverage",false),v.breadth(s,t,a),v.draft(s,t,a),v.pools(s,t),v.foot(false),
        r.brief(s,t,a),r.math(a),r.stress(a,s),r.roleInfo(a,0),d.recapPanel(s),d.files(true),
        d.sheets(book,t),d.help(),d.newSeries(s),d.tablePanel(),d.spent(s),d.about(),d.gamePanel(s,0,t));
      if(s.sample){
        check(d.rewindPanel(book,1,6),r.optionInfo(a,0));
        simulate(s,t,"shield");
        const full=examine(frame(s,t));check(v.breadth(s,t,full),r.brief(s,t,full));
      }
    }
    if(s.sample)flipLost(s,"Kite");
    while(action(current(s)))play(s,action(current(s)).ban?null:"Q"+current(s).moves.length);
    const a=examine(frame(s,0));
    check(v.draft(s,0,a),v.breadth(s,0,a),r.brief(s,0,a));
    finish(s,0);
    check(v.finished(s,0),r.brief(s,0,null));
  }
});
