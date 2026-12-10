import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { handle } from '../server/handler.mjs';
const root = resolve('.'); const mime = { '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml' };
http.createServer(async (req,res) => {
 try {
  const url = new URL(req.url,'http://127.0.0.1:4317');
  if(url.pathname === '/api/chinese-v4') {
   const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>25000){res.writeHead(413).end();return;}chunks.push(c);}
   const response=await handle(new Request(url,{method:req.method,headers:req.headers,...(['GET','HEAD'].includes(req.method)?{}:{body:Buffer.concat(chunks)})}));
   res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text());return;
  }
  const path=decodeURIComponent(url.pathname === '/'?'/chinese/ai-sprint-V4.html':url.pathname);
  if(!path.startsWith('/chinese/') || path.includes('..')){res.writeHead(404).end();return;}
  const file=resolve(root,'.'+path);if(!file.startsWith(root+'/chinese/') || !(await stat(file)).isFile()){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(await readFile(file));
 }catch(e){res.writeHead(404).end('Not found');}
}).listen(4317,'127.0.0.1',()=>console.log('阅读冲刺 V4: http://127.0.0.1:4317/chinese/ai-sprint-V4.html'));
