import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const port=Number(process.env.PORT||4907);
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,"http://127.0.0.1").pathname;
  if(path!=="/" && path!=="/index.html" || !["HEAD","GET"].includes(req.method)){
    res.writeHead(404);res.end();return;
  }
  try {
    const content=await readFile(new URL("../docs/index.html",import.meta.url));
    res.writeHead(200,{"Content-Type":"text/html; charset=utf-8","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"});
    res.end(req.method==="HEAD"?"":content);
  }catch{res.writeHead(503);res.end("Run npm run build first.");}
});
server.listen(port,"127.0.0.1",()=>console.log("Scrimweave ready at http://127.0.0.1:"+port+"/"));
