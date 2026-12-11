import { mountRankModel, rankFallback, stopRankModel } from "./rank-models";

export function mountArcade(app, layer, toastNode, games, getState, onAction, onSlots) {
const controller = new AbortController();
function listen(target, type, handler, options = {}) {
  target?.addEventListener(type, handler, { ...(typeof options === "boolean" ? { capture: options } : options), signal: controller.signal });
}

'use strict';

const icons={menu:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 5v14m5-10-3 3 3 3"/>',home:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',history:'<path d="M3 11a9 9 0 1 1 2 7M3 4v7h7M12 7v5l3 2"/>',heart:'<path d="M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12Z"/>',receipt:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1"/><circle cx="16" cy="16" r="1"/><circle cx="12" cy="12" r="1"/>',cards:'<rect x="4" y="3" width="12" height="17" rx="2"/><path d="M17 7h3v14H9M8 9l2-2 2 2-2 3z"/>',box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 5 9-5M12 12v9"/>',gift:'<rect x="3" y="8" width="18" height="5" rx="1"/><path d="M5 13v8h14v-8M12 8v13M12 8C2 8 6 0 10 4l2 4c10 0 6-8 2-4z"/>',users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a4 4 0 0 1 0 8M19 14a6 6 0 0 1 3 6"/>',wallet:'<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M21 10h-7v5h7m-4-2.5h.1"/>',bell:'<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5zM10 20h4"/>',search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',chat:'<path d="M3 4h18v13H9l-6 4zM7 9h10M7 13h6"/>',arrow:'<path d="m9 5 7 7-7 7"/>',back:'<path d="m15 5-7 7 7 7"/>',down:'<path d="M12 3v17m-6-6 6 6 6-6"/>',plus:'<path d="M12 4v16M4 12h16"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',settings:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6"/>',ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM13 7v2m0 3v2m0 3v1"/>',refresh:'<path d="M4 9a8 8 0 0 1 14-4l2 3M20 3v5h-5M20 15a8 8 0 0 1-14 4l-2-3M4 21v-5h5"/>',medal:'<circle cx="12" cy="15" r="6"/><path d="m7 3 5 6 5-6M9 15l2 2 4-4"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9M12 6v12"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',link:'<path d="M9 15l6-6M8 16l-2 2a3.5 3.5 0 0 1-5-5l5-5a4 4 0 0 1 5 0m2 8a4 4 0 0 0 5 0l5-5a3.5 3.5 0 0 0-5-5l-2 2"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',logout:'<path d="M10 3H4v18h6m-1-9h12m-4-4 4 4-4 4"/>',community:'<path d="M6 6c4-2 8-2 12 0l3 11-5 2-2-3h-4l-2 3-5-2z"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>'};
Object.assign(icons,{"navmenu":"<rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"4\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M6 7h12M6 12h12M6 17h9\" stroke=\"var(--icon-cut,#262a30)\" stroke-width=\"2.1\"/>","spade":"<path d=\"M12 1.8C9.7 5.1 2 8.7 2 14a5.6 5.6 0 0 0 9.1 4.3l-1.5 4h4.8l-1.5-4A5.6 5.6 0 0 0 22 14C22 8.7 14.3 5.1 12 1.8Z\" fill=\"currentColor\" stroke=\"none\"/>","navgift":"<path d=\"M3 9h18v5h-2v8h-6v-8h-2v8H5v-8H3Z\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 9C4 10 4 1 8 3c2 1 4 6 4 6s2-5 4-6c4-2 4 7-4 6Z\" stroke-width=\"2.3\"/>","navchat":"<path d=\"M11 2a9 9 0 0 0-8 13l-1 5 5-2a9 9 0 0 0 4 1c-1.4-1.5-2-3.1-2-5a8 8 0 0 1 9-8A9 9 0 0 0 11 2Z\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M17 8a6.5 6.5 0 0 1 5.5 10l1 4-4-1.5A6.5 6.5 0 1 1 17 8Z\" fill=\"currentColor\" stroke=\"none\"/>","lobbygrid":"<g fill=\"currentColor\" stroke=\"none\"><rect x=\"2\" y=\"2\" width=\"9\" height=\"9\" rx=\"2.5\"/><rect x=\"13\" y=\"2\" width=\"9\" height=\"9\" rx=\"2.5\"/><rect x=\"2\" y=\"13\" width=\"9\" height=\"9\" rx=\"2.5\"/><rect x=\"13\" y=\"13\" width=\"9\" height=\"9\" rx=\"2.5\"/></g>","originals":"<circle cx=\"12\" cy=\"12\" r=\"11\" fill=\"currentColor\" stroke=\"none\"/><g fill=\"var(--icon-cut,#262a30)\" stroke=\"none\"><path fill-rule=\"evenodd\" d=\"M3.3 7.1h4.2c3.6 0 5.4 1.9 5.4 4.9s-1.8 4.9-5.4 4.9H3.3Zm3 2.5v4.8h1.2c1.6 0 2.3-.8 2.3-2.4s-.7-2.4-2.3-2.4Z\"/><path d=\"M20.7 8.3 19 10.2a3.3 3.3 0 0 0-2.1-.9c-1.6 0-2.5 1-2.5 2.7 0 1.8 1 2.8 2.5 2.8.5 0 1-.1 1.3-.3v-1h-1.7v-2.2h4.4v4.6a7.2 7.2 0 0 1-4.2 1.3c-3.4 0-5.3-2-5.3-5.1 0-3 2.1-5.1 5.3-5.1 1.6 0 3 .5 4 1.3Z\"/></g>","sortbars":"<path d=\"M3 5h18M6 10h12M9 15h6M11 20h2\" stroke-width=\"3\"/>","tune":"<path d=\"M3 5h18M3 12h18M3 19h18\" stroke-width=\"2.4\"/><g fill=\"currentColor\" stroke=\"none\"><rect x=\"7\" y=\"2\" width=\"3\" height=\"6\" rx=\"1\"/><rect x=\"14\" y=\"9\" width=\"3\" height=\"6\" rx=\"1\"/><rect x=\"7\" y=\"16\" width=\"3\" height=\"6\" rx=\"1\"/></g>","diefilled":"<rect x=\"2\" y=\"2\" width=\"20\" height=\"20\" rx=\"4\" fill=\"currentColor\" stroke=\"none\"/><g fill=\"var(--icon-cut,#262a30)\" stroke=\"none\"><circle cx=\"7\" cy=\"7\" r=\"1.6\"/><circle cx=\"17\" cy=\"7\" r=\"1.6\"/><circle cx=\"12\" cy=\"12\" r=\"1.6\"/><circle cx=\"7\" cy=\"17\" r=\"1.6\"/><circle cx=\"17\" cy=\"17\" r=\"1.6\"/></g>","caret":"<path d=\"m6 9 6 7 6-7Z\" fill=\"currentColor\" stroke=\"none\"/>","prevfilled":"<path d=\"m15 5-8 7 8 7Z\" fill=\"currentColor\" stroke=\"none\"/>","nextfilled":"<path d=\"m9 5 8 7-8 7Z\" fill=\"currentColor\" stroke=\"none\"/>","walletfilled":"<path d=\"M4 4h14a2 2 0 0 1 2 2v3h-5a4 4 0 0 0 0 8h5v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm11 7h7v4h-7a2 2 0 1 1 0-4Z\" fill=\"currentColor\" stroke=\"none\"/>"});
Object.assign(icons,{"sortbars":"<path d=\"M3 4.5h18M6 9.5h12M9 14.5h6M11 19h2\" stroke-width=\"3.2\"/>","tune":"<g stroke-width=\"2.6\"><path d=\"M3 5h5m4 0h9M3 12h10m4 0h4M3 19h5m4 0h9\"/><path d=\"M9.5 2v6M15 9v6M9.5 16v6\" stroke-width=\"3.3\"/></g>","navgift":"<rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2.3\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"2\" y=\"7\" width=\"20\" height=\"5\" rx=\"1.5\" fill=\"currentColor\" stroke=\"none\"/><path d=\"M12 7C4 8 5 0 9 3l3 4 3-4c4-3 5 5-3 4Z\" stroke-width=\"2\"/><path d=\"M12 8v14\" stroke=\"var(--icon-cut,#262a30)\" stroke-width=\"2.2\"/><path d=\"M3 12h18\" stroke=\"var(--icon-cut,#262a30)\" stroke-width=\"1.5\"/>"});
icons.rocket='<path d="M9 15 6 18l-1-5 5-5 5-4 5-1-1 5-4 5-5 5-5-1m9-8 2 2M4 20l3-3"/>';const I=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(icons[n]||icons.dice)+'</svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function stored(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function store(key,value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
let compact=stored('blockbet-rail',false),favs=new Set(stored('blockbet-favs',[])),recent=stored('blockbet-recent',[]),category='all',query='',sort='featured',tab='all',limit=10,pop='',sub='',modal='',chat=false;

const groups=[['all','Lobby','lobbygrid'],['arcade','Originals','originals'],['tables','Table games','cards'],['packs','Packs','box'],['recent','Recents','history'],['favourites','Favourites','heart']];
function path(){
 const hash=location.hash.slice(1);
 if(hash==='live-bets')return '/history';
 const route=hash.split(/[?#]/)[0];
 return route==='/gamble'||!route.startsWith('/')?'/':route;
}
function go(p){if(path()===p){render()}else location.hash=p}

function art(g){return "/seat-arcade/"+g[0]+".webp"}
function btn(text,action,cl='',icon=''){return '<button type="button" class="'+cl+'" data-act="'+action+'">'+(icon?I(icon):'')+text+'</button>'}
function nav(text,icon,act,active){return btn('<span>'+text+'</span>',act,'nav-item'+(active?' active':''),icon)}
function card(g){return '<article class="lobby-game-card"><div class="fallback">'+I('dice')+'<strong>'+esc(g[1])+'</strong></div><img src="'+art(g)+'" alt="'+esc(g[1])+'" loading="lazy" decoding="async" data-cover="'+g[0]+'"><a class="game-link" href="#/game/'+g[0]+'" aria-label="Open '+esc(g[1])+'" data-game="'+g[0]+'"></a><button class="fav '+(favs.has(g[0])?'on':'')+'" aria-label="'+(favs.has(g[0])?'Remove from':'Add to')+' favourites" data-act="fav:'+g[0]+'">'+I('heart')+'</button></article>'}
function shelf(title,icon,list,id){const cat={recent:'recent',originals:'arcade',tables:'tables',packs:'packs'}[id];return '<section class="shelf"><div class="shelf-head"><h2>'+(cat?'<button class="shelf-title" type="button" data-act="cat:'+cat+'">'+I(icon)+esc(title)+'<span class="section-chevron">'+I('arrow')+'</span></button>':I(icon)+esc(title))+'</h2><div class="shelf-actions">'+(cat?btn('View all','cat:'+cat,'shelf-all','arrow'):'')+'<div class="arrows">'+btn('','scroll:'+id+':-1','round','prevfilled')+btn('','scroll:'+id+':1','round','nextfilled')+'</div></div></div>'+(list.length?'<div class="cards" id="'+id+'">'+list.map(card).join('')+'</div>':'<div class="empty">Nothing here yet.</div>')+'</section>'}
function history(){
 const { history, liveBets, feedError } = getState();
 if(tab==='races')return '<section id="history"><div class="bet-controls">'+betTabs()+'</div><a class="pill" href="#/race">View race standings</a></section>';
 let rows=tab==='mine'?history:liveBets;
 if(tab==='high')rows=[...rows].sort((a,b)=>b.wager-a.wager);
 if(tab==='luckiest')rows=[...rows].sort((a,b)=>b.payout/b.wager-a.payout/a.wager);
 return '<section id="history"><div class="bet-controls">'+betTabs()+'<div class="spacer"></div>'+siteSelect('limit','Number of rows')+'</div>'+
   (rows.length?rows.slice(0,limit).map(r=>'<div class="betrow"><div class="game-info"><div><strong>'+esc(r.game)+'</strong><small>'+esc(tab==='mine'?'You':r.label)+'</small></div></div><div><small>Bet amount</small><strong>'+usd(r.wager)+'</strong></div><div><small>Multiplier</small><strong>'+ (r.payout/r.wager).toFixed(2)+'×</strong></div><div><small>Payout</small><strong class="'+(r.payout?'win':'loss')+'">'+usd(r.payout)+'</strong></div></div>').join(''):'<div class="empty">'+(tab!=='mine'&&feedError?'Live bets are currently unavailable.':'No bets yet.')+'</div>')+'</section>';
}
function usd(cents){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(cents/100)}
function betTabs(){return [['mine','My bets'],['all','All bets'],['high','High rollers'],['races','Races'],['luckiest','Luckiest']].map(x=>btn(x[1],'tab:'+x[0],tab===x[0]?'active':'')).join('')}
function bannerEmblem(kind){
const id='banner-glass-'+kind;
const symbol=kind==='people'?'<g transform="rotate(-8 120 120)"><circle cx="151" cy="81" r="25"/><path d="M143 118c30-2 49 13 49 39v5c0 8-6 12-13 12h-31c6-9 8-19 6-30-2-10-5-18-11-26z"/><circle cx="101" cy="78" r="28"/><path d="M55 160c0-28 18-46 46-46s46 18 46 46v9c0 9-7 15-16 15H71c-9 0-16-6-16-15z"/></g>':'<g transform="rotate(-5 120 120)"><path fill-rule="evenodd" d="M67 67c12-6 24-9 37-10l5 9c8-1 16-1 24 0l5-9c13 1 25 4 37 10 16 23 24 48 21 77-10 9-22 15-34 19l-10-15c7-3 12-6 16-10-29 13-65 13-94 0 4 4 9 7 16 10l-10 15c-12-4-24-10-34-19-3-29 5-54 21-77Zm29 44a11 14 0 1 0 0 28 11 14 0 0 0 0-28Zm50 0a11 14 0 1 0 0 28 11 14 0 0 0 0-28Z"/></g>';

const fill=n=>'url(#'+id+'-'+n+')';
return '<svg viewBox="0 0 260 260" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="emblem"><defs>'+
'<linearGradient id="'+id+'-wall" x1="12%" y1="6%" x2="84%" y2="95%"><stop stop-color="#f9ad70"/><stop offset=".19" stop-color="#713009"/><stop offset=".51" stop-color="#a44d20"/><stop offset=".82" stop-color="#f7ad73"/><stop offset="1" stop-color="#6e2909"/></linearGradient>'+
'<linearGradient id="'+id+'-rim" x1="10%" y1="0%" x2="89%" y2="95%"><stop stop-color="#ffe2be"/><stop offset=".13" stop-color="#c47740"/><stop offset=".36" stop-color="#78350f"/><stop offset=".53" stop-color="#ed9e58"/><stop offset=".81" stop-color="#ffca92"/><stop offset="1" stop-color="#7e3511"/></linearGradient>'+
'<radialGradient id="'+id+'-glass" cx="32%" cy="18%" r="90%"><stop stop-color="#f9bb82"/><stop offset=".26" stop-color="#bf692e"/><stop offset=".58" stop-color="#9a4314"/><stop offset=".82" stop-color="#63300e"/><stop offset="1" stop-color="#d17d37"/></radialGradient>'+
'<radialGradient id="'+id+'-reflection" cx="28%" cy="7%" r="76%"><stop stop-color="#fff0d2" stop-opacity=".85"/><stop offset=".44" stop-color="#ffdbad" stop-opacity=".22"/><stop offset=".78" stop-color="#ffdbad" stop-opacity="0"/></radialGradient>'+
'<linearGradient id="'+id+'-symbol" x1="18%" y1="0%" x2="82%" y2="100%"><stop stop-color="#fffaf0"/><stop offset=".43" stop-color="#ffe5c7"/><stop offset="1" stop-color="#f7be88"/></linearGradient>'+
'<linearGradient id="'+id+'-symbolside" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="#d78b4b"/><stop offset="1" stop-color="#794019"/></linearGradient>'+
'</defs><g transform="translate(9 2) rotate(-10 130 130) translate(130 130) scale(.96 1) translate(-130 -130)">'+
'<circle cx="133" cy="136" r="122" fill="#78380f"/><circle cx="128" cy="127" r="122" fill="'+fill('wall')+'"/><circle cx="124" cy="123" r="119" fill="'+fill('rim')+'"/><circle cx="124" cy="123" r="113" fill="#814219"/><circle cx="124" cy="123" r="109" fill="'+fill('glass')+'"/>'+
'<circle cx="124" cy="123" r="105" fill="none" stroke="#e7a36c" stroke-opacity=".52" stroke-width="2"/><circle cx="124" cy="123" r="108" fill="'+fill('reflection')+'"/>'+
'<path d="M21 103A105 105 0 0 1 167 27" fill="none" stroke="#fff0d3" stroke-width="3" stroke-linecap="round" opacity=".53"/><path d="M228 142A106 106 0 0 1 143 227" fill="none" stroke="#ffd2a2" stroke-width="4" stroke-linecap="round" opacity=".46"/>'+
'<g transform="translate(124 123) scale(1.18) translate(-120 -120)"><g fill="'+fill('symbolside')+'" transform="translate(2 6)">'+symbol+'</g><g fill="'+fill('symbolside')+'" transform="translate(1 3)">'+symbol+'</g><g fill="'+fill('symbol')+'">'+symbol+'</g></g>'+
'<path d="M40 59Q99 11 169 37Q101 24 53 76Z" fill="#ffe5c2" opacity=".13"/></g></svg>';
}

const sortOptions=[['featured','Featured'],['az','A–Z'],['za','Z–A']];
function dropdownOptions(kind){return kind==='sort'?sortOptions:kind==='filter'?groups.map(g=>[g[0],g[0]==='all'?'All games':g[1]]):[10,20,50].map(n=>[String(n),String(n)])}
function dropdownValue(kind){return kind==='sort'?sort:kind==='filter'?category:String(limit)}
function siteSelect(kind,label){const value=dropdownValue(kind),text=kind==='sort'&&value==='featured'?'Sort':kind==='filter'&&value==='all'?'Filter':dropdownOptions(kind).find(x=>x[0]===value)?.[1]||label;return '<button type="button" class="site-select" data-act="dropdown:'+kind+'" aria-label="'+label+'" aria-haspopup="listbox" aria-expanded="false">'+(kind==='limit'?'':'<span class="select-icon">'+I(kind==='sort'?'sortbars':'tune')+'</span>')+'<span class="select-label">'+esc(text)+'</span>'+I('caret')+'</button>'}
let activeDropdown=null;
function closeDropdown(restore=false){const prev=activeDropdown;if(!prev)return;activeDropdown=null;prev.anchor.setAttribute('aria-expanded','false');prev.menu.remove();if(restore&&prev.anchor.isConnected)prev.anchor.focus({preventScroll:true})}
function openDropdown(kind){const anchor=document.querySelector('[data-act="dropdown:'+kind+'"]');if(!anchor)return;if(activeDropdown?.kind===kind){closeDropdown(true);return}closeDropdown();const menu=document.createElement('div');menu.id='site-dropdown';menu.setAttribute('role','listbox');menu.setAttribute('aria-label',kind==='limit'?'Number of rows':kind==='sort'?'Sort games':'Filter games');menu.innerHTML=dropdownOptions(kind).map(([v,t])=>'<button type="button" class="site-option" data-act="choose:'+kind+':'+v+'" role="option" aria-selected="'+(dropdownValue(kind)===v)+'">'+esc(t)+'<span class="option-dot"></span></button>').join('');document.body.append(menu);anchor.setAttribute('aria-expanded','true');const r=anchor.getBoundingClientRect(),w=Math.min(Math.max(r.width,kind==='filter'?190:145),innerWidth-20),below=innerHeight-r.bottom-10,above=r.top-10,avail=Math.max(below,above);menu.style.width=w+'px';menu.style.maxHeight=Math.max(80,Math.min(310,avail-6))+'px';menu.style.left=Math.max(10,Math.min(r.left,innerWidth-w-10))+'px';const h=menu.offsetHeight;menu.style.top=(below>=h+6||below>=above?r.bottom+6:Math.max(8,r.top-h-6))+'px';activeDropdown={kind,anchor,menu};menu.querySelector('[aria-selected=true]')?.focus({preventScroll:true})}
function chooseDropdown(kind,value){if(!dropdownOptions(kind).some(x=>x[0]===value))return;closeDropdown();if(kind==='sort'){sort=value;render()}else if(kind==='filter'){openCategory(value,false)}else{limit=Number(value);render()}}
function openCategory(id,clear=true){if(!groups.some(g=>g[0]===id))return;category=id;if(clear)query='';go(id==='all'?'/':'/category/'+id)}
function syncCategory(){const m=path().match(/^\/category\/([^/]+)$/);if(m){category=groups.some(g=>g[0]===m[1])?m[1]:'all'}else if(path()==='/')category='all'}
function catalogueGrid(title,list){return '<section class="shelf catalogue-section'+(query?' has-query':'')+(list.length?'':' is-empty')+'" aria-label="'+esc(title)+'"><div class="catalogue-head"><h2>'+esc(title)+'</h2><small>'+list.length+' '+(list.length===1?'game':'games')+'</small></div>'+(list.length?'<div class="cards catalogue-grid" id="results">'+list.map(card).join('')+'</div>':'<div class="empty">Nothing here yet.</div>')+'</section>'}



listen(window,'resize',()=>closeDropdown());listen(window,'scroll',e=>{if(activeDropdown&&e.target!==activeDropdown.menu&&!activeDropdown.menu.contains(e.target instanceof Node?e.target:null))closeDropdown()},{capture:true,passive:true});
listen(document,'keydown',e=>{if(!activeDropdown)return;const options=[...activeDropdown.menu.querySelectorAll('.site-option')],i=options.indexOf(document.activeElement);if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeDropdown(true)}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?options.length-1:e.key==='ArrowDown'?(i+1)%options.length:(i-1+options.length)%options.length;options[j]?.focus()}else if(e.key==='Tab')closeDropdown()});
function lobby(){let list=games.filter(g=>(category==='all'||category===g[2]||category==='recent'&&recent.includes(g[0])||category==='favourites'&&favs.has(g[0]))&&g[1].toLowerCase().includes(query.toLowerCase()));if(sort==='az')list.sort((a,b)=>a[1].localeCompare(b[1]));if(sort==='za')list.sort((a,b)=>b[1].localeCompare(a[1]));const all=category==='all'&&!query;return ('<div class="banner-carousel"><div class="banners banner-track"><button class="banner" data-act="cat:arcade"><div><span class="tag">'+I('gift').replace('<svg','<svg style="width:12px;height:12px"')+' BlockBet</span><h2>Play with<br>Play USD</h2><p>Explore BlockBet Originals</p></div></button></div></div>')+'<nav class="categories" aria-label="Game categories">'+groups.map(g=>btn(g[1],'cat:'+g[0],'category'+(category===g[0]?' active':''),g[2])).join('')+'</nav><div class="toolbar"><button type="button" class="mobile-search-toggle round" data-act="mobile-search" aria-label="Search games">'+I('search')+'</button><label class="search">'+I('search')+'<input id="search" type="search" aria-label="Search games" placeholder="Search game" value="'+esc(query)+'"></label>'+siteSelect('sort','Sort games')+siteSelect('filter','Filter games')+''+'<div class="toolbar-end"><button type="button" class="pill random-icon" data-act="random" aria-label="Random game">'+I('diefilled')+'<span>Random</span></button><button type="button" class="pill density-icon" data-act="card-density" aria-label="Change card size" aria-pressed="'+(stored('blockbet-density',3)===4)+'">'+I('tune')+'</button></div>'+'</div><div id="shelves">'+shelves(list,all)+'</div>'+history()}
function shelves(list,all){if(!all)return catalogueGrid(query?'Search results':groups.find(x=>x[0]===category)?.[1]||'Games',list);return (recent.length?shelf('Jump back in','history',recent.map(id=>games.find(g=>g[0]===id)).filter(Boolean),'recent'):'')+shelf('Originals','originals',list.filter(g=>g[2]==='arcade'),'originals')+shelf('Table games','cards',list.filter(g=>g[2]==='tables'),'tables')+shelf('Packs','box',list.filter(g=>g[2]==='packs'),'packs')}
const tiers = [
 { kind:'base', title:'Base', xp:0, perk:'Access all Play USD games' },
 { kind:'bronze', title:'Bronze', xp:1000, perk:'Bronze 3D emblem' },
 { kind:'silver', title:'Silver', xp:5000, perk:'Silver 3D emblem' },
 { kind:'gold', title:'Gold', xp:25000, perk:'Animated gold emblem' },
 { kind:'platinum', title:'Platinum', xp:100000, perk:'Platinum 3D emblem' },
 { kind:'emerald', title:'Emerald', xp:300000, perk:'Emerald 3D emblem' },
 { kind:'diamond', title:'Diamond', xp:750000, perk:'Diamond 3D emblem' },
 { kind:'obsidian', title:'Obsidian', xp:1500000, perk:'Obsidian 3D emblem' },
];
let tierIndex=0, rankKey='';
function currentTier(xp){return tiers.findLastIndex(tier=>xp>=tier.xp)}
let affiliateBack='/';
function affiliate(){return '<section class="affiliate"><div class="aff-heading">'+btn('','aff-back','round aff-back','back')+'<h1>Affiliates</h1></div><div class="empty">There is no active affiliate program.</div></section>'}
function redeem(){return '<section class="redeem"><h1 class="page-title">Redeem a code</h1><div class="empty">There are no active promo codes.</div></section>'}
function wallet(){const state=getState();return '<div class="pop wallet" role="dialog" aria-label="Play USD wallet"><div class="balance-title">Play USD balance</div><div class="big-number">'+usd(getState().balance)+'</div><div class="wallet-row"><span class="coin">$</span><div><strong>Play USD</strong><small>Play money · No cash value</small></div></div>'+'<p class="wallet-reset-help">Reset is available when your balance is below $0.10.</p>'+
  '<button type="button" class="pill primary" data-act="reset-wallet" '+(state.balance>=10||state.resetting?'disabled':'')+'>'+(state.resetting?'Resetting…':'Reset to 100K')+'</button>'+
  btn('Send Play USD','chat','pill')+btn('Close','close-wallet','pill')+
  (state.walletNotice?'<p role="status">'+esc(state.walletNotice)+'</p>':'')+'</div>'}
function account(){const state=getState();return '<div class="pop menu" role="dialog" aria-label="Account menu">'+(state.isGuest?btn('Log in','sign-in','','person')+btn('Register','sign-up','','person'):'<p>'+esc(state.displayName||'BlockBet player')+' · '+tiers[currentTier(state.xp)].title+'</p>'+btn('Account details','account-details','','person')+btn('Transactions','transactions','','receipt')+btn('Sign out','sign-out','logout','logout'))+'<hr>'+btn('Rewards','rewards','','gift')+btn('Play control','responsible','','shield')+'</div>'}
function gameRoom(id){
 const game=games.find(g=>g[0]===id);
 if(!game)return '<div class="empty">Game not found. '+btn('Back to lobby','home','pill')+'</div>';
 return '<section class="game-room"><div class="room-head"><div class="room-title">'+btn('All games','home','room-back','back')+'<h1>'+esc(game[1])+'</h1></div><span class="room-note">BLOCKBET ORIGINALS</span></div><div data-blockbet-page class="blockbet-game"></div></section>';
}
function mobileLayout(){return matchMedia('(max-width:680px)').matches}
let bannerIndex=0,bannerTimer=0,bannerNode=null;
function updateBanner(index,animate=true){const track=document.querySelector('.banner-track');if(!track)return;bannerIndex=Math.max(0,Math.min(1,index));track.scrollTo({left:bannerIndex*track.clientWidth,behavior:animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});document.querySelectorAll('.banner-dot').forEach((b,i)=>b.setAttribute('aria-current',String(i===bannerIndex)))}
function setupBanners(){const track=document.querySelector('.banner-track');if(track===bannerNode||!track||track.children.length<2)return;clearInterval(bannerTimer);bannerNode=track;if(!track)return;bannerIndex=0;let frame=0;track.addEventListener('scroll',()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!track.clientWidth)return;bannerIndex=Math.max(0,Math.min(1,Math.round(track.scrollLeft/track.clientWidth)));document.querySelectorAll('.banner-dot').forEach((b,i)=>b.setAttribute('aria-current',String(i===bannerIndex)))})},{passive:true});if(!matchMedia('(prefers-reduced-motion: reduce)').matches)bannerTimer=setInterval(()=>{if(mobileLayout()&&!document.hidden&&track.isConnected&&!modal&&!pop&&track.getBoundingClientRect().bottom>0&&track.getBoundingClientRect().top<innerHeight&&!track.matches(':focus-within'))updateBanner(1-bannerIndex)},6500)}
let mobileMenuOpen=false,mobileMenuTimer=0;
function mobileTabIndex(p){if(mobileMenuOpen)return 0;if(modal==='rewards'||modal==='tiers')return 2;if(chat||p==='/chat')return 3;if(p==='/menu'||p==='/account'||p==='/affiliate'||p==='/promo/redeem')return 0;return 1}
function mobileNav(p){return '<nav class="mobile-nav" aria-label="Mobile navigation" style="--nav-index:'+mobileTabIndex(p)+'"><span class="mobile-nav-indicator" aria-hidden="true"><span class="mobile-nav-indicator-core"></span></span>'+[['Menu','navmenu','mobile-menu'],['Casino','spade','home'],['Rewards','navgift','rewards'],['Chat','navchat','mobile-chat']].map(([label,icon,action],i)=>btn('<span>'+label+'</span>',action,'mobile-tab'+(i===mobileTabIndex(p)?' active':''),icon)).join('')+'</nav>'}
let mobileNavIntent=null,mobileNavIntentTimer=0;
const navReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function pulseNav(nav,direction=0){
 if(navReduced())return;
 const pill=nav.querySelector('.mobile-nav-indicator-core');if(!pill?.animate)return;
 pill.getAnimations().forEach(a=>a.cancel());
 pill.style.transformOrigin=direction>0?'left center':direction<0?'right center':'center';
 pill.animate([{transform:'scale(1)'},{transform:'scale(1.15,1.055)',offset:.34},{transform:'scale(.985,1)',offset:.78},{transform:'scale(1)'}],{duration:360,easing:'cubic-bezier(.22,.72,.25,1)',fill:'none'});
}
function syncMobileNav(p=path()){
 const slot=document.getElementById('mobile-nav-slot');if(!slot)return;
 let nav=slot.querySelector('.mobile-nav');if(!nav){slot.innerHTML=mobileNav(p);nav=slot.querySelector('.mobile-nav')}
 const i=mobileNavIntent??mobileTabIndex(p),previous=Number(nav.dataset.selected??i);
 if(previous!==i){nav.style.setProperty('--nav-index',String(i));pulseNav(nav,Math.sign(i-previous))}
 else nav.style.setProperty('--nav-index',String(i));
 nav.dataset.selected=String(i);
 nav.querySelectorAll('.mobile-tab').forEach((tab,k)=>{const active=k===i;tab.classList.toggle('active',active);if(active)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');if(k===0){tab.setAttribute('aria-haspopup','dialog');tab.setAttribute('aria-expanded',String(mobileMenuOpen))}if(k===2){tab.setAttribute('aria-haspopup','dialog');tab.setAttribute('aria-expanded',String(modal==='rewards'||modal==='tiers'))}if(k===3){tab.setAttribute('aria-haspopup','dialog');tab.setAttribute('aria-expanded',String(chat));tab.setAttribute('aria-controls','dg-chat-panel')}});
}
function selectMobileNav(tab){
 const nav=tab.closest('.mobile-nav'),i=[...nav.querySelectorAll('.mobile-tab')].indexOf(tab),before=mobileTabIndex(path());
 if(i<0)return;
 const action=tab.dataset.act;
 // Keep the target selected through intermediate menu-close and hash-route renders.
 mobileNavIntent=i===0&&mobileMenuOpen?null:i===2&&modal==='rewards'?null:i===3&&chat?null:i;
 clearTimeout(mobileNavIntentTimer);
 if(i===before)pulseNav(nav);
 if(modal==='rewards'&&i===2){modal='';renderModal();return}
 if(modal==='rewards'&&i!==2){modal='';renderModal()}
 if(chat&&i!==3){chat=false;syncChatPanel();}
 handle(action);
 syncMobileNav();
 mobileNavIntentTimer=setTimeout(()=>{mobileNavIntent=null;syncMobileNav()},400);
}
let lastAnimatedRoute=null;
function animateMobileRoute(body,p){const previous=lastAnimatedRoute;lastAnimatedRoute=p;if(!previous||previous===p||!mobileLayout()||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const target=body.firstElementChild;if(!target)return;const tab=mobileTabIndex(p),origin=(tab*25+12.5)+'% 100%';body.style.setProperty('--route-origin',origin);body.getAnimations?.().filter(x=>x.id==='dg-mobile-route').forEach(x=>x.cancel());if(typeof body.animate==='function'){const popPage=p==='/menu'||p==='/chat'||p==='/account';const animation=body.animate([{opacity:0,transform:popPage?'translateY(22px) scale(.985)':'translateY(12px)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:popPage?265:220,easing:'cubic-bezier(.2,.75,.24,1)',fill:'none'});animation.id='dg-mobile-route'}}
let lastMobileModal='';
function animateMobileModal(){const prev=lastMobileModal;lastMobileModal=modal;if(!modal||modal===prev||!mobileLayout()||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const overlay=layer.querySelector('.overlay'),dialog=layer.querySelector('.dialog');if(!overlay||!dialog)return;overlay.animate?.([{opacity:0},{opacity:1}],{duration:180,easing:'ease-out'});dialog.animate?.([{opacity:0,transform:'translateY(32px) scale(.96)'},{opacity:1,transform:'translateY(0) scale(1)'}],{duration:260,easing:'cubic-bezier(.2,.75,.24,1)'})}
function menuRow(label,icon,action,extra=''){return btn('<span>'+esc(label)+'</span><span class="row-arrow">'+I('arrow')+'</span>',action,'menu-row '+extra,icon)}
function fullMenu(){return '<section class="mobile-menu-page"><div class="menu-section-label">Games</div>'+[['Originals','dice','cat:arcade'],['Table games','cards','cat:tables'],['Packs','box','cat:packs'],['Recents','history','cat:recent'],['Favourites','heart','cat:favourites'],['My bets','receipt','mybets']].map(x=>menuRow(...x)).join('')+'<div class="menu-section-label">Others</div>'+[['Rewards','gift','rewards'],['Affiliate','users','affiliate'],['Redeem code','ticket','promo'],['Account','person','mobile-account'],['Help center','info','help']].map(x=>menuRow(...x)).join('')+'<div class="menu-search">'+btn('','focus-search','round','search')+'</div></section>'}

function openMobileMenu(){
 if(mobileMenuOpen){closeMobileMenu();return}
 closeDropdown();if(pop||modal){pop='';sub='';modal='';render()}
 mobileMenuOpen=true;clearTimeout(mobileMenuTimer);
 let root=document.getElementById('mobile-menu-layer');if(!root){root=document.createElement('div');root.id='mobile-menu-layer';document.body.append(root)}
 root.className='menu-overlay';root.removeAttribute('inert');root.innerHTML='<div class="menu-backdrop" data-act="mobile-menu-close" aria-hidden="true"></div><section class="menu-float" role="dialog" aria-modal="true" aria-label="Menu" tabindex="-1"><header class="menu-float-head"><strong>Menu</strong><button type="button" class="round" data-act="mobile-menu-close" aria-label="Close menu">'+I('close')+'</button></header>'+fullMenu()+'</section>';
 document.documentElement.classList.add('mobile-menu-open');document.querySelector('.container')?.setAttribute('inert','');syncMobileNav();
 root.querySelector('.menu-float').focus({preventScroll:true})
}
function closeMobileMenu(restore=true,immediate=false){
 if(!mobileMenuOpen)return;mobileMenuOpen=false;const root=document.getElementById('mobile-menu-layer');
 document.documentElement.classList.remove('mobile-menu-open');document.querySelector('.container')?.removeAttribute('inert');syncMobileNav();
 if(restore)document.querySelector('.mobile-nav [data-act="mobile-menu"]')?.focus({preventScroll:true});
 if(root){clearTimeout(mobileMenuTimer);if(immediate||matchMedia('(prefers-reduced-motion: reduce)').matches)root.remove();else{root.classList.add('closing');root.setAttribute('inert','');mobileMenuTimer=setTimeout(()=>{if(!mobileMenuOpen)root.remove()},210)}}
}
listen(document,'keydown',e=>{if(!mobileMenuOpen)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeMobileMenu();return}if(e.key==='Tab'){const panel=document.querySelector('.menu-float'),items=[...panel.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled)')],i=items.indexOf(document.activeElement);if(i<0||(!e.shiftKey&&i===items.length-1)||(e.shiftKey&&i===0)){e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus()}}},true);
listen(window,'resize',()=>{if(mobileMenuOpen&&!mobileLayout())closeMobileMenu(false,true)},{passive:true});

function fullAccount(){const state=getState();return '<section class="full-account"><div class="account-group">'+(state.isGuest?menuRow('Log in','person','sign-in')+menuRow('Register','person','sign-up'):menuRow('Account details','person','account-details')+menuRow('Transactions','receipt','transactions')+menuRow('Sign out','logout','sign-out','logout-row'))+'</div><div class="account-group">'+menuRow('Play control','shield','responsible')+menuRow('Help center','info','help')+'</div></section>'}
function chatContents(closeAction){return '<header class="chat-top">'+btn('General','chat-rules','pill','navchat')+btn('',closeAction,'round','close')+'</header><div class="chat-messages" data-blockbet-chat></div>'}
function fullChat(){return lobby()}
let chatReturnFocus=null;
function syncChatPanel(){
 const slot=document.getElementById('chat-slot'),shell=app.querySelector('.shell');if(!slot||!shell)return;
 if(!slot.firstElementChild){slot.innerHTML='<div class="chat-scrim" data-act="chat-close" aria-hidden="true"></div><aside id="dg-chat-panel" class="chat blockbet-chat-panel" aria-label="General chat" tabindex="-1">'+chatContents('chat-close')+'</aside>';slot.setAttribute('inert','');slot.setAttribute('aria-hidden','true');}
 const panel=slot.querySelector('.chat'),mobile=mobileLayout(),was=slot.classList.contains('chat-open');
 panel.setAttribute('role',mobile?'dialog':'complementary');if(mobile)panel.setAttribute('aria-modal','true');else panel.removeAttribute('aria-modal');
 slot.classList.toggle('chat-open',chat);shell.classList.toggle('chat-docked',chat&&!mobile);
 if(chat){slot.removeAttribute('inert');slot.removeAttribute('aria-hidden');}else{slot.setAttribute('inert','');slot.setAttribute('aria-hidden','true');}
 const container=shell.querySelector('.container');if(mobile&&chat)container.setAttribute('inert','');else if(!mobileMenuOpen)container.removeAttribute('inert');
 if(chat&&!was){chatReturnFocus=document.activeElement;requestAnimationFrame(()=>{if(chat){panel.focus({preventScroll:true});const list=panel.querySelector('.chat-messages');list.scrollTop=list.scrollHeight;}})}
 if(!chat&&was){if(slot.contains(document.activeElement)){const target=mobile?document.querySelector('.mobile-tab[data-act="mobile-chat"]'):chatReturnFocus;if(target?.isConnected)target.focus({preventScroll:true});else document.querySelector('.top [data-act="chat"]')?.focus({preventScroll:true})}}
}
function toggleChat(force){const next=typeof force==='boolean'?force:!chat;if(next&&mobileMenuOpen)closeMobileMenu(false,true);if(next){pop='';sub='';modal='';}chat=next;render();}
listen(window.matchMedia('(max-width:680px)'),'change',()=>{syncChatPanel();syncMobileNav()});
listen(document,'keydown',e=>{if(!chat||modal||!mobileLayout())return;if(e.key==='Tab'){const panel=document.getElementById('dg-chat-panel'),items=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]')].filter(x=>x.getClientRects().length),i=items.indexOf(document.activeElement);if(i<0||(e.shiftKey&&i===0)||(!e.shiftKey&&i===items.length-1)){e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus()}}},true);

let renderKeys={rail:'',header:'',page:'',history:'',chat:null};
function pageKey(){const p=path();return (p==='/'||p.startsWith('/category/'))?JSON.stringify([p,category,query,sort,[...favs],recent]):p}
let accountAnchorFrame=0,accountAnchorObserver=null,observedAccountHeader=null;
function positionAccountMenu(){
 const top=document.querySelector('.top'),trigger=top?.querySelector('.profile-button'),menu=top?.querySelector('.pop.menu');
 if(!trigger||!menu)return;
 const t=top.getBoundingClientRect(),r=trigger.getBoundingClientRect(),v=window.visualViewport,vx=v?.offsetLeft||0,vy=v?.offsetTop||0,vw=v?.width||innerWidth,vh=v?.height||innerHeight,pad=10,gap=8;
 const w=menu.offsetWidth,left=Math.max(vx+pad,Math.min(r.right-w,vx+vw-pad-w)),y=r.bottom+gap;
 menu.style.setProperty('--account-x',Math.round((left-t.left)*100)/100+'px');
 menu.style.setProperty('--account-y',Math.round((y-t.top)*100)/100+'px');
 menu.style.setProperty('--account-max-height',Math.max(60,vy+vh-y-pad)+'px');
 menu.dataset.anchored='true';
}
function scheduleAccountMenu(){if(pop!=='account'||accountAnchorFrame)return;accountAnchorFrame=requestAnimationFrame(()=>{accountAnchorFrame=0;positionAccountMenu()})}
function syncAccountAnchor(){
 const top=document.querySelector('.top'),trigger=top?.querySelector('.profile-button');
 if(trigger){trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded',String(pop==='account'))}
 if(pop!=='account'){accountAnchorObserver?.disconnect();observedAccountHeader=null;return}
 positionAccountMenu();
 if(top!==observedAccountHeader&&'ResizeObserver'in window){accountAnchorObserver?.disconnect();accountAnchorObserver=new ResizeObserver(scheduleAccountMenu);accountAnchorObserver.observe(top);observedAccountHeader=top;}
}
listen(window,'resize',scheduleAccountMenu,{passive:true});listen(window,'scroll',scheduleAccountMenu,{passive:true});listen(window.visualViewport,'resize',scheduleAccountMenu);listen(window.visualViewport,'scroll',scheduleAccountMenu);
function render(){
closeDropdown();if(path()==='/chat'){chat=true;}const p=path();
if(!app.querySelector('.shell')){app.innerHTML='<div class="shell"><aside class="rail" aria-label="Main navigation"></aside><div class="container"><header class="top"></header><main></main><footer class="footer"><span>BlockBet</span><span>Play money · No cash value</span></footer></div><div id="chat-slot"></div><div id="mobile-nav-slot"></div></div>';renderKeys={rail:'',header:'',page:'',history:'',chat:null}}
const shell=app.firstElementChild;shell.classList.toggle('small',compact);
const rk=JSON.stringify([p,category,chat]);if(renderKeys.rail!==rk){shell.querySelector('.rail').innerHTML='<div class="rail-toggle">'+btn('','rail','round','menu')+'</div>'+nav('Lobby','home','home',p==='/'&&category==='all')+nav('Recents','history','cat:recent',category==='recent'&&(p==='/'||p.startsWith('/category/')))+nav('Favourites','heart','cat:favourites',category==='favourites'&&(p==='/'||p.startsWith('/category/')))+nav('My bets','receipt','mybets',p==='/history')+nav('Originals','dice','cat:arcade',category==='arcade'&&(p==='/'||p.startsWith('/category/')))+'<span class="nav-label">Games</span>'+nav('Table games','cards','cat:tables',category==='tables'&&(p==='/'||p.startsWith('/category/')))+nav('Packs','box','cat:packs',category==='packs'&&(p==='/'||p.startsWith('/category/')))+'<hr><span class="nav-label">Other</span>'+nav('Rewards','gift','rewards',false)+nav('Affiliate','users','affiliate',p==='/affiliate')+nav('Redeem code','ticket','promo',p==='/promo/redeem')+nav('Chat','chat','chat',chat)+nav('Leaderboard','history','race',p==='/race')+nav('Stats','history','stats',p==='/stats')+'';renderKeys.rail=rk}
const state=getState();const hk=JSON.stringify([pop,sub,state.balance,state.isGuest,state.displayName,state.canSignIn,state.resetting,state.walletNotice]);if(renderKeys.header!==hk){shell.querySelector('.top').innerHTML='<a href="#/" class="brand" aria-label="BlockBet home"><span class="mobile-brand">BB</span><span class="desktop-brand">BLOCK<em>BET</em></span></a><div class="center">'+btn('','rewards','round','gift')+'<div class="cluster">'+btn(usd(state.balance)+' '+I('caret'),'wallet','pill balance-button','coin')+btn('WALLET','wallet','pill primary','walletfilled')+(state.isGuest&&state.canSignIn?btn('Log in','sign-in','pill')+btn('Register','sign-up','pill primary'):btn(esc(state.displayName||'Account')+' ▾','account','profile-button'))+'</div>'+btn('','notifications','round','bell')+'</div><div class="right">'+btn('','focus-search','round','search')+btn('','chat','round','chat')+'</div>'+(pop==='wallet'?wallet():pop==='account'?account():'')+'';renderKeys.header=hk}
const pk=pageKey(),historyKey=JSON.stringify([tab,limit,state.history,state.liveBets,state.feedError]);const body=shell.querySelector('main');
if(renderKeys.page!==pk){body.innerHTML=''+(p==='/game/flip'?gameRoom('coinflip'):p.startsWith('/game/')?gameRoom(p.slice(6)):p==='/menu'?fullMenu():p==='/account'?fullAccount():p==='/chat'?fullChat():p==='/affiliate'?affiliate():p==='/promo/redeem'?redeem():['/race','/stats','/highlight'].includes(p)?'<div data-blockbet-page></div>':p==='/history'?'<h1 class="page-title">My bets</h1>'+history():lobby())+'';renderKeys.page=pk;renderKeys.history=historyKey;setupBanners();animateMobileRoute(body,p)}
else if(renderKeys.history!==historyKey){const historyNode=body.querySelector('#history');if(historyNode)historyNode.outerHTML=history();renderKeys.history=historyKey}
syncChatPanel();renderKeys.chat=chat;syncAccountAnchor();
shell.classList.toggle('affiliate-route',p==='/affiliate');shell.classList.toggle('full-chat-route',p==='/chat');shell.classList.toggle('full-menu-route',p==='/menu');syncMobileNav(p);renderModal();onSlots(shell.querySelector('[data-blockbet-page]'),chat?shell.querySelector('[data-blockbet-chat]'):null)}

function dialog(title,body,cl=''){return '<div class="overlay" data-act="close-modal"><section class="dialog '+cl+'" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="dialog-head">'+btn('','close-modal','round','back')+'<h2>'+esc(title)+'</h2>'+btn('','close-modal','round','close')+'</div>'+body+'</section></div>'}
let viewportFrame=0,lastViewport='';function viewportSync(){if(viewportFrame)return;viewportFrame=requestAnimationFrame(()=>{viewportFrame=0;const v=window.visualViewport,h=v?v.height:window.innerHeight,t=v?v.offsetTop:0,key=h+'|'+t;if(key===lastViewport)return;lastViewport=key;document.documentElement.style.setProperty('--vvh',h+'px');document.documentElement.style.setProperty('--vvt',t+'px')})}
listen(window.visualViewport,'resize',viewportSync);listen(window.visualViewport,'scroll',viewportSync);listen(window,'resize',viewportSync);viewportSync();

function renderModal(){
 syncMobileNav();
 if(!modal){stopRankModel();rankKey='';layer.innerHTML='';return}
 const state=getState();
 if(modal==='rewards'){
   const key=tierIndex+':'+state.xp;
   if(key===rankKey)return;
   rankKey=key;
   stopRankModel();
   const tier=tiers[tierIndex], current=currentTier(state.xp), platinum=tier.kind==='platinum';
   const body='<div class="rank-model" role="img" aria-label="'+tier.title+' 3D emblem">'+
     (tier.kind==='silver'||platinum?rankFallback(platinum):'<span class="rank-unavailable">3D model requires WebGL</span>')+
     '<canvas aria-hidden="true"></canvas></div>'+
     '<h2 class="tier-name">'+tier.title+'</h2><span class="tier-label">'+(tierIndex===current?'Your rank':tierIndex>current?'Locked':'Unlocked')+'</span>'+
     '<div class="tier-navigation">'+btn('','tier-prev','round','prevfilled')+
     '<div class="tier-dots">'+tiers.map((item,i)=>'<button type="button" data-act="tier-select:'+i+'" aria-label="'+item.title+'" aria-current="'+(i===tierIndex)+'"></button>').join('')+'</div>'+
     btn('','tier-next','round','nextfilled')+'</div><p>'+tier.xp.toLocaleString()+' XP · '+tier.perk+'</p><p>Your XP: '+state.xp.toLocaleString()+
     ' · Earn 1 XP per $1 wagered in settled Play USD games.</p>';
   layer.innerHTML=dialog('Ranks',body,'tier-dialog');
   mountRankModel(layer.querySelector('.rank-model'),platinum,tier.kind);
   return;
 }
 if(rankKey){rankKey='';stopRankModel()}

 const panels={
  'account-details':['Account details',state.isGuest?'Sign in to view your account.':state.displayName||'Verified BlockBet account'],
  notifications:['Notifications','View account activity and wallet notices from your wallet.'],
  preferences:['Preferences','Change game card size or collapse the navigation from the lobby.'],
  privacy:['Privacy','Your email is visible only to you.'],
  responsible:['Play control','BlockBet uses virtual credits. Play USD has no cash value.'],
  help:['Help center','Visit the community for help with your account or games.'],
  'chat-rules':['Chat rules','Keep chat respectful. Do not share private information.'],
 };
 const panel=panels[modal];
 layer.innerHTML=panel?dialog(panel[0],'<p>'+esc(panel[1])+'</p>'):'';
}
function toast(text,title='BlockBet'){const e=toastNode;e.innerHTML='<div class="toast" role="status"><strong>'+esc(title)+'</strong>'+esc(text)+'</div>';clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.innerHTML='',4000)}
function handle(a){
 if(a==='reset-wallet'){onAction(a);return}
 if(a==='rewards'){pop='';modal='rewards';tierIndex=currentTier(getState().xp);render();return}
 if(a==='tier-prev'||a==='tier-next'||a.startsWith('tier-select:')){
  tierIndex=Math.max(0,Math.min(tiers.length-1,a==='tier-prev'?tierIndex-1:a==='tier-next'?tierIndex+1:Number(a.slice(12))));
  renderModal();return
 }
 if(a==='sign-in'||a==='sign-up'||a==='sign-out'){
   pop='';sub='';modal='';render();onAction(a);return;
 }
 if(a==='mobile-menu'){if(chat){chat=false;syncChatPanel()}openMobileMenu();return}
 if(a==='mobile-menu-close'){closeMobileMenu();return}
 if(mobileMenuOpen)closeMobileMenu(false,true);
 if(a==='card-density'){const n=stored('blockbet-density',3)===3?4:3;store('blockbet-density',n);document.documentElement.dataset.cardDensity=String(n);document.querySelector('[data-act="card-density"]')?.setAttribute('aria-pressed',String(n===4));return}
 if(a.startsWith('banner:')){updateBanner(Number(a.slice(7)));return}
 if(a==='mobile-account'){go('/account');return}
 if(a==='mobile-chat'||a==='chat'){if(chat&&path()==='/chat')go('/');toggleChat();return}
 if(a==='chat-close'){if(path()==='/chat')go('/');toggleChat(false);return}
 if(a==='mobile-search'){const t=document.querySelector('.toolbar');t?.classList.toggle('search-open');t?.querySelector('input')?.focus();return}
 if(a.startsWith('dropdown:')){openDropdown(a.slice(9));return}
 if(a.startsWith('choose:')){const [,kind,value]=a.split(':');chooseDropdown(kind,value);return}
 if(a==='random'){const list=games.filter(g=>(category==='all'||category===g[2]||category==='recent'&&recent.includes(g[0])||category==='favourites'&&favs.has(g[0]))&&g[1].toLowerCase().includes(query.toLowerCase()));if(!list.length){toast('No matching games.');return}const g=list[Math.floor(Math.random()*list.length)];rememberGame(g[0]);go('/game/'+g[0]);return}
 if(a==='rail'){compact=!compact;store('blockbet-rail',compact);render();return}
 if(a==='home'){category='all';query='';go('/');return}
 if(a.startsWith('cat:')){openCategory(a.slice(4));return}
 if(a.startsWith('fav:')){const id=a.slice(4);favs.has(id)?favs.delete(id):favs.add(id);store('blockbet-favs',[...favs]);render();return}
 if(a.startsWith('scroll:')){const [,id,dir]=a.split(':');const el=document.getElementById(id);el?.scrollBy({left:Number(dir)*el.clientWidth*.8,behavior:'smooth'});return}
 if(a.startsWith('tab:')){tab=a.slice(4);render();return}
 if(a==='mybets'||a==='transactions'){pop='';tab='mine';go('/history');return}
 if(a==='close-wallet'){pop='';render();return}
 if(a==='wallet'||a==='account'){pop=pop===a?'':a;sub='';render();return}
 if(a==='affiliate'){affiliateBack=path();go('/affiliate');return}
 if(a==='aff-back'){go(affiliateBack);return}
 if(a==='promo'){go('/promo/redeem');return}
 if(a==='race'||a==='stats'){go('/'+a);return}
 if(a==='focus-search'){category='all';go('/');requestAnimationFrame(()=>{document.querySelector('.toolbar')?.classList.add('search-open');document.getElementById('search')?.focus()});return}
 if(a==='close-modal'){modal='';renderModal();return}
 pop='';sub='';modal=a;render();
}
function rememberGame(id){recent=[id,...recent.filter(x=>x!==id)].slice(0,8);store('blockbet-recent',recent)}
listen(document,'click',e=>{const target=e.target instanceof Element?e.target:null;if(!target||(!app.contains(target)&&!layer.contains(target)&&!target.closest('#site-dropdown')&&!target.closest('#mobile-menu-layer')))return;if(activeDropdown&&!target.closest('#site-dropdown')&&!target.closest('.site-select'))closeDropdown();const g=target.closest('[data-game]');if(g){const id=g.dataset.game;rememberGame(id);return}const b=target.closest('[data-act]');if(b){if(b.classList.contains('overlay')&&target!==b)return;e.preventDefault();if(b.classList.contains('mobile-tab'))selectMobileNav(b);else handle(b.dataset.act);return}if(pop&&!target.closest('.pop')&&!target.closest('.top')){pop='';sub='';render()}});
listen(document,'input',e=>{
 const t=e.target;
 if(t.id!=='search'||!app.contains(t))return;
 query=t.value;
 const list=games.filter(g=>(category==='all'||category===g[2]||category==='recent'&&recent.includes(g[0])||category==='favourites'&&favs.has(g[0]))&&g[1].toLowerCase().includes(query.toLowerCase()));
 if(sort==='az')list.sort((a,b)=>a[1].localeCompare(b[1]));
 if(sort==='za')list.sort((a,b)=>b[1].localeCompare(a[1]));
 const box=document.getElementById('shelves');
 if(box){box.innerHTML=shelves(list,category==='all'&&!query);renderKeys.page=pageKey()}
});
listen(document,'keydown',e=>{if(e.key==='Escape'){if(modal){modal='';renderModal()}else if(pop){pop='';sub='';render()}else if(chat){toggleChat(false)}}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();handle('focus-search')}});
listen(window,'hashchange',()=>{mobileNavIntent=null;clearTimeout(mobileNavIntentTimer);if(mobileLayout()&&path()!=='/chat')chat=false;closeMobileMenu(false,true);syncCategory();pop='';sub='';modal='';window.scrollTo(0,0);render()});document.documentElement.dataset.cardDensity=String(stored('blockbet-density',3));syncCategory();render();

return { render, openWallet(){pop='wallet';sub='';modal='';render()}, dispose(){controller.abort();stopRankModel();closeMobileMenu(false,true);clearInterval(bannerTimer);clearTimeout(toast.timer);clearTimeout(mobileMenuTimer);clearTimeout(mobileNavIntentTimer);cancelAnimationFrame(viewportFrame);cancelAnimationFrame(accountAnchorFrame);accountAnchorObserver?.disconnect();closeDropdown();app.replaceChildren();layer.replaceChildren();toastNode.replaceChildren()} };
}
