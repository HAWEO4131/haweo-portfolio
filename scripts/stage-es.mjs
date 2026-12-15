/* Offline-only export for the HAWEO release. Run after npm run build.
   Example: node scripts/stage-es.mjs site ../prepared-site
            node scripts/stage-es.mjs embed ../prepared-embed <published BV number>
   The destination must be a new directory. No publishing, network or removal. */
import { fileURLToPath } from 'node:url';
import { resolve, relative, join, dirname, sep } from 'node:path';
import { existsSync, mkdirSync, cpSync, readFileSync, statSync, writeFileSync } from 'node:fs';
const root=resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [mode='site', destination, id=''] = process.argv.slice(2);
if(!['site','embed','link'].includes(mode)||!destination)
  throw Error('Usage: node scripts/stage-es.mjs site|embed|link NEW_FOLDER [BVID]');
if((mode!=='site'||id)&&!/^BV[0-9A-Za-z]{10}$/.test(id))
  throw Error('A published 12-character BVID is required for Bilibili modes.');
const input=join(root,'dist');
const target=resolve(destination);
if(existsSync(target)||target===root||target.startsWith(input+sep))
  throw Error('Choose a new export folder outside dist.');
const cfg='aigc/diansheng/publish.js';
const media='aigc/diansheng/media/';
const movies=[media+'film-1920.mp4',media+'film-1296.mp4'];
const mandatory=['index.html','aigc/index.html','aigc/diansheng/index.html','aigc/diansheng/film.js',media+'teaser.mp4',media+'exposure.mp4',cfg];
if(mode==='site') mandatory.push(...movies);
for(const f of mandatory) if(!existsSync(join(input,f))||!statSync(join(input,f)).size) throw Error('Missing built file '+f);
if(!readFileSync(join(input,'index.html'),'utf8').includes('diansheng/film.js'))throw Error('Build the ES homepage first.');
const rel=src=>relative(input,src).split(sep).join('/');
mkdirSync(target,{recursive:true});
cpSync(input,target,{recursive:true,dereference:false,filter:src=>{
  const path=rel(src);
  return !path.split('/').some(k=>k.startsWith('.')) && path!==cfg && (mode==='site'||!movies.includes(path));
}});
writeFileSync(join(target,cfg),'window.HAWEO_ES = Object.freeze('+JSON.stringify({mode,bvid:id})+');\n','utf8');
for(const m of movies)if(existsSync(join(target,m))!==(mode==='site'))throw Error('Unexpected media file set');
console.log(JSON.stringify({mode,localFeatureFiles:mode==='site'?2:0,exported:target}));
