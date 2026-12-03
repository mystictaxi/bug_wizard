// node ev.js "<js expr>"  : evaluates in a started game page
const L=require('../objects-sheet/lib');(async()=>{const {b,p}=await L.open();await p.evaluate(()=>EV(`window.L1FORCE=1;MODE='flame';muted=true;mapSeed=3;start();state='paused';0`));
console.log(await p.evaluate(a=>EV(a),process.argv[2]));await b.close()})();
