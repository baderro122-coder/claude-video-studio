// يجمع الصفحة والخطوط والنص في ملف HTML واحد. الاستخدام: node build.mjs <المخرج>
import fs from 'fs';
const b=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64');
const v={HAFS:b('UthmanicHafs-v-3.0.ttf','font/ttf'),AMIRI4:b('amiri-arabic-400-normal.woff2','font/woff2'),AMIRI7:b('amiri-arabic-700-normal.woff2','font/woff2'),KUFI:b('reem-kufi-arabic-600-normal.woff2','font/woff2'),
 WOOD:b('wood.jpg','image/jpeg'),LEATHER:b('leather.png','image/png'),PAPER:b('paper.png','image/png'),DATA:JSON.stringify(JSON.parse(fs.readFileSync('kahf.json')))};
const out=fs.readFileSync('page.html','utf8').replace(/%([A-Z0-9]+)%/g,(m,k)=>v[k]??m);
fs.writeFileSync(process.argv[2],out);console.log(process.argv[2],(out.length/1e6).toFixed(2)+'MB');
