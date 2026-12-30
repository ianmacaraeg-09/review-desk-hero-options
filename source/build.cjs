const [,,nm,out,css]=process.argv,fs=require('fs');const es=require(nm+'/esbuild');
const r=es.buildSync({entryPoints:['main.js'],bundle:true,minify:true,format:'esm',write:false,nodePaths:[nm],legalComments:'none'});
const font=fs.readFileSync(css,'utf8').match(/@font-face\{[\s\S]*?\}/)[0];let h=fs.readFileSync('page.html','utf8').replace('/*FONT*/',()=>font).replace('/*JS*/',()=>'/* three.js r178, MIT License */\n'+r.outputFiles[0].text.replace(/<\/script/g,'<\\/script'));fs.writeFileSync(out,h);console.log((h.length/1024|0)+' KB');
