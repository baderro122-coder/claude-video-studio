// يجمع الصفحة والخطوط والنص والزخارف في ملف HTML واحد. الاستخدام: node build.mjs <المخرج> [artifact]
import fs from 'fs';
const b=(f,m)=>`data:${m};base64,`+fs.readFileSync(f).toString('base64'),t=f=>fs.readFileSync(f,'utf8').trim(),w=n=>b(n+'.webp','image/webp');
const v={LINK:'https://kahf-sadaqa.netlify.app',HAFS:b('UthmanicHafs-v-3.0.ttf','font/ttf'),AMIRI4:b('amiri-arabic-400-normal.woff2','font/woff2'),AMIRI7:b('amiri-arabic-700-normal.woff2','font/woff2'),SURAH:t('surah-name.txt'),DATA:JSON.stringify(JSON.parse(t('kahf.json'))),TAFSIR:JSON.stringify(JSON.parse(t('tafsir.json')).text),MARKS4:b('amiri-marks-400.woff2','font/woff2'),MARKS7:b('amiri-marks-700.woff2','font/woff2'),
 BORDER:w('border'),MARKER:w('marker'),STRIP:w('strip'),OPEN:w('open'),CLOSED:w('closed'),CLOTH:w('cloth'),
 CORNER:t('orn-corner.txt'),SIDE:t('orn-side.txt'),FOL:t('orn-fol.txt'),MED:t('orn-med.txt'),CART:t('orn-cart.txt')};
// نسختان: العامة فيها وسوم معاينة الرابط، ونسخة claude.ai بدونها لأن إطارها يمنع أي ملف خارجي
const drop=process.argv[3]==='artifact'?'public':'artifact',out=fs.readFileSync('page.html','utf8').replace(new RegExp(`<!--${drop}-->[^]*?<!--/${drop}-->\n?`,'g'),'').replace(/<!--\/?(public|artifact)-->/g,'').replace(/%([A-Z0-9]+)%/g,(m,k)=>v[k]??m);
fs.writeFileSync(process.argv[2],out);console.log(process.argv[2],(out.length/1e6).toFixed(2)+'MB');
