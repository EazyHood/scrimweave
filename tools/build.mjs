import { readFileSync as read, mkdirSync, writeFileSync } from "node:fs";
import { build, transform } from "esbuild";
import { createHash } from "node:crypto";
const text=p=>read(p,"utf8").replace(/\r\n/g,"\n");
const fonts=[
  ["@fontsource-variable/archivo","archivo-latin-standard-normal","Archivo","100 900","62% 125%"],
  ["@fontsource/saira-condensed","saira-condensed-latin-800-normal","Saira Condensed","800","normal"]
];
const resources=fonts.map(([pkg,file,family,w,stretch])=>{
  const data=read(`node_modules/${pkg}/files/${file}.woff2`).toString("base64");
  return `@font-face{font-family:"${family}";font-weight:${w};font-stretch:${stretch};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
}).join("");
const licenses=["LICENSE","src/core/COPYRIGHT.txt","src/core/NOTICE.txt","src/core/APACHE-2.0.txt",
  ...fonts.map(f=>"node_modules/"+f[0]+"/LICENSE")].map(p=>text(p).replace(/[ \t]+$/gm,"")).join("\n\n").replaceAll("&","&amp;").replaceAll("<","&lt;");
const result=await build({entryPoints:["src/app.mjs"],bundle:true,format:"iife",minify:true,target:"es2022",
  treeShaking:true,charset:"utf8",write:false,legalComments:"inline"});
const script=result.outputFiles[0].text.replace(/<\/script/gi,"<\\/script");
const hash=createHash("sha256").update(script).digest("base64");
const styles=["style","controls","rally","dual","tape","sizes"].map(n=>text("src/"+n+".css")).join("\n");
const style=(await transform(resources+styles,{loader:"css",minify:true,target:"es2022",charset:"utf8"})).code;
const html=text("src/index.html").replace("__HASH__",hash).replace("__CSS__",()=>style)
  .replace("__LICENSES__",()=>licenses).replace("__BUNDLE__",()=>script);
mkdirSync("docs",{recursive:true});
mkdirSync(".build",{recursive:true});
writeFileSync("docs/.nojekyll","");
writeFileSync("docs/index.html",html);
writeFileSync(".build/scrimweave.html",html);
console.log("Single page",Buffer.byteLength(html),"bytes / SHA-256",createHash("sha256").update(html).digest("hex"));
