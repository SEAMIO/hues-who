// Four-colour screen prints. Every shape gets its ink from the swatches below it.
function printArt(index) {
  const path = (fill,d) => `<path fill="var(--${fill})" d="${d}"/>`;
  const disc = (fill,x,y,r) => `<circle fill="var(--${fill})" cx="${x}" cy="${y}" r="${r}"/>`;
  const repeat = (n,make) => Array.from({length:n},(_,i)=>make(i)).join('');
  const rotate = (x,y,degrees,shape) => `<g transform="translate(${x} ${y}) rotate(${degrees})">${shape}</g>`;
  const petals = (fill,n,rx,ry) => repeat(n,i =>
    `<ellipse fill="var(--${fill})" rx="${rx}" ry="${ry}" cy="-${ry}" transform="rotate(${360*i/n})"/>`);
  const prints = [
    // Two sails, with the setting sun behind the mast.
    () => disc('c',293,103,85)
      + path('b','M0 162Q100 141 209 166T480 153V270H0Z')
      + path('d','M219 22C176 88 137 116 91 153L219 153ZM232 63L232 153H319Q264 120 232 63Z')
      + path('c','M83 165H336L308 184H113Z')
      + path('a','M0 189Q55 171 175 197T480 186V270H0Z')
      + path('d','M296 197h110l-118 8zM250 218h105l-80 6zM173 239h126l-118 7z')
      + path('b','M0 215Q116 258 245 250T480 210V270H0Z'),
    // Citrus, cut on a diagonal.
    () => path('b','M158 111Q30 129 -18 16Q131 -3 158 111ZM268 177Q407 132 493 235Q346 291 268 177Z')
      + disc('c',129,233,119) + disc('d',129,233,102)
      + rotate(129,233,13,repeat(9,i=>rotate(0,0,i*40,path('c','M0 -9L-28 -86Q0 -96 28 -86Z'))))
      + disc('b',318,40,132) + disc('d',318,40,117)
      + rotate(318,40,8,repeat(9,i=>rotate(0,0,i*40,path('c','M0 -9L-32 -99Q0 -111 32 -99Z')))),
    // A pair of palms.
    () => disc('c',248,104,74)
      + rotate(-47,314,35,path('d','M-7 0Q-6 -180 0 -380L6 0Z') + repeat(7,i=>
        path('d',`M1 -${44*i}q-70 -23 -109 -123q75 45 109 123M-1 -${44*i}q65 1 136 -80q-88 14 -136 80`)))
      + rotate(537,313,-31,path('b','M-6 0Q-6 -205 0 -391L7 0Z') + repeat(8,i=>
        path('b',`M1 -${46*i}q-79 3 -149 -86q107 26 149 86M-1 -${46*i}q77 -23 99 -125q-75 55 -99 125`))),
    // Sunlit stairs.
    () => disc('c',338,67,45) + path('d','M0 0H198V270H0Z')
      + path('b','M38 270V134a61 61 0 0 1 122 0V270Z')
      + path('d','M160 270v-26h45v-26h45v-26h45v-26h45v-26h45v-26h45V88h50v182Z')
      + path('b','M430 114l50 -26v182H220Z'),
    () => rotate(242,135,15,petals('b',12,39,99) + petals('d',12,21,70) + petals('c',12,10,42) + disc('b',0,0,32)),
    () => disc('d',175,98,74)
      + path('b','M0 164L105 79L255 177L405 49L480 92V270H0Z')
      + path('c','M0 135L124 174L239 128L400 179L480 159V270H0Z')
      + path('d','M0 156L141 186L344 147L480 186V270H0Z')
      + path('a','M0 193L480 174V270H0Z') + path('b','M0 202L276 217L63 218L480 249V270H0Z'),
    () => repeat(3,i=>rotate(i*183+52,135,i*48+12,
      petals('b',6,44,67) + petals('c',6,26,46) + disc('d',0,0,28))),
    () => disc('c',240,134,109) + path('b','M0 135H480V270H0Z')
      + repeat(5,i=>path(i%2?'d':'a',`M0 ${120+34*i}q30 29 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0v18q-30 -29 -60 0t-60 0t-60 0t-60 0t-60 0t-60 0t-60 0t-60 0Z`)),
    () => repeat(3,i=>rotate(86+154*i,135,i%2?180:0,
      path('b','M-5 145V30H5V145ZM0 119Q-63 118 -67 50Q-5 56 0 119ZM0 93Q63 92 67 24Q5 30 0 93Z')
      + rotate(0,-44,0,petals(i%2?'c':'d',8,23,40)+disc('b',0,0,30)))),
    () => disc('c',281,81,50) + disc('a',304,60,45)
      + repeat(6,i=>disc('d',[12,94,173,253,348,442][i],[189,235,258,258,215,181][i],94))
      + repeat(6,i=>disc('b',i*100,[222,258,288,269,264,226][i],90)),
    () => path('b','M0 135a135 135 0 0 1 270 0v135H0Z')
      + path('c','M270 0h210v270H270Z') + disc('b',354,141,62) + disc('c',354,141,40)
      + path('d','M94 96H339V154A122 104 0 0 1 94 154Z')
      + path('d','M162 82Q119 68 159 28Q147 61 162 82M205 82Q151 62 208 6Q187 50 205 82M248 82Q205 68 245 28Q230 61 248 82'),
    () => rotate(229,37,-16,disc('b',0,0,216)+disc('c',0,0,191)+disc('a',0,0,160)
      + repeat(9,i=>rotate(0,0,-77+i*19,path('b','M0 90Q-20 130 0 130Q20 130 0 90Z')))
      + path('d','M-300 -206H300V0H-300Z'))
  ];
  return `<svg viewBox="0 0 480 270" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${prints[index]()}</svg>`;
}
