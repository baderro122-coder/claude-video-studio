// يستخرج صفحات سورة الكهف بأسطر مصحف المدينة من بيانات مجمع الملك فهد. الاستخدام: node data.mjs <مسار حزمة @quran.ws/text>
import fs from 'fs';
const {Mushaf}=await import(process.argv[2]+'/quran-text.js');
const m=await Mushaf.hafs(), all=m.surah(18).ayahs.map(a=>a.render({marks:true,ayahMarks:true})).join(' ');
const pages=[];
for(let p=293;p<=304;p++){let L=m.page(p).render({marks:true,ayahMarks:true,lines:true}).split('\n');
  if(p==293)L=L.slice(-4);
  const nums=[...L.join(' ').matchAll(/۝([٠-٩]+)/g)].map(x=>+[...x[1]].map(c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).join(''));
  pages.push({p,L,from:nums[0],to:nums.at(-1)})}
const strip=s=>s.replace(/\s+/g,' ').trim();
if(strip(pages.flatMap(x=>x.L).join(' '))!==strip(all))throw Error('الأسطر لا تطابق نص السورة');
const j=m.juz(16).firstAyah; if(j.key!=='18:75')throw Error('juz '+j.key);
const isra=m.ayah(17,24).render({marks:true}), dua=isra.split(' ').slice(-5).join(' '); // آخر خمس كلمات من الإسراء ٢٤
fs.writeFileSync('kahf.json',JSON.stringify({basmala:m.ayah(1,1).render({marks:true}),dua,pages},null,1));
console.log('ok',pages.map(x=>x.p+':'+x.from+'-'+x.to+'('+x.L.length+')').join(' '),dua);
