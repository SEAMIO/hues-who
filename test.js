const fs=require('fs'),a=require('assert');new Function('a',fs.readFileSync(__dirname+'/core.js','utf8')+`
let n=0;const near=(x,y,d)=>a(Math.abs(((x-y)%360+540)%360-180)<d,x+' vs '+y),deg=h=>angOf(lch(h).H)/TAU*360;
for(let r=0;r<256;r+=51)for(let g=0;g<256;g+=51)for(let b=0;b<256;b+=51){const seed='#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
for(const harm in HARMONIES)for(const m of['light','dark']){const p=theme(fresh(seed,harm),m);if(m==='light')a.equal(p.main,seed);else{const q=source(fresh(seed,harm));for(const k of COLOURS){const x=lch(p[k]),y=lch(q[k]);a(k==='accent'?x.L>.79&&x.L<.89:x.L>.27&&x.L<.63,seed+k+x.L);a(x.C<=y.C+.005);n++}}for(const k in p)a(HEX.test(p[k]),seed+k+p[k]);for(const k in RULES){a(passes(p,k),seed+m+k);n++}for(const k of COLOURS){a(ratio(p[k],p['on-'+k])>=4.5);n++}}}
for(let d=0;d<360;d++)near(angOf(hueAt(d/360*TAU))/TAU*360,d,.01);
for(const seed of['#2563EB','#E5322D','#F2C400','#2E9E4F','#8A3FD1'])for(const[harm,h]of Object.entries(HARMONIES)){const p=theme(fresh(seed,harm),'light');for(const r in h.at)near(deg(p[r]),deg(seed)+h.at[r][0],4)}
const hue=h=>lch(h).H/TAU*360;const op=c=>hue(theme(fresh(c,'complementary'),'light').accent);near(op('#2563EB'),62,8);near(op('#FF0000'),142,8);near(op('#FFE500'),303,8);
const st=fresh('#0A6B4F','split');st.edits.all.accent='#112233';st.edits.dark.ink='#EEEEEE';st.edits.dark.main='#F2C400';a.equal(theme(st,'dark').main,'#F2C400');a.equal(theme(st,'light').main,'#0A6B4F');a(ratio(theme(st,'dark')['on-main'],'#F2C400')>=4.5);a.deepEqual(load('#'+save(st)),st);a.equal(load('zz'),null);a.deepEqual(load('0A6B4F,constructor,all.main.111111,light.accent.111111,x'),fresh('#0A6B4F'));
JSON.parse(EXPORTS.json(theme(st,'light'),theme(st,'dark')));
console.log(n+' readability checks pass, harmonies land where they should')`)(a);
