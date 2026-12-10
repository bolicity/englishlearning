import { readdir, mkdir, cp, rm } from 'node:fs/promises';
import { join } from 'node:path';
const target = '.v4-public';
const blocked = new Set(['node_modules','server','scripts','tests','work','outputs','api',target]);
await rm(target,{recursive:true,force:true});await mkdir(target,{recursive:true});
async function copyTree(source, dest) {
 for(const entry of await readdir(source,{withFileTypes:true})) {
  if(entry.name.startsWith('.') || blocked.has(entry.name) || ['package.json','package-lock.json','vercel.json'].includes(entry.name))continue;
  const from=join(source,entry.name),to=join(dest,entry.name);
  if(entry.isDirectory()){await mkdir(to,{recursive:true});await copyTree(from,to);}
  else if(entry.isFile()) await cp(from,to);
 }
}
await copyTree('.',target);
console.log('已保留原站静态资源；服务端、环境文件、测试题答案不进入公开目录。');
