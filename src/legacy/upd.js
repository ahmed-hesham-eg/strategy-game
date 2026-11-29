const {spawn,execSync}=require('child_process');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const srv=spawn('python3',['-m','http.server','8766','--bind','127.0.0.1'],{cwd:'/tmp/root',stdio:'ignore'});
 // serve /tmp/serve via symlink: use dir /tmp with path /serve/
 await sleep(800);
 const ch=spawn('google-chrome',['--headless=new','--no-sandbox','--disable-gpu','--remote-debugging-port=9334','--user-data-dir=/tmp/updprof','--window-size=844,390','about:blank'],{stdio:'ignore'});
 await sleep(2500);
 const tabs=await (await fetch('http://127.0.0.1:9334/json')).json();
 const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
 let id=0;const pend={};ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}};
 const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
 const ev=async(expr)=>{const r=await send('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true});return r.result.result?r.result.result.value:r.result}
 const res={};const U='http://127.0.0.1:8766/serve/';
 await send('Page.enable');await send('Runtime.enable');
 const ver=async()=>await ev('fetch("sw.js").then(r=>r.text()).then(t=>(t.match(/VERSION="(\\d+)"/)||[])[1])');
 const swv=async()=>await ev('caches.keys().then(k=>k.join(","))');
 await send('Page.navigate',{url:U});await sleep(4000);
 res.oldCaches=await swv();res.oldCtrl=await ev('!!navigator.serviceWorker.controller');
 // swap to new1 (first update from OLD installed page)
 execSync('ln -sfn /downloads/pwanew1 /tmp/serve');
 await ev('navigator.serviceWorker.getRegistration().then(r=>r.update())');await sleep(3000);
 res.A_state=await ev('navigator.serviceWorker.getRegistration().then(r=>({w:!!r.waiting,i:!!r.installing,a:!!r.active}))');
 res.A_caches=await swv();res.A_title=await ev('document.getElementById("updbar")?"bar":"nobar"');
 // simulate full close + reopen: navigate to blank, wait, reopen
 await send('Page.navigate',{url:'about:blank'});await sleep(2500);
 await send('Page.navigate',{url:U});await sleep(4500);
 res.A_after=await ev('navigator.serviceWorker.getRegistration().then(r=>({w:!!r.waiting,a:!!r.active}))');
 res.A_caches2=await swv();res.A_hasBarCode=await ev('document.documentElement.innerHTML.indexOf("updbar")>0');
 // second update: new1 -> new2, expect prompt
 execSync('ln -sfn /downloads/pwanew2 /tmp/serve');
 await ev('navigator.serviceWorker.getRegistration().then(r=>r.update())');await sleep(3500);
 res.B_bar=await ev('document.getElementById("updbar")?document.getElementById("updbar").innerText:"nobar"');
 res.B_waiting=await ev('navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)');
 res.B_caches=await swv();
 // Later
 await ev('document.querySelectorAll("#updbar button")[1].click()');await sleep(500);
 res.B_afterLater=await ev('document.getElementById("updbar")?"bar":"hidden"');res.B_stillWaiting=await ev('navigator.serviceWorker.getRegistration().then(r=>!!r.waiting)');
 // tab hidden/visible re-prompt not simulated; reload page -> prompt again on load
 await send('Page.navigate',{url:U});await sleep(4000);
 res.B_reprompt=await ev('document.getElementById("updbar")?"bar":"nobar"');
 // press Update
 await ev('document.querySelectorAll("#updbar button")[0].click()');await sleep(5000);
 res.B_done=await ev('navigator.serviceWorker.getRegistration().then(r=>({w:!!r.waiting,a:!!r.active}))');res.B_caches2=await swv();res.B_bar2=await ev('document.getElementById("updbar")?"bar":"nobar"');
 res.B_game=await ev('typeof S!=="undefined"&&typeof startGame!=="undefined"?"ok":document.title');
 console.log(JSON.stringify(res,null,1));
 ch.kill();srv.kill();process.exit(0)
})();
