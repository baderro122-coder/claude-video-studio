// يجمع الصفحة والخطوط والنص والزخارف في ملف HTML واحد. الاستخدام: node build.mjs <المخرج>
import fs from 'fs';
const b=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64'),t=f=>fs.readFileSync(f,'utf8').trim(),w=n=>b(n+'.webp','image/webp');
const v={HAFS:b('UthmanicHafs-v-3.0.ttf','font/ttf'),AMIRI4:b('amiri-arabic-400-normal.woff2','font/woff2'),AMIRI7:b('amiri-arabic-700-normal.woff2','font/woff2'),SURAH:t('surah-name.txt'),DATA:JSON.stringify(JSON.parse(t('kahf.json'))),
 BORDER:w('border'),MARKER:w('marker'),STRIP:w('strip'),OPEN:w('open'),CLOSED:w('closed'),CLOTH:w('cloth'),
 CORNER:t('orn-corner.txt'),SIDE:t('orn-side.txt'),FOL:t('orn-fol.txt'),MED:t('orn-med.txt'),CART:t('orn-cart.txt')};
const out=fs.readFileSync('page.html','utf8').replace(/%([A-Z0-9]+)%/g,(m,k)=>v[k]??m);
fs.writeFileSync(process.argv[2],out);console.log(process.argv[2],(out.length/1e6).toFixed(2)+'MB');
