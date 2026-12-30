p=open('page.html').read();assert p.count('/*CORE*/')==1
open('public/index.html','w').write(p.replace('/*CORE*/',open('core.js').read()))
