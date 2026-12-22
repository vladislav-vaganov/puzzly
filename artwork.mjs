import {launch} from './browser.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
const inputs=process.argv.slice(2);
if(inputs.length!==2)throw new Error('Запуск: node artwork.mjs banner.png animals.png');
const b=await launch(), p=await b.newPage();
for(let [n,path] of inputs.entries()){
 const results=await p.evaluate(async ({url,n})=>{
 let img=new Image();img.src=url;await img.decode();
 return Array.from({length:n?6:1},(_,i)=>{
 const s=document.createElement('canvas'); s.width=n?336:2172; s.height=n?336:724;
 const c=s.getContext('2d'); c.imageSmoothingQuality='high';
 if(n)c.drawImage(img,i%3*512,Math.floor(i/3)*512,512,512,0,0,336,336);else c.drawImage(img,0,0);
 return [s.toDataURL('image/webp',.89),c.getImageData(1,1,1,1).data[3]];
 });
 },{url:'data:image/png;base64,'+readFileSync(path).toString('base64'),n});
 for(let [i,[url,a]] of results.entries()){
 const file='docs/art/'+(n?['rebus','logic','riddle','trick','math','pattern'][i]:'forest')+'.webp';
 writeFileSync(file,Buffer.from(url.split(',')[1],'base64')); console.log(file,a)
 }
}
await b.close()
