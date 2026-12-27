import {tr,icon,button as b,esc as h} from "./marks.mjs";
import {brief} from "./brief.mjs";
import {over} from "./series.mjs";

export function receipt(s,t,printing=false){
  const desk=h(s.teams[t].name),other=h(s.teams[1-t].name);
  const kind=printing?tr("Printout","Impresión"):tr("Read-only HTML","HTML de solo lectura");
  return `<p class="lead">${h(s.name)} · ${desk} / ${other}</p>
    <p>${kind} ${over(s)?
      tr("with this result and its trials. Include the draft history to share each game.","con el resultado y las pruebas. Incluye el historial para mostrar cada partida."):
      tr("with lineups, simulated absences, trials, suggested drills and backup routes. These can reveal every option on both teams. Other scenarios stay in the workbook.",
      "con alineaciones, bajas simuladas, pruebas, prácticas propuestas y relevos. Podría revelar todas las opciones de ambos equipos. Los demás escenarios se quedan en el libro.")}</p>
    <div class="share-settings">
      <label><input type="checkbox" id="include-notes" ${s.note.trim()?"":"disabled"}>${tr("Include staff notes","Incluir notas del cuerpo técnico")}</label>
      <label><input type="checkbox" id="include-history">${tr("Include draft history","Incluir historial de selección")}</label>
    </div>
    ${printing?`<p>${tr("Review the preview before printing or saving a PDF. The workbook will stay as it is.",
      "Revisa la vista previa antes de imprimir o guardar el PDF. El libro quedará intacto.")}</p>
      ${b("print-now",icon("print")+tr("Print / PDF","Imprimir / PDF"),"primary wide")}`:`
    <p>${tr("The file is readable by anyone with a copy. Check the contents before sharing. Use Save file for an editable backup.",
      "Cualquiera con el archivo podrá leerlo. Revísalo antes de compartir. Para una copia editable usa Guardar archivo.")}</p>
    ${b("create-sheet",icon("download")+tr("Download HTML","Descargar HTML"),"primary wide")}`}`;
}

// Generate from the selected scenario alone. Use the app’s trusted stylesheet
// and inert text licenses, never the live DOM, editor form values or scripts.
export function handoff(s,t,a,{notes=false,history=false,styles,licenses}={}){
  if(!styles||!licenses||/<\/style/i.test(styles))throw new Error("Missing printable resources");
  const title=tr("Run sheet","Guía de práctica")+" · "+h(s.teams[t].name);
  const content=brief(s,t,a,{copy:true,notes,history});
  if(/<(?:script|button|form|input|iframe|object|textarea)\b| data-do="/i.test(content.replace(/>[^<]+</g,"><")))throw new Error("Unexpected interactive content");
  return `<!doctype html>
<html lang="${tr("en","es")}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>${title} · Scrimweave</title><style>${styles}</style></head>
<body class="snapshot"><main class="wrap">
<div class="frozen noprint"><b>Scrimweave</b> ${tr("Read-only copy · Use your browser to print","Copia de solo lectura · Imprime desde el navegador")}</div>
${content}
<details class="rights noprint"><summary>${tr("Credits and software licenses","Créditos y licencias de software")}</summary>
<p>Scrimweave · EazyHood. Archivo &amp; Saira Condensed. Scrimweave isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties are trademarks or registered trademarks of Riot Games, Inc.</p>
<pre>${h(licenses)}</pre></details></main></body></html>`;
}
