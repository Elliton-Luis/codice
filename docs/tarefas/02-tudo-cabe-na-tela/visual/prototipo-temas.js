const fs=require('fs'),path=require('path'),R=__dirname;
const C={bg:'#260D16',bg2:'#34131F',gold:'#D2AC5B',gold2:'#8E6B2E',cream:'#F8EED9',page:'#F3E6CB',ink:'#2B1613',wine:'#7A1D2B',dim:'#E3CDA4'};
const T="font-family:'Cormorant Garamond',Georgia,serif",B="font-family:'Alegreya Sans',Calibri,sans-serif";
const cross=(s,c=C.gold)=>`<path d="M-2.6 ${-s} H2.6 V${-s*.38} H${s*.62} V${-s*.38+5.2} H2.6 V${s} H-2.6 V${-s*.38+5.2} H${-s*.62} V${-s*.38} H-2.6Z" fill="${c}"/>`;
const rose=(px)=>{const j=['#A32638','#2F6690','#C48A2C','#3C7A57'];let a='';
for(let i=0;i<12;i++)a+=`<path d="M0 -36 C15 -48 17 -72 0 -88 C-17 -72 -15 -48 0 -36Z" transform="rotate(${i*30})" fill="${j[i%4]}" stroke="${C.gold}" stroke-width="1.6"/><path d="M0 -66 C7 -70 7 -77 0 -84 C-7 -77 -7 -70 0 -66Z" transform="rotate(${i*30})" fill="#fff" opacity=".2"/><circle cx="0" cy="-86" r="5.5" transform="rotate(${i*30+15})" fill="${j[(i+2)%4]}" stroke="${C.gold}" stroke-width="1.3"/>`;
return `<svg aria-hidden="true" width="${px}" height="${px}" viewBox="-102 -102 204 204" style="display:block;flex:none"><circle r="99" fill="#16060C" stroke="${C.gold}" stroke-width="3"/><circle r="94" fill="none" stroke="${C.gold2}" stroke-width="1"/>${a}<circle r="31" fill="#5C1522" stroke="${C.gold}" stroke-width="2.4"/><circle r="26" fill="none" stroke="${C.gold2}" stroke-width="1"/>${cross(19,'#F0D28C')}</svg>`};
const icons={
biblia:'<path d="M0 -11 C-6 -15 -14 -15 -18 -13 V11 C-14 9 -6 9 0 13 C6 9 14 9 18 11 V-13 C14 -15 6 -15 0 -11Z M0 -11 V13 M-13 -7 H-5 M-13 -1 H-5 M9 -8 V4 M5 -4 H13"/>',
santos:'<circle cy="-7" r="13"/><circle cy="-6" r="6"/><path d="M-14 16 C-13 5 -7 2 0 2 C7 2 13 5 14 16Z"/>',
concilios:'<path d="M-14 9 C-17 -4 -8 -13 0 -19 C8 -13 17 -4 14 9Z M-14 9 V15 H14 V9 M0 -10 V4 M-5 -5 H5"/>',
igreja:'<path d="M0 -20 V-10 M-4 -16 H4 M-9 0 L0 -10 L9 0 V16 H-9Z M-9 5 L-17 9 V16 H-9 M9 5 L17 9 V16 H9 M-3 16 V10 C-3 7 -1 6 0 5 C1 6 3 7 3 10 V16"/>'};
Object.assign(icons,{
at:'<path d="M-16 16 V-6 C-16 -14 -2 -14 -2 -6 V16Z M2 16 V-6 C2 -14 16 -14 16 -6 V16Z M-12 -2 H-6 M-12 4 H-6 M-12 10 H-6 M6 -2 H12 M6 4 H12 M6 10 H12"/>',
evang:'<path d="M0 -18 V18 M-11 -8 H11"/><path d="M-15 12 C-8 6 -4 12 0 8 C4 12 8 6 15 12"/><circle cy="-8" r="6"/>',
paulo:'<path d="M-12 -14 H10 C15 -14 15 -7 10 -7 H-12 C-17 -7 -17 -14 -12 -14Z M-10 -7 V12 H12 V-7 M-10 12 C-15 12 -15 18 -10 18 H9 C14 18 14 12 12 12 M-5 -1 H7 M-5 5 H4"/>',
atos:'<path d="M0 -19 C10 -8 14 0 11 8 C9 15 4 18 0 18 C-4 18 -9 15 -11 8 C-13 1 -6 -3 0 -19Z M0 2 C5 7 5 13 0 18 C-5 13 -5 7 0 2Z"/>',
nt:'<path d="M-12 -16 H12 C12 -4 7 1 0 1 C-7 1 -12 -4 -12 -16Z M0 1 V13 M-9 17 C-6 13 6 13 9 17Z M0 -12 V-4 M-3 -9 H3"/>'});
let uid=0;
const lancet=(col,ic)=>{const id='v'+(++uid);let w='';const n=14;for(let i=0;i<n;i++){const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI,f=t=>`${(50+130*Math.sin(t)).toFixed(1)} ${(84-130*Math.cos(t)).toFixed(1)}`;w+=`<path d="M50 84 L${f(a)} L${f(b)}Z" fill="${i%2?'#fff':'#000'}" fill-opacity="${[.03,.20,.16,.09][i%4]}" stroke="#16060C" stroke-width="1.4"/>`}
const arch='M5 147 V58 C5 32 27 13 50 4 C73 13 95 32 95 58 V147Z';
return `<svg aria-hidden="true" viewBox="0 0 100 150" style="display:block;width:100%;height:100%"><defs><clipPath id="${id}"><path d="${arch}"/></clipPath></defs><g clip-path="url(#${id})"><rect width="100" height="150" fill="${col}"/>${w}<circle cx="50" cy="84" r="43" fill="none" stroke="#16060C" stroke-width="1.6"/></g><path d="${arch}" fill="none" stroke="${C.gold}" stroke-width="2.6"/><path d="M10 142 V59 C10 36 29 19 50 10 C71 19 90 36 90 59 V142Z" fill="none" stroke="${C.gold}" stroke-opacity=".45" stroke-width=".8"/><circle cx="50" cy="84" r="29" fill="#1F0A11" stroke="${C.gold}" stroke-width="1.8"/><g transform="translate(50 85)" fill="none" stroke="#F0D28C" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${icons[ic]}</g><circle cx="50" cy="32" r="7" fill="#F0D28C" stroke="#16060C" stroke-width="1.4"/></svg>`};
const cats=[['biblia','Bíblia','Livros, personagens e passagens','#B07A22'],['santos','Santos','Vidas, virtudes e martírios','#2C6491'],['concilios','Concílios','Definições e decisões da Igreja','#98263A'],['igreja','Igreja','Missa, sacramentos e estrutura','#357351']];
// naves de arcos ao fundo
const nave=(w,h,n)=>{let s='';const k=w/n;for(let i=0;i<n;i++){const x=i*k,t=h*.12;for(const [m,o] of [[0,1],[k*.07,.6]])s+=`<path d="M${(x+k*.06+m).toFixed(1)} ${h} V${(t+k*.75).toFixed(1)} C${(x+k*.06+m).toFixed(1)} ${(t+k*.36).toFixed(1)} ${(x+k*.28).toFixed(1)} ${(t+k*.12).toFixed(1)} ${(x+k/2).toFixed(1)} ${(t+m).toFixed(1)} C${(x+k*.72).toFixed(1)} ${(t+k*.12).toFixed(1)} ${(x+k*.94-m).toFixed(1)} ${(t+k*.36).toFixed(1)} ${(x+k*.94-m).toFixed(1)} ${(t+k*.75).toFixed(1)} V${h}Z" fill="${m?C.bg2:'none'}" fill-opacity=".55" stroke="${C.gold}" stroke-opacity="${.14*o}" stroke-width="1"/>`}
return `<svg aria-hidden="true" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;inset:0">${s}</svg>`};
const rule=(w,c=C.gold)=>`<svg aria-hidden="true" width="${w}" height="14" viewBox="0 0 ${w} 14" style="display:block;flex:none"><path d="M0 7 H${w/2-16} M${w/2+16} 7 H${w}" stroke="${c}" stroke-width="1"/><path d="M${w/2} 0 L${w/2+6} 7 L${w/2} 14 L${w/2-6} 7Z" fill="${c}"/><circle cx="${w/2-12}" cy="7" r="1.8" fill="${c}"/><circle cx="${w/2+12}" cy="7" r="1.8" fill="${c}"/></svg>`;
const btn=(t,k='line',x='')=>`<button type="button" style="${B};font-size:17px;font-weight:700;min-height:48px;padding:0 22px;border-radius:4px;cursor:pointer;${k=='gold'?`background:${C.gold};color:${C.ink};border:1px solid ${C.gold}`:k=='wine'?`background:${C.wine};color:#FFF6E3;border:1px solid ${C.wine}`:k=='ink'?`background:transparent;color:${C.wine};border:1px solid ${C.wine}`:`background:#260D16;color:${C.cream};border:1px solid ${C.gold}`};${x}">${t}</button>`;
const doc=(title,w,h,body)=>`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>${title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;700&amp;family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&amp;display=swap">
<style>
body{margin:0}
a{color:#D2AC5B}a:hover{color:#F0D28C}
</style>
</helmet>
<div style="position:relative;width:${w}px;height:${h}px;box-sizing:border-box;overflow:hidden;font-variant-numeric:lining-nums;background:${C.bg};color:${C.cream};${B}">
${body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":${w},"height":${h}}}'>
class Component extends DCLogic {
renderVals() {
return {};
}
}
</script>
</body>
</html>
`;
const catBtn=(c,w,h,fs)=>`<button type="button" style="width:${w}px;padding:0;background:none;border:0;color:${C.cream};cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:${fs>26?10:4}px"><span style="display:block;width:${h/1.5}px;height:${h}px">${lancet(c[3],c[0])}</span><span style="${T};font-weight:700;font-size:${fs}px;line-height:1">${c[1]}</span>${fs>26?`<span style="${B};font-size:16px;line-height:1.3;color:${C.dim}">${c[2]}</span>`:''}</button>`;
const out={};
const T6=[['biblia','Bíblia toda','','#B07A22'],['at','Antigo Testamento','','#98263A'],['nt','Novo Testamento','','#2C6491'],['evang','Evangelhos','','#357351'],['paulo','Cartas Paulinas','','#6A3F86'],['atos','Atos e Apocalipse','','#B4552A']];
const it=(c,w,h,f)=>`<button type="button" style="width:${w}px;padding:0;background:none;border:0;color:${C.cream};display:flex;flex-direction:column;align-items:center;gap:8px"><span style="display:block;width:${h/1.5}px;height:${h}px">${lancet(c[3],c[0])}</span><span style="${T};font-weight:700;font-size:${f}px;line-height:1.05">${c[1]}</span></button>`;
out['TemasComputador']=['Temas',1280,720,nave(1280,720,5)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:44px 60px 36px;display:flex;flex-direction:column;align-items:center;justify-content:space-between"><div style="display:flex;flex-direction:column;align-items:center;gap:14px"><h1 style="margin:0;${T};font-weight:700;font-size:64px;line-height:1;color:#F0D28C">Bíblia</h1>${rule(240)}<h2 style="margin:0;${T};font-weight:600;font-size:30px;line-height:1">Escolha um tema</h2></div><div style="display:flex;gap:16px">${T6.map(c=>it(c,176,240,26)).join('')}</div>${btn('Voltar ao início')}</div>`];
out['TemasCelular']=['Temas',390,844,nave(390,844,2)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:26px 20px 24px;display:flex;flex-direction:column;align-items:center;justify-content:space-between"><div style="display:flex;flex-direction:column;align-items:center;gap:8px"><h1 style="margin:0;${T};font-weight:700;font-size:46px;line-height:1;color:#F0D28C">Bíblia</h1><h2 style="margin:0;${T};font-weight:600;font-size:23px;line-height:1">Escolha um tema</h2></div><div style="display:grid;grid-template-columns:165px 165px;gap:16px 10px">${T6.map(c=>it(c,165,160,21)).join('')}</div><div style="display:flex;width:100%">${btn('Voltar ao início','line','flex:1')}</div></div>`];
const pos={TemasComputador:[0,0],TemasCelular:[1360,0]};
const boards={};for(const[k,[t,w,h,b]] of Object.entries(out)){fs.writeFileSync(path.join(R,'project',k+'.dc.html'),doc(t,w,h,b));boards[k+'.dc.html']={x:pos[k][0],y:pos[k][1],w,h,title:t}}
fs.writeFileSync(path.join(R,'project/canvas.json'),JSON.stringify({v:3,createdOnFiles:{v:1,at:new Date().toISOString()},title:'Códice, visual novo',launch:{view:'canvas'},pages:[],boards,order:Object.keys(boards),notes:{},designSystems:[]},null,1));
