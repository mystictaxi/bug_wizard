// node tools/regress/compare.js before after : lists views whose pixels differ (PNGs from the same encoder, so bytes = pixels)
const fs=require('fs'),path=require('path');const [a,b]=process.argv.slice(2).map(n=>path.join(__dirname,'out',n));
let same=0,diff=[],miss=[];
for(const f of fs.readdirSync(a).sort()){const q=path.join(b,f);if(!fs.existsSync(q)){miss.push(f);continue}
  fs.readFileSync(path.join(a,f)).equals(fs.readFileSync(q))?same++:diff.push(f)}
console.log(`${same} same, ${diff.length} differ, ${miss.length} missing`);for(const f of diff)console.log('DIFF',f);for(const f of miss)console.log('MISSING',f);
process.exit(diff.length||miss.length?1:0);
