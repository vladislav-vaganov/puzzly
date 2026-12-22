import {launch} from './browser.mjs';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
mkdirSync('test-results',{recursive:true});
const b=await launch(), p=await b.newPage(),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
p.setDefaultTimeout(15000);
const home=new URL(process.argv[2]||'./docs/index.html',import.meta.url);
home.searchParams.delete('theme');
home.hash='';
const url=home.href;
function legacyUrl(theme){
 const link=new URL(url);
 link.searchParams.set('theme',theme);
 return link.href
}
async function checkForest(stars){
 await p.waitForSelector('.topics');
 assert.equal(await p.innerText('main h1'),'Лес головоломок');
 assert.equal(await p.innerText('.brand'),'Лисёнок');
 assert.equal(await p.getAttribute('.brand img','src'),'fox.svg');
 assert.equal(await p.locator('#theme, .meadow, img[src*="meadow/"]').count(),0);
 assert.equal(await p.textContent('#points'),stars+' / 100')
}
try{
await p.goto(url);
await checkForest(0);
await p.evaluate(()=>{
 localStorage.setItem('lisyonok:theme','meadow');
 localStorage.setItem('lisyonok:v1',JSON.stringify({done:['rebus1','logic1'],sound:false,last:{mode:'logic',id:'logic3'}}))
});
await p.reload();
await checkForest(2);
await p.goto(legacyUrl('meadow'));
await checkForest(2);
assert.equal(await p.getAttribute('#sound','title'),'Включить звук');
await p.click('[data-act=start]');
await p.waitForSelector('.question');
assert(p.url().endsWith('#play/logic/logic3'));
await p.getByText('Третья монета',{exact:true}).click();
await p.waitForSelector('.success');
assert.equal(await p.textContent('#points'),'3 / 100');
await p.goto(legacyUrl('forest'));
await checkForest(3);
await p.reload();
await checkForest(3);
await p.click('[data-act=start]');
await p.waitForSelector('.question');
assert(p.url().endsWith('#play/logic/logic2'));
await p.click('.brand');
await checkForest(3);
await p.evaluate(()=>{
 localStorage.removeItem('lisyonok:v1');
 localStorage.removeItem('lisyonok:theme')
});
await p.goto('about:blank');
const response=await p.goto(url);console.log(p.url().split('?')[0],response?.status());
await checkForest(0);
await p.evaluate(()=>document.fonts.ready);
for(let width of [1280,1024,768,620,390,320]){
 await p.setViewportSize({width,height:820});
 await p.screenshot({path:'test-results/fox'+width+'.png',fullPage:true});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
let click=async selector=>p.click(selector);
await click('#help'); await click('dialog .primary');await click('#sound');
await click('[data-act=start]');await p.waitForSelector('.question');
await p.screenshot({path:'test-results/foxQuiz.png',fullPage:true});
const report=await p.evaluate(async()=>{
const results=[];
for(let i=0;i<100;i++){
 const id=lesson.id,btn=q=>document.querySelector(q).click();
 const expect=(ok,what)=>{if(!ok)throw new Error(what+' '+id)};
 expect(!results.includes(id),'duplicate');
 expect(document.documentElement.scrollWidth<=innerWidth,'overflow');
 btn('[data-act=hint]');expect(!$('#hint').hidden,'hint');btn('[data-answer="1"]');expect($('.oops'),'retry');
 btn('[data-answer="0"]');expect($('.success').textContent.includes(lesson.why),'why');expect(done.size===i+1,'score');
 results.push(id);
 if(i===99){btn('[data-act=next]');expect(modal.open,'finish');break}
 await new Promise(resolve=>{window.addEventListener('hashchange',()=>resolve(),{once:true});btn('[data-act=next]')})
}
return results.length
});console.log('Verified',report);
await click('dialog .primary');await p.reload();await p.waitForSelector('.topics');
assert.equal((await p.textContent('#points')).trim(),'100 / 100');
await click('a[href="#all"]');await p.waitForSelector('.entry');assert.equal(await p.locator('.entry').count(),100);
await click('[data-cat="logic"]');assert.equal(await p.locator('.entry').count(),20);
await click('.only input');assert.equal(await p.locator('.entry').count(),0);
await click('footer a');await p.waitForSelector('article');assert.equal(await p.locator('article .external').count(),100);
await click('.brand');await click('[data-act=random]');await click('[data-act=skip]');await p.waitForSelector('.question');
console.log('Verified catalogue, filters, sources, random, skip, persistence. Errors',errors);
assert(!errors.length);
}finally{await b.close()}
