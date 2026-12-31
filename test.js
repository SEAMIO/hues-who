const fs=require('fs'),a=require('assert');const code=['core.js','combinations.js','prints.js'].map(name=>fs.readFileSync(__dirname+'/'+name,'utf8')).join('\n');
new Function('a',code+`
function checkCombination(item){
  const {colours,name}=item;
  a.equal(new Set(colours).size,4,name);
  a(colours.every(h=>HEX.test(h)));
  const {paper,ink,contrast}=typePair(colours);
  a(colours.includes(paper)&&colours.includes(ink));
  a.equal(contrast,ratio(paper,ink));
  a(contrast>=4.5,name+' text contrast');
  const state=load(save(fromCombination(item)));
  const day=theme(state,'light');
  a.deepEqual(COLOURS.map(r=>day[r]),colours);
  a.equal(originalCombination(state).name,name);
  for(const p of [day,theme(state,'dark')]){
    for(const r of COLOURS)a(ratio(p[r],p['on-'+r])>=4.5);
    for(const r in RULES)a(passes(p,r));
  }
}
COLLECTION.forEach((item,i)=>{
  checkCombination(item);
  const svg=printArt(i);
  for(const key of 'bcd')a(svg.includes('var(--'+key+')'),item.name+' missing '+key);
  a(!/NaN|undefined/.test(svg));
});
for(const seed of ['#000000','#FFFFFF','#808080','#FF0099','#FBFDFA','#2462EF']){
  suggestions(seed).forEach(checkCombination);
}
a.equal(originalCombination(fresh('#2456D7')),null);

// A new main color replaces every partner, including manual dark variants.
// Unrelated edits stay with the page. No catalog lookup is needed on reload.
const active = fromCombination(COLLECTION[1]);
active.edits.light.ink='#123456';
active.edits.dark.surface='#212121';
for(const seed of ['#2456D7','#FFFFFF','#000000','#808080']){
  for(const item of suggestions(seed)){
    for(const role of COLOURS) active.edits.dark[role]='#223344';
    active.edits.all.accent='#778899';
    applyCombination(active,item);
    a.equal(active.seed,seed);
    a.equal(active.harm,item.harm);
    a(isCurrent(item,source(active)));
    a(isCurrent(item,theme(load(save(active)),'light')));
    a.deepEqual(active.edits.dark,{surface:'#212121'});
    a.deepEqual(active.edits.light,{ink:'#123456'});
    a.equal(originalCombination(active).name,item.name);
  }
}

let n=0;const near=(x,y,d)=>a(Math.abs(((x-y)%360+540)%360-180)<d,x+' vs '+y),deg=h=>angOf(lch(h).H)/TAU*360;
for(let r=0;r<256;r+=51)for(let g=0;g<256;g+=51)for(let b=0;b<256;b+=51){const seed='#'+[r,g,b].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
const matches=matchesFor(seed);
a.deepEqual(matches.map(x=>x.harm),['monochromatic','analogous','complementary','split','triadic','tetradic']);
a.equal(new Set(matches.map(x=>x.colours.join())).size,6);
for(const {harm,colours} of matches){
  a.equal(colours.length,4);
  a.equal(colours[0],seed);
  let contrast=0;
  for(const [i,h] of colours.entries()){
    a(HEX.test(h));
    for(const other of colours.slice(i+1)){
      a(apart(h,other)>.08,harm+' '+seed+' '+h+' too close to '+other);
      contrast=Math.max(contrast,ratio(h,other));
    }
  }
  a(contrast>=4.5,harm+' '+seed+' has no readable pair');
}
for(const harm in HARMONIES)for(const m of['light','dark']){const p=theme(fresh(seed,harm),m);if(m==='light')a.equal(p.main,seed);else{const q=source(fresh(seed,harm));for(const k of COLOURS){const x=lch(p[k]),y=lch(q[k]);a(k==='accent'?x.L>.79&&x.L<.89:x.L>.27&&x.L<.63,seed+k+x.L);a(x.C<=y.C+.005);n++}}for(const k in p)a(HEX.test(p[k]),seed+k+p[k]);for(const k in RULES){a(passes(p,k),seed+m+k);n++}for(const k of COLOURS){a(ratio(p[k],p['on-'+k])>=4.5);n++}}}
for(let d=0;d<360;d++)near(angOf(hueAt(d/360*TAU))/TAU*360,d,.01);
for(const seed of['#2563EB','#E5322D','#F2C400','#2E9E4F','#8A3FD1'])for(const[harm,h]of Object.entries(HARMONIES)){const p=theme(fresh(seed,harm),'light');for(const r in h.at)near(deg(p[r]),deg(seed)+h.at[r][0],4)}
const hue=h=>lch(h).H/TAU*360;const op=c=>hue(theme(fresh(c,'complementary'),'light').accent);near(op('#2563EB'),62,8);near(op('#FF0000'),142,8);near(op('#FFE500'),303,8);
const st=fresh('#0A6B4F','split');st.edits.all.accent='#112233';st.edits.dark.ink='#EEEEEE';st.edits.dark.main='#F2C400';a.equal(theme(st,'dark').main,'#F2C400');a.equal(theme(st,'light').main,'#0A6B4F');a(ratio(theme(st,'dark')['on-main'],'#F2C400')>=4.5);a.deepEqual(load('#'+save(st)),st);a.equal(load('zz'),null);a.deepEqual(load('0A6B4F,constructor,all.main.111111,light.accent.111111,x'),fresh('#0A6B4F'));
JSON.parse(EXPORTS.json(theme(st,'light'),theme(st,'dark')));
console.log(n+' readability checks, 216 matching inputs and '+COLLECTION.length+' illustrated palettes passed')`)(a);
