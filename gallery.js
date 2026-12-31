let preview = 'artwork', filter = 'all', library = false;
let sets = suggestions(s.seed), displayed = [], toastTimer;
// Vary the amount of the main color in the six prints. Swatch order always
// follows Main, Support, Accent, Extra, including when the paper changes.
const inkOrder=['abcd','dbac','dbca','abcd','bdac','abcd'];
const copyIcon = $('copy-hex').innerHTML;
const arrow = '<svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>';
const check = '<svg viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>';

// Keep one set of suggestions for the current main color. The wheel uses the
// same values as the gallery, including when the intro is animating.
function matchMain(seed, harmony=s.harm) {
  if (sets[0].colours[0] !== seed) sets = suggestions(seed);
  original = sets.find(item=>item.harm===harmony);
  applyCombination(s,original);
  if (library) {
    library = false;
    buildCards();
  }
}

function buildCards() {
  const items = library ? COLLECTION : sets;
  $('headline').textContent = library ? 'Ready-made palettes' : 'Your combinations';
  $('library').textContent = library ? 'Back to your combinations' : 'Browse 12 ready-made palettes';
  $('filters').hidden = !library;
  for (const btn of $('filters').children) btn.setAttribute('aria-pressed',btn.dataset.tag===filter);
  for (const btn of $('views').children) btn.setAttribute('aria-pressed',btn.dataset.view===preview);
  $('collection').innerHTML = items.map((item,i) => {
    if (library && filter !== 'all' && !item.tags.includes(filter)) return '';
    let example = '';
    if (preview==='artwork') example = `<div class="print">${printArt(i)}</div>`;
    if (preview==='type') example = `<div class="print type">
      <strong>${item.name}</strong><span></span>
      <button data-action="pair" aria-label="Copy text and background colors for ${item.name}">Copy pair</button>
    </div>`;
    return `<article data-index="${i}" aria-labelledby="title-${i}">
      ${example}
      <div class="inks ${preview}">${'<button data-action="swatch"></button>'.repeat(4)}</div>
      <div class="caption"><h3 id="title-${i}">${item.name}</h3>
        <button data-action="copy" aria-label="Copy all four colors in ${item.name}" title="Copy all four hex codes">${copyIcon} Copy</button>
        <button data-action="use"></button>
      </div></article>`;
  }).join('');
  displayed = [...$('collection').children].map(el=>({
    index:Number(el.dataset.index), print:el.querySelector('.print'),
    swatches:[...el.querySelector('.inks').children], use:el.querySelector('[data-action="use"]')
  }));
}

// Update paint and codes in place. Replacing cards on each drag would lose focus.
function paintCards() {
  const items = library ? COLLECTION : sets;
  for (const card of displayed) {
    const item = items[card.index];
    if (card.item!==item) {
      card.item = item;
      if (preview==='type') {
        const {paper,ink,contrast} = typePair(item.colours);
        card.print.style.setProperty('--ground',paper);
        card.print.style.setProperty('--letters',ink);
        card.print.querySelector('span').textContent = `${ink} on ${paper} · ${(Math.floor(contrast*10)/10).toFixed(1)}:1`;
      }
      item.colours.forEach((hex,i)=>{
        const button=card.swatches[i];
        if (button.dataset.hex===hex) return;
        if (preview==='artwork') card.print.style.setProperty('--'+(library?'abcd':inkOrder[card.index])[i],hex);
        button.style.background=hex;
        button.style.color=wordsOn(hex);
        button.textContent=button.dataset.hex=hex;
        button.title='Copy '+hex;
        button.setAttribute('aria-label',button.title);
      });
    }
    const active=isCurrent(item,src);
    if (active===card.active) continue;
    card.active=active;
    card.use.innerHTML=active ? 'In use '+check : 'Use '+arrow;
    card.use.setAttribute('aria-pressed',active);
    card.use.setAttribute('aria-label',(active?'View ':'Use ')+item.name+' in the theme sample');
  }
}

async function copyColours(colours) {
  const text = colours.join(' '), notice = $('toast');
  clearTimeout(toastTimer);
  try {
    await navigator.clipboard.writeText(text);
    notice.textContent = colours.length===1 ? `${text} copied` : `${colours.length} colors copied`;
    toastTimer = setTimeout(()=>notice.replaceChildren(),2200);
  } catch {
    notice.textContent = 'Select and copy these colors';
    const field = document.createElement('input');
    field.readOnly = true;
    field.value = text;
    field.setAttribute('aria-label','Hex codes');
    field.onblur = ()=>notice.replaceChildren();
    notice.append(field);
    field.focus();
    field.select();
  }
}

function goTo(section) {
  section.focus({preventScroll:true});
  section.scrollIntoView({block:'start'});
}
function toWheel() {
  $('brand').focus({preventScroll:true});
  window.scrollTo({top:0});
}
function fineTune(open) {
  $('editor').classList.toggle('tuning', open);
  $('advanced').hidden = !open;
  $('tune').setAttribute('aria-expanded',open);
  $('tune').querySelector('span').textContent=open?'Done':'Fine-tune';
  if (!open) {
    scope='both';
    cast('main');
  }
}

$('tune').onclick = ()=>fineTune($('advanced').hidden);
$('copy-hex').onclick = ()=>copyColours([currentHex()]);
$('see').onclick = ()=>{
  if (library) {library=false;buildCards();paintCards()}
  goTo($('headline'));
};
$('see-theme').onclick = ()=>goTo($('sample'));
$('choose').onclick = ()=>{fineTune(false);toWheel()};
$('library').onclick = ()=>{
  library=!library;
  filter='all';
  buildCards();
  paintCards();
  goTo($('headline'));
};
$('filters').onclick = e => {
  const button = e.target.closest('button');
  if (button) {filter=button.dataset.tag;buildCards();paintCards()}
};
$('views').onclick = e => {
  const button = e.target.closest('button');
  if (button) {preview=button.dataset.view;buildCards();paintCards()}
};
$('collection').onclick = e => {
  const btn=e.target.closest('button');
  if (!btn) return;
  const item=(library?COLLECTION:sets)[btn.closest('article').dataset.index];
  switch (btn.dataset.action) {
    case 'swatch': return copyColours([btn.dataset.hex]);
    case 'copy': return copyColours(item.colours);
    case 'pair': {
      const {ink,paper}=typePair(item.colours);
      return copyColours([ink,paper]);
    }
    case 'use':
      // The palette shows the original inks, before the dark theme adapts them.
      mode='light';
      if (!isCurrent(item,src)) {
        original=item;
        applyCombination(s,item);
        used=true;
        keep();
      }
      if (library) {
        sets=suggestions(s.seed);
        library=false;
        buildCards();
      }
      fineTune(false);
      goTo($('sample'));
  }
};

function start() {
  stop(false);
  const saved=load(location.hash);
  const seed=location.hash.startsWith('#match-') && norm(location.hash.slice(7));
  used=!!(saved||seed);
  clearError();
  library=false;
  s=saved||fresh(seed||startColor);
  sets=suggestions(s.seed);
  if (saved) original=originalCombination(s);
  else matchMain(s.seed);
  role='main';
  scope='both';
  pos=locate(s.seed);
  buildCards();
  size();
  draw();
  $('hex').value=currentHex();
  if (!location.hash && !calm) introWheel();
}

// Freeze the intro before the user can select, edit or copy any moving color.
for (const event of ['pointerdown','keydown','focusin','wheel','touchstart']) {
  document.addEventListener(event,()=>stop(),{capture:true,passive:true});
}
addEventListener('hashchange',start);
scene();
start();
