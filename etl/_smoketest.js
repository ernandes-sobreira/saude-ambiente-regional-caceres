// Smoke test: exercita todas as views e seletores com jsdom + mock ECharts.
const fs=require('fs'); const {JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync('index.html','utf8').replace(/<script[^>]*><\/script>/g,'');
const vc=new VirtualConsole();
const handlerErrors=[];
vc.on('jsdomError',e=>handlerErrors.push(e.detail?String(e.detail).split('\n')[0]:String(e)));
const dom=new JSDOM(html,{runScripts:'outside-only',pretendToBeVisual:true,virtualConsole:vc});
const {window}=dom; global.window=window; global.document=window.document;
window.scrollTo=()=>{}; global.HTMLElement=window.HTMLElement;
let errors=[];
// mock echarts
const mkInst=()=>({option:null,setOption(opt){this.option=opt;},resize(){},dispose(){},on(){},off(){},group:''});
const reg=new Map();
window.echarts=global.echarts={
  init(el){const i=mkInst(); if(el) reg.set(el,i); return i;},
  getInstanceByDom(el){return reg.get(el)||null;},
  graphic:{LinearGradient:function(){return {};}}
};
// Concatena todos os scripts num único eval para reproduzir o escopo global
// compartilhado entre <script> tags do navegador (top-level const/let visíveis).
const bundle=[
  'assets/data/dados.js','assets/js/referencias-2026.js','assets/js/saude-cobertura.js','assets/js/charts.js',
  'assets/js/recommendations.js','assets/js/app.js'
].map(f=>fs.readFileSync(f,'utf8')).join('\n;\n');
try{ window.eval(bundle+'\n;window._testeCobertura=SAUDE_COBERTURA;'); }catch(e){ errors.push('BUNDLE: '+e.stack); }

const views=['overview','priority','saude','ambiente','correl','municipio','comparar','sazonal','legislacao','sobre'];
function click(el){ if(el) el.dispatchEvent(new window.Event('click',{bubbles:true})); }
function change(el){ if(el) el.dispatchEvent(new window.Event('change',{bubbles:true})); }

for(const v of views){
  try{
    const a=document.querySelector(`#nav a[data-view="${v}"]`); click(a);
    // exercise selects/pills present
    document.querySelectorAll('select').forEach(s=>{ try{
      if(s.options.length>1){ s.selectedIndex=s.options.length-1; change(s);
        s.selectedIndex=0; change(s);} }catch(e){errors.push('SELECT '+v+': '+e.message);} });
    document.querySelectorAll('.pillset button').forEach(b=>{try{click(b);}catch(e){errors.push('PILL '+v+': '+e.message);}});
    // re-run selects after pill switches
    document.querySelectorAll('select').forEach(s=>{try{if(s.options.length>1){s.selectedIndex=1;change(s);}}catch(e){errors.push('SELECT2 '+v+': '+e.message);}});
  }catch(e){ errors.push('VIEW '+v+': '+e.stack); }
}
// municipality global picker: switch to each municipio
try{
  document.querySelector('#nav a[data-view="municipio"]').dispatchEvent(new window.Event('click',{bubbles:true}));
  const ms=document.getElementById('muniSelect');
  for(let i=0;i<ms.options.length;i++){ ms.selectedIndex=i; change(ms); }
}catch(e){errors.push('MUNI-PICKER: '+e.stack);}


/* Regressão observacional: o SIM não tem 2025, mas o SIH tem. */
try{
 const assert=require('node:assert/strict');
 const cov=window._testeCobertura;
 const C=5102504,G='CARDIOVASCULAR';
 assert.equal(cov.valor(C,G,2023,'sim'),181);
 assert.equal(cov.valor(C,G,2024,'sim'),176);
 assert.equal(cov.valor(C,G,2025,'sim'),null);
 assert.equal(cov.valor(C,G,2025,'sih'),398);
 assert.equal(cov.valor(C,G,2025,''),null);
 // Um zero explicitamente observado não deve ser descartado.
 const synthetic='__teste_zero__', d=window.DADOS;
 d.saude_anual[synthetic]={[G]:{2024:{sih:0,sim:0}}};
 d.obitos_anual[synthetic]={[G]:{2024:0}};
 d.saude_mensal[synthetic]={[G]:[[2024,12,0]]};
 assert.equal(cov.valor(synthetic,G,2024,'sih'),0);
 assert.equal(cov.valor(synthetic,G,2024,'sim'),0);
 assert.equal(cov.valor(synthetic,G,2024,''),0);
 assert.equal(cov.valor(synthetic,G,2023,'sih'),null);
 delete d.saude_anual[synthetic]; delete d.obitos_anual[synthetic]; delete d.saude_mensal[synthetic];
 const nav=v=>click(document.querySelector('#nav a[data-view="'+v+'"]'));
 const select=(id,value)=>{const el=document.getElementById(id);el.value=String(value);change(el);};
 const pill=(id,value)=>click(document.querySelector('#'+id+' button[data-v="'+value+'"]'));
 const opts=id=>reg.get(document.getElementById(id)).option;
 const val=(o,ano,serie=0)=>o.series[serie].data[o.xAxis.data.indexOf(ano)];
 nav('saude'); select('sdScope',C); select('sdGrupo',G); pill('sdGran','anual');pill('sdMetr','abs');pill('sdSis','sim');
 let o=opts('sdSerie');
 assert.equal(val(o,2024),176); assert.equal(o.xAxis.data.includes(2025),false);
 pill('sdSis','sih');o=opts('sdSerie');
 assert.equal(val(o,2025),398);
 pill('sdSis','');o=opts('sdSerie');
 assert.equal(o.xAxis.data.includes(2025),false);
 nav('municipio');select('muniSelect',C);select('selMuniDis',G);
 o=opts('chMuniSaude');
 assert.equal(val(o,2025,0),398); assert.equal(val(o,2024,1),176);assert.equal(val(o,2025,1),null);
 nav('comparar');select('cmA',C);select('cmG',G);pill('cmGran','anual');
 o=opts('cmLines');assert.equal(o.xAxis.data.includes(2025),false);
 click(document.querySelector('#cmpMode button[data-m="anos"]'));
 pill('anGran','anual');
 assert.equal(Array.from(document.getElementById('anB').options).some(v=>v.value==='2025'),false);
 pill('anGran','mensal');
 assert.equal(Array.from(document.getElementById('anB').options).some(v=>v.value==='2025'),true);
 select('anB',2025);pill('anGran','anual');
 assert.equal(document.getElementById('anB').value,'2024');
 nav('overview');o=opts('chSaudeReg');assert.equal(o.xAxis.data.includes(2025),false);
 console.log('✅ Regressão de cobertura: SIM 176 em 2024, ausência em 2025; SIH 398 em 2025; zero observado preservado. Saúde, perfil, comparação e visão geral conferidos.');
}catch(e){errors.push('COBERTURA: '+e.stack);}

const all=[...errors,...handlerErrors];
if(all.length){ console.log('❌ ERROS ('+all.length+'):'); [...new Set(all)].slice(0,25).forEach(e=>console.log(' -',e)); process.exit(1);}
else console.log('✅ Smoke test OK — todas as 10 views, seletores, pills e 14 municípios sem erros de runtime.');
