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
out['Main']=['Início, computador',1280,720,nave(1280,720,5)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:40px 64px;display:flex;align-items:center;gap:56px">
<div style="width:380px;flex:none;display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center">${rose(290)}<h1 style="margin:0;${T};font-weight:700;font-size:84px;line-height:.9;color:#F0D28C">Códice</h1><p style="margin:0;${T};font-style:italic;font-weight:600;font-size:26px;line-height:1.1;color:${C.dim}">Quiz Teológico</p>${rule(240)}<div style="display:flex;gap:12px">${btn('Ajuda')}${btn('Estatísticas')}</div></div>
<div style="flex:1;display:flex;flex-direction:column;gap:30px;align-items:center"><h2 style="margin:0;${T};font-weight:600;font-size:34px;line-height:1.1">Escolha uma categoria</h2><div style="display:flex;gap:16px">${cats.map(c=>catBtn(c,164,246,31)).join('')}</div></div></div>`];
out['InicioCelular']=['Início, celular',390,844,nave(390,844,2)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:28px 20px 24px;display:flex;flex-direction:column;align-items:center;justify-content:space-between">
<div style="display:flex;flex-direction:column;align-items:center;gap:8px">${rose(136)}<h1 style="margin:0;${T};font-weight:700;font-size:58px;line-height:.95;color:#F0D28C">Códice</h1><p style="margin:0;${T};font-style:italic;font-weight:600;font-size:21px;line-height:1;color:${C.dim}">Quiz Teológico</p></div>
<h2 style="margin:0;${T};font-weight:600;font-size:25px;line-height:1">Escolha uma categoria</h2>
<div style="display:grid;grid-template-columns:150px 150px;gap:14px 22px">${cats.map(c=>catBtn(c,150,177,25)).join('')}</div>
<div style="display:flex;gap:12px;width:100%">${btn('Ajuda','line','flex:1')}${btn('Estatísticas','line','flex:1')}</div></div>`];
const candle=`<svg aria-hidden="true" width="20" height="40" viewBox="0 0 20 40" style="display:block"><path d="M10 0 C15 6 15 11 10 14 C5 11 5 6 10 0Z" fill="#F5B940"/><path d="M10 5 C12 8 12 10 10 12 C8 10 8 8 10 5Z" fill="#FFF3CF"/><path d="M10 13 V18" stroke="#16060C" stroke-width="1.5"/><path d="M5 18 H15 V36 H5Z" fill="${C.cream}"/><path d="M5 18 H15 V20 C14 24 12 20 11 21 C9 25 7 20 5 21Z" fill="#fff"/><path d="M1 36 H19 V39 H1Z" fill="${C.gold}"/></svg>`;
const hud=(t,a,e)=>`<div style="display:flex;align-items:center;justify-content:space-between;${B};font-size:17px;font-weight:700"><div style="display:flex;align-items:center;gap:10px">${candle}<span style="${T};font-size:36px;font-weight:700;line-height:1;color:#F0D28C">${t}</span></div><div style="display:flex;gap:16px;color:${C.dim}"><span>Acertos <span style="color:#F0D28C">${a}</span></span><span>Erros <span style="color:#F0D28C">${e}</span></span></div></div>`;
// página iluminada: moldura dupla com cantos ornados
const corner=(p,r)=>`<svg aria-hidden="true" width="46" height="46" viewBox="0 0 46 46" style="position:absolute;${p};transform:rotate(${r}deg)"><path d="M2 44 V2 H44" fill="none" stroke="${C.wine}" stroke-width="2"/><path d="M8 34 C8 18 18 8 34 8 C28 12 26 16 27 21 C22 20 20 22 21 27 C16 26 12 28 8 34Z" fill="${C.wine}"/><circle cx="31" cy="15" r="3" fill="#B98A2F"/><circle cx="15" cy="31" r="3" fill="#B98A2F"/><circle cx="12" cy="12" r="3.4" fill="#2C6491"/></svg>`;
const page=(inner,pad)=>`<div style="position:relative;flex:1;box-sizing:border-box;background:${C.page};color:${C.ink};border-radius:3px;padding:${pad};display:flex;flex-direction:column;box-shadow:0 0 0 1px ${C.gold2},0 0 0 5px ${C.bg},0 0 0 6px ${C.gold}"><div aria-hidden="true" style="position:absolute;inset:12px;border:1px solid #B98A2F"></div>${corner('left:10px;top:10px',0)}${corner('right:10px;top:10px',90)}${corner('right:10px;bottom:10px',180)}${corner('left:10px;bottom:10px',270)}${inner}</div>`;
const cap=(l,s)=>`<span style="float:left;width:${s}px;height:${s}px;margin:4px 12px 2px 0;background:${C.wine};color:#F0D28C;${T};font-weight:700;font-size:${s*.86}px;line-height:${s*.92}px;text-align:center;box-shadow:inset 0 0 0 2px ${C.wine},inset 0 0 0 3px #D2AC5B">${l}</span>`;
const opts=['Jeremias','Ezequiel','Isaías','Daniel'];
const opt=(o,i,fs)=>`<button type="button" style="${B};font-size:${fs}px;font-weight:500;line-height:1.25;color:${C.ink};background:#FBF3E0;border:1px solid #A97F35;border-radius:3px;min-height:56px;padding:8px 16px;text-align:left;cursor:pointer;display:flex;align-items:center;gap:14px"><svg aria-hidden="true" width="12" height="16" viewBox="0 0 12 16" style="flex:none"><path d="M6 0 L12 8 L6 16 L0 8Z" fill="${C.wine}"/></svg>${o}</button>`;
out['PerguntaCelular']=['Pergunta, celular',390,844,nave(390,844,2)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:18px 20px 22px;display:flex;flex-direction:column;gap:18px">${hud('24s',7,2)}${page(`<p style="position:relative;margin:auto 0;${T};font-weight:600;font-size:28px;line-height:1.18">${cap('Q',58)}ual profeta teve a visão do vale de ossos secos que voltam à vida pelo sopro do Espírito?</p><div style="position:relative;display:flex;flex-direction:column;gap:10px">${opts.map((o,i)=>opt(o,i,19)).join('')}</div>`,'58px 30px 58px')}${btn('Desistir')}</div>`];
const exp=(big)=>`<div style="position:relative;margin:auto 0;display:flex;flex-direction:column;align-items:center;gap:${big?18:16}px;text-align:center"><p style="margin:0;${T};font-weight:700;font-size:${big?50:42}px;line-height:1;color:#1F6B45">Correto!</p>${rule(200,C.wine)}<p style="margin:0;${B};font-size:17px;line-height:1.3">A resposta certa é<br><span style="${T};font-weight:700;font-size:32px;line-height:1.2;color:${C.wine}">Ezequiel</span></p><p style="margin:0;${B};font-size:19px;line-height:1.42;max-width:560px">A visão de Ezequiel 37 é uma profecia sobre a restauração do povo de Israel. Deus dá vida nova ao que parecia perdido.</p><p style="margin:0;${T};font-style:italic;font-weight:600;font-size:21px;color:${C.wine}">Ezequiel 37:1-14</p></div>`;
out['ExplicacaoCelular']=['Explicação, celular',390,844,nave(390,844,2)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:18px 20px 22px;display:flex;flex-direction:column;gap:18px">${hud('26s',8,2)}${page(exp(false)+`<div style="position:relative;display:flex;flex-direction:column">${btn('Próxima pergunta','wine')}</div>`,'58px 30px 58px')}${btn('Desistir')}</div>`];
out['PerguntaComputador']=['Pergunta, computador',1280,720,nave(1280,720,5)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:24px 0 28px;width:940px;margin:0 auto;display:flex;flex-direction:column;gap:20px">${hud('24s',7,2)}${page(`<p style="position:relative;margin:auto 0;${T};font-weight:600;font-size:38px;line-height:1.2">${cap('Q',82)}ual profeta teve a visão do vale de ossos secos que voltam à vida pelo sopro do Espírito?</p><div style="position:relative;display:grid;grid-template-columns:1fr 1fr;gap:14px">${opts.map((o,i)=>opt(o,i,21)).join('')}</div>`,'60px 72px')}<div style="display:flex;justify-content:center">${btn('Desistir')}</div></div>`];
out['FimCelular']=['Fim de partida, celular',390,844,nave(390,844,2)+`<div style="position:relative;height:100%;box-sizing:border-box;padding:40px 24px 28px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center">${rose(210)}<div style="display:flex;flex-direction:column;align-items:center;gap:14px"><h1 style="margin:0;${T};font-weight:700;font-size:54px;line-height:1;color:#F0D28C">Você venceu!</h1>${rule(220)}<p style="margin:0;${T};font-weight:600;font-size:27px;line-height:1.2">12 acertos e 3 erros</p></div><p style="margin:0;background:${C.gold};color:${C.ink};font-size:19px;font-weight:700;line-height:1.3;padding:14px 20px;border-radius:4px">Novo recorde em Bíblia · Fácil · 30s:<br>12 acertos!</p><div style="display:flex;flex-direction:column;gap:12px;width:100%">${btn('Jogar de novo','gold')}${btn('Sair para o início')}</div></div>`];
const pos={Main:[0,0],PerguntaComputador:[1360,0],InicioCelular:[0,840],PerguntaCelular:[470,840],ExplicacaoCelular:[940,840],FimCelular:[1410,840]};
const boards={};for(const[k,[t,w,h,b]] of Object.entries(out)){fs.writeFileSync(path.join(R,'project',k+'.dc.html'),doc(t,w,h,b));boards[k+'.dc.html']={x:pos[k][0],y:pos[k][1],w,h,title:t}}
fs.writeFileSync(path.join(R,'project/canvas.json'),JSON.stringify({v:3,createdOnFiles:{v:1,at:new Date().toISOString()},title:'Códice, visual novo',launch:{view:'canvas'},pages:[],boards,order:Object.keys(boards),notes:{},designSystems:[]},null,1));
