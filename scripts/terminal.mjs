import {writeFileSync} from 'node:fs';

// Original pixel art. Each character is one pixel.
const colors={k:'#080b24',h:'#242052',p:'#514299',v:'#9763ff',b:'#287add',c:'#35ebff',r:'#ff409f',s:'#ffc9b7',w:'#fff2e1',d:'#192442',f:'#f695a0'};
const sprite = [
'           kk              ',
'          khhkk            ',
'      kkkkkkkkkkkk         ',
'    kkhhhhhhhppphhkk       ',
'   khhpppphhhhhhhhhhk      ',
'  khhphhhhhhhhhhrhhphk     ',
' khhhhhbhhhhhhhrrhhhphk    ',
' khhhhchhhhhhrrhhrrhhhk    ',
'khhhhchhhhhhhhhrrhhhhhhk   ',
'khhhchhhsbhhhshhhhhhhhhk   ',
'khhhbhhsshbhhsshhshhhhhhkk ',
'kkhhhhsssshhsssshsshhkkhhk ',
'kckhhswwssswswwwwwshkcckphk',
'kckhswwwwwwwwwwwwwwkcbckhhk',
'kckhswwwwwwwwwwwwwwkccckphk',
'kkkhsswwwwwwwwwwwwwkbbkhphk',
' khhhsffwwwwwwwwffskkkhhhk ',
' khkhhsswwwwkwwssshhhhhkhk ',
'  k khhhkkssssskkhhkhhk k  ',
'    kkkvhhkkkkkhvvkk kk    ',
'     kvphhhsshhhppvk       ',
'    kvhhkphhhhpkhhpvk      ',
'   kphvhkhphhphkhvhphk     ',
'   khphhkchkkhckhhpphk     ',
'   kkhhhkswwwwwskhhhk      ',
'     kkkkssssssskkkk       '];
const pixels=(rows,x=0,y=0)=> rows.map((r,j)=>[...r].map((c,i)=>colors[c]?'<path fill="'+colors[c]+'" d="M'+(i+x)+' '+(y+j)+'h1v1h-1Z"/>':'').join('')).join('\n');
const messages=['你好，我是珞祈。','写代码，也拍照。','最喜欢的快捷键？快门。'];
const typing = messages.map((s,i)=>{
  const len=[...s].length, width=len*32;
  return `<g opacity="${i===0?1:0}" class="line${i}">
    <clipPath id="clip${i}"><rect y="64" width="${width}" height="60" class="type${i}"/></clipPath>
    <text x="0" y="105" font-family="Microsoft YaHei, PingFang SC, sans-serif" fill="#f1f5ff" font-size="32" font-weight="bold" clip-path="url(#clip${i})">${s}</text>
    <path class="cursor type${i}" stroke="#ff54b5" stroke-width="4" d="M4 78v32"/>
    <style>
    @media (prefers-reduced-motion:no-preference){
      .line${i}{animation:line 13.5s ${(i-3)*4.5}s infinite both}
      rect.type${i}{animation:reveal${i} 13.5s ${(i-3)*4.5}s steps(${len},end) infinite both}
      path.type${i}{animation:cursor${i} 13.5s ${(i-3)*4.5}s steps(${len},end) infinite both}
    }
    @keyframes reveal${i}{0%,33%,100%{width:0px}10%,28%{width:${width}px}}
    @keyframes cursor${i}{0%,33%,100%{transform:translateX(0)}10%,28%{transform:translateX(${width}px)}}
    </style></g>`;
}).join('\n');
const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 144" width="1000" height="144" font-family="Consolas, monospace">
<title>luoqi@github ~ 你好，我是珞祈。写代码，也拍照。</title>
<defs><linearGradient id="night"><stop stop-color="#090e22"/><stop offset=".75" stop-color="#151337"/><stop offset="1" stop-color="#281541"/></linearGradient></defs>
<style>
@keyframes line{0%,33.2%{opacity:1}33.3%,100%{opacity:0}}
@keyframes bob{50%{transform:translateY(-4px)}}
@keyframes blink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.14)}}
@keyframes sound{50%{transform:scaleY(.22)}}
@media (prefers-reduced-motion:no-preference){
#avatar{animation:bob 2s ease-in-out infinite}
#eyes{transform-origin:12px 14px;animation:blink 3.75s infinite}
.bar{transform-origin:0 78px;animation:sound 1.2s ease-in-out infinite}
}
</style>
<rect width="1000" height="144" rx="14" fill="url(#night)"/>
<g transform="translate(34)">
<text y="51" font-size="27" font-weight="bold" fill="#55f4ff">luoqi<tspan fill="#9480ff">@github</tspan><tspan fill="#ff5cae">:~$ </tspan><tspan fill="#dbe5ff">whoami</tspan></text>
${typing}
</g>
<g stroke-width="6" stroke-linecap="round">
${Array.from({length:22},(_,i)=>{const h=5+Math.round(26*Math.sin(i*.79)**2);return `<path class="bar" style="animation-delay:-${i*.17}s" d="M${568+i*10} ${78-h}v${2*h}" stroke="${['#46cbfa','#7c92ff','#a379ff','#fe65c2'][Math.floor(i/6)]}"/>`}).join('')}
</g>
<g transform="translate(825 10) scale(5)" shape-rendering="crispEdges">
<g id="avatar">${pixels(sprite)}
<g id="eyes">${pixels(['kkk   kkk','wpk   wpk','kck   kck'],7,13)}</g></g>
${pixels(['kkkkkkkkkkkkkkk','kpppppppppppppk','kphhhhhhhhhhhpk','kphhhhccchhhhpk','kphhhhhchhhhhpk','kpppppppppppppk','kkkkkkkkkkkkkkkkkk'],4,20)}
</g></svg>`;
writeFileSync('assets/terminal.svg',art+'\n');
