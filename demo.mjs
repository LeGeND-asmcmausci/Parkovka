// Run from a clean checkout on Render. Only dist/ is published.
import {readFileSync as read,writeFileSync as write,readdirSync,unlinkSync} from 'node:fs';
import {build} from 'vite';
function edit(file,fn){
 const a=read(file,'utf8'), b=fn(a);
 if(a===b)throw Error('Unexpected source: '+file);
 write(file,b);
}
Object.assign(process.env,{VITE_USE_FIXTURES:'true',VITE_API_URL:'',VITE_SOCKET_URL:'',VITE_GOOGLE_MAPS_API_KEY:''});
edit('src/main.tsx',a=>a.replaceAll('BrowserRouter','HashRouter').replace('const queryClient',`
if (!location.hash) history.replaceState(null,'','/#/login');
if (!localStorage.getItem('parkovka.language'))localStorage.setItem('parkovka.language',/^(uz|ru)/.test(navigator.language)?navigator.language.slice(0,2):'en');
const queryClient`));
edit('src/App.tsx',a=>a.replace('<RegisterPage />','<LoginPage />'));
edit('src/pages/auth/LoginPage.tsx',a=>a.replace('const { t }','const { t, language }')
 .replace(/<h1[\s\S]*?<\/form>/,`<p className="text-xs font-bold tracking-widest text-muted-foreground">BUILDORA ORIGINALS / DEMO</p>
 <h1 className="mt-3 text-4xl font-bold tracking-tight">Smart Parking</h1>
 {formError && <p role="alert">{formError}</p>}`)
 .replace("{t('auth.demoHint')}",`{{en:'Choose a role. Use sample data only. No real payments or reservations.',ru:'Выберите роль. Используйте вымышленные данные. Бронирования и оплата тестовые.',uz:'Rolni tanlang. Faqat sinov ma’lumotlarini kiriting. Haqiqiy to‘lov yoki bron amalga oshirilmaydi.'}[language]}`)
 .replace(/<p className="mt-6 text-center[\s\S]*?<\/p>/,`<a className="mt-6 block text-center font-semibold" href="https://buildora-pqpn.onrender.com/originals/smart-parking-parkovka">Buildora Originals ↗</a>`));
edit('index.html',a=>a.replace(/content="Parkovka — [^"]+"/,'content="Smart Parking interactive demo · Buildora Originals"').replace('</head>',`
<style>#demoBar{position:fixed;bottom:calc(10px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:49;display:flex;align-items:center;gap:12px;background:#0b1b33;color:#fff;border:1px solid #53627b;border-radius:30px;padding:7px 16px;font:600 12px system-ui;white-space:nowrap;box-shadow:0 4px 20px #0002}#demoBar button{cursor:pointer;color:#ffcb53}#root{padding-bottom:54px} @media(max-width:768px){#demoBar{bottom:calc(75px + env(safe-area-inset-bottom))}}</style>
</head>`).replace('</body>',`
<div id="demoBar"><span>DEMO</span><button id="resetDemo" type="button">Reset ↺</button><a href="https://buildora-pqpn.onrender.com/originals/smart-parking-parkovka">Buildora ↗</a></div>
<script>
const bar=document.getElementById('demoBar');
const showBar=()=>bar.style.display=(!location.hash||['#/login','#/register'].includes(location.hash))?'none':'flex';
showBar();addEventListener('hashchange',showBar);setInterval(showBar,350);
document.getElementById('resetDemo').onclick=()=>{
 localStorage.removeItem('parkovka.session.v1');
 localStorage.removeItem('parkovka.fixture-state.v1');
 history.replaceState(null,'','/#/login'); location.reload();
};
</script></body>`));
const folder='public/images/';
for (const [n,file] of readdirSync(folder).filter(f=>f.endsWith('.jpg')).sort().entries()){
 const color=['#0f766e','#12568b','#2563ab','#36418a','#08546a','#4e3987'][n];
 let slots='';
 for(const y of [47,273])for(let j=0;j<9;j++){
 const x=435+j*80;
 slots+='<rect x="'+x+'" y="'+y+'" width="72" height="130" rx="4" fill="none" stroke="#fff" stroke-opacity=".44" stroke-width="3"/>';
 if((n+j*7+y)%5<2)slots+='<rect x="'+(x+10)+'" y="'+(y+13)+'" width="52" height="104" rx="15" fill="#e2ebed"/><rect x="'+(x+15)+'" y="'+(y+34)+'" width="42" height="56" rx="9" fill="'+color+'"/>';
 }
 write(folder+file.replace('.jpg','.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 450"><rect width="1200" height="450" fill="'+color+'"/><g font-family="Arial,sans-serif" fill="white"><text x="72" y="258" font-size="168" font-weight="bold">P</text><text x="78" y="326" letter-spacing="4" font-size="26">PARKOVKA / 0'+(n+1)+'</text></g>'+slots+'<path stroke="#ffca52" stroke-width="8" stroke-dasharray="32 22" d="M440 225H1130"/></svg>');
 unlinkSync(folder+file);
}
for(const f of readdirSync('src/lib/api').filter(f=>f.endsWith('.ts'))){
 const path='src/lib/api/'+f;
 write(path,read(path,'utf8').replaceAll('.jpg','.svg'));
}
await build();
