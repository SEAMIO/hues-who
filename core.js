const HEX=/^#[0-9A-F]{6}$/;
const norm=v=>{v=String(v).trim().replace(/^#?/,'#').toUpperCase();if(/^#[0-9A-F]{3}$/.test(v))v='#'+[...v.slice(1)].map(c=>c+c).join('');return HEX.test(v)?v:null};
const lin=c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4,gam=c=>c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055;
const rgb=h=>[1,3,5].map(i=>lin(parseInt(h.slice(i,i+2),16)/255));
const lum=h=>{const[r,g,b]=rgb(h);return .2126*r+.7152*g+.0722*b};
const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
function lch(h){const[r,g,b]=rgb(h),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
const A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return{L:.2104542553*l+.793617785*m-.0040720468*s,C:Math.hypot(A,B),H:Math.atan2(B,A)}}
function raw(L,C,H){const a=C*Math.cos(H),b=C*Math.sin(H),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s]}
// A colour the screen cannot show loses strength, never its hue.
function hex(L,C,H){const ok=c=>raw(L,c,H).every(v=>v>-1e-4&&v<1.0001);if(!ok(C)){let lo=0,hi=C;for(let i=0;i<18;i++){const m=(lo+hi)/2;ok(m)?lo=m:hi=m}C=lo}
return'#'+raw(L,C,H).map(v=>Math.round(255*gam(Math.min(1,Math.max(0,v)))).toString(16).padStart(2,'0')).join('').toUpperCase()}
const TAU=Math.PI*2;
/* The wheel is the painter's one: red faces green, blue faces orange, yellow faces violet.
   Knots pair a wheel angle, every 60 degrees, with the screen hue that sits there. Every hue's most vivid shade sits on one ring:
   paler toward the middle, deeper toward the rim. Strength is the slider. */
const KNOT=[29.2,62,108,142,262,303,389.2];
const hueAt=A=>{const a=((A/TAU*6)%6+6)%6,i=Math.floor(a);return(KNOT[i]+(KNOT[i+1]-KNOT[i])*(a-i))/360*TAU};
const angOf=H=>{let h=((H/TAU*360)%360+360)%360;if(h<KNOT[0])h+=360;const i=Math.min(5,Math.max(0,KNOT.findLastIndex(k=>k<=h)));return(i+(h-KNOT[i])/(KNOT[i+1]-KNOT[i]))/6*TAU};
const RING=.62,TOP=.985,LOW=.17;
const maxC=(L,H)=>{let a=0,b=.34;for(let i=0;i<14;i++){const m=(a+b)/2;raw(L,m,H).every(v=>v>-1e-4&&v<1.0001)?a=m:b=m}return a};
const PEAK=Array.from({length:360},(_,d)=>{let best=0,at=.7;for(let L=.4;L<.98;L+=.01){const c=maxC(L,d/360*TAU);if(c>best){best=c;at=L}}return at});
const peak=H=>PEAK[Math.floor(((H/TAU*360)%360+360)%360)];
const LofT=(t,H)=>{const k=peak(H);return t<RING?TOP+(k-TOP)*t/RING:k+(LOW-k)*(t-RING)/(1-RING)};
const TofL=(L,H)=>{const k=peak(H);return Math.min(1,Math.max(0,L>k?RING*(TOP-L)/(TOP-k):RING+(1-RING)*(k-L)/(k-LOW)))};
const locate=(h,last)=>{const c=lch(h),H=c.C<.004&&last?last.H:c.H,m=maxC(c.L,H);return{H,t:TofL(c.L,H),f:m>.002?Math.min(1,c.C/m):last?last.f:0}};
const colourAt=p=>{const L=LofT(p.t,p.H);return hex(L,p.f*maxC(L,p.H),p.H)};

const COLOURS=['main','support','accent','extra'],NEUTRALS=['page','surface','ink','muted','line'],ROLES=[...COLOURS,...NEUTRALS];
/* A harmony says where the other three sit: how far round the wheel from the main colour, and how deep. */
const pale=t=>t<.35?.55:.22,deep=t=>t>.72?.45:.86,same=t=>t,mid=t=>t<.35?.7:t>.72?.62:t>.54?.42:.7;
const HARMONIES={
complementary:{say:'Two opposites, light and dark. The most contrast.',at:{support:[0,deep],accent:[180,same],extra:[0,pale]},line:['support','accent']},
monochromatic:{say:'One color at four depths. The calmest.',at:{support:[0,deep],accent:[0,mid],extra:[0,pale]},line:['support','extra']},
analogous:{say:'Neighbors on the wheel. Easy on the eye.',at:{support:[-32,same],accent:[32,same],extra:[0,pale]},line:['support','main','accent']},
split:{say:'The two either side of the opposite. Lively, not harsh.',at:{support:[150,same],accent:[210,same],extra:[0,pale]},line:['main','support','accent','main']},
triadic:{say:'Three, evenly spaced. Playful and balanced.',at:{support:[240,same],accent:[120,same],extra:[0,pale]},line:['main','support','accent','main']},
tetradic:{say:'Two pairs of opposites. The most colorful.',at:{support:[60,same],accent:[180,same],extra:[240,same]},line:['main','support','accent','extra','main']}};
const partner=(b,harm,r)=>{const[d,f]=HARMONIES[harm].at[r];return{H:hueAt(angOf(b.H)+d/360*TAU),t:f(b.t),f:b.f}};
const RULES={ink:[7,['page','surface']],muted:[4.5,['page','surface']],line:[3,['page','surface']]};
const worst=(p,r,h=p[r])=>Math.min(...RULES[r][1].map(b=>ratio(h,p[b])));
const passes=(p,r,h)=>!RULES[r]||worst(p,r,h)>=RULES[r][0];
const apart=(a,b)=>{const x=lch(a),y=lch(b);return Math.hypot(x.L-y.L,x.C*Math.cos(x.H)-y.C*Math.cos(y.H),x.C*Math.sin(x.H)-y.C*Math.sin(y.H))};
// Nearest lightness that passes, same hue. null when no lightness can.
function fix(p,r){if(passes(p,r))return p[r];const{L,C,H}=lch(p[r]);for(let d=.004;d<=1;d+=.004)for(const l of[L-d,L+d])if(l>=0&&l<=1){const h=hex(l,C,H);if(passes(p,r,h))return h}
return['#000000','#FFFFFF'].find(h=>passes(p,r,h))||null}
const BASE={light:{page:.972,surface:.997,ink:.23,muted:.46,line:.6},dark:{page:.18,surface:.23,ink:.95,muted:.76,line:.56}};
const wordsOn=h=>{const{C,H}=lch(h);return[hex(.985,Math.min(C,.014),H),hex(.18,Math.min(C,.03),H),'#FFFFFF','#000000'].find(x=>ratio(x,h)>=4.5)};
/* The harmony itself, as picked on the wheel. Light uses it untouched. */
function source(s){const b=locate(s.seed),p={main:s.seed};for(const r of COLOURS.slice(1))p[r]=s.edits.all[r]||colourAt(partner(b,s.harm,r));return p}
/* Dark is not the same paint on a black wall. Big areas sink, so they do not glare, and swap order:
   what was palest is now deepest. The accent rises, so it still stands out. Both lose some strength,
   because colour looks stronger on dark. Levels follow Material 3 (areas tone 30, accents tone 80). */
const night=(h,r)=>{const{L,C,H}=lch(h);return r==='accent'?hex(Math.min(.88,Math.max(.8,L)),C*.75,H):hex(.62-.34*L,Math.min(C*.85,.8*maxC(.62-.34*L,H)),H)};
function theme(s,mode){const b=locate(s.seed),t=Math.min(lch(s.seed).C,.018),p=source(s);if(mode==='dark')for(const r of COLOURS)p[r]=night(p[r],r);
for(const r of NEUTRALS)p[r]=hex(BASE[mode][r],r==='surface'&&mode==='light'?t/4:t,b.H);for(const r in RULES)p[r]=fix(p,r);
Object.assign(p,s.edits[mode]);for(const r of COLOURS)p['on-'+r]=wordsOn(p[r]);return p}
const block=(sel,o)=>`${sel} {\n${Object.entries(o).map(([k,v])=>`  --${k}: ${v};`).join('\n')}\n}`;
const shad=p=>({background:p.page,foreground:p.ink,card:p.surface,'card-foreground':p.ink,popover:p.surface,'popover-foreground':p.ink,primary:p.main,'primary-foreground':p['on-main'],secondary:p.support,'secondary-foreground':p['on-support'],accent:p.accent,'accent-foreground':p['on-accent'],muted:p.page,'muted-foreground':p.muted,border:p.line,input:p.line,ring:p.line,'chart-1':p.main,'chart-2':p.support,'chart-3':p.accent,'chart-4':p.extra});
const EXPORTS={css:(l,d)=>block(':root',l)+'\n\n'+block('[data-theme="dark"]',d)+'\n',
tailwind:(l,d)=>'@import "tailwindcss";\n\n'+block(':root',l)+'\n\n'+block('[data-theme="dark"]',d)+`\n\n@theme inline {\n${Object.keys(l).map(r=>`  --color-${r}: var(--${r});`).join('\n')}\n}\n`,
shadcn:(l,d)=>block(':root',shad(l))+'\n\n'+block('.dark',shad(d))+'\n',
json:(l,d)=>JSON.stringify({light:l,dark:d},null,2)+'\n'};
const fresh=(seed,harm='triadic')=>({seed,harm,edits:{all:{},light:{},dark:{}}});
const save=s=>[s.seed.slice(1),s.harm,...Object.entries(s.edits).flatMap(([m,e])=>Object.entries(e).map(([r,h])=>`${m}.${r}.${h.slice(1)}`))].join();
function load(t){const[a,h,...e]=String(t).replace(/^#/,'').split(','),seed=norm(a);if(!seed)return null;const s=fresh(seed,Object.hasOwn(HARMONIES,h)?h:undefined);
for(const x of e){const[m,r,v]=x.split('.');if((m==='all'?COLOURS.slice(1):m==='light'?NEUTRALS:m==='dark'?ROLES:[]).includes(r)&&norm(v))s.edits[m][r]=norm(v)}return s}

/* Harmony, starting angle for greys, maximum chroma, and an OKLCH ramp.
   The seed takes the nearest slot so no companion disappears into it. */
const MATCHES=[
  ['monochromatic',  0,.14,[.27,.48,.72,.95]],
  ['analogous',    157,.11,[.29,.52,.71,.92]],
  ['complementary',240,.18,[.25,.51,.73,.94]],
  ['split',         44,.15,[.28,.47,.75,.95]],
  ['triadic',      347,.17,[.26,.50,.70,.93]],
  ['tetradic',     210,.19,[.24,.48,.69,.91]]
];
function matchesFor(seed){
  const {L,C,H}=lch(seed);
  return MATCHES.map(([harm,angle,limit,ramp])=>{
    const tonal=harm==='monochromatic';
    const start=!tonal&&C<.02?angle*TAU/360:angOf(H);
    const strength=Math.min(limit,tonal?C:.105+.45*C);
    const nearest=ramp.reduce((x,y)=>Math.abs(x-L)<Math.abs(y-L)?x:y);
    const tones=ramp.filter(t=>t!==nearest);
    const partners=COLOURS.slice(1).map((role,i)=>{
      const hue=hueAt(start+HARMONIES[harm].at[role][0]*TAU/360);
      const chroma=strength*[.63,1,.36][i];
      return hex(tones[i],Math.min(chroma,.87*maxC(tones[i],hue)),hue);
    });
    return {harm,colours:[seed,...partners]};
  });
}
