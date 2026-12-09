/* Local, read-only art harness: no course/account routes or learner APIs. */
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
const http=require('node:http');
const root=path.resolve(__dirname,'..');
const css=fs.readFileSync(path.join(root,'components/trail-scene-details.module.css'),'utf8').replace(/:global\(([^)]+)\)/g,'$1');
const code=ts.transpileModule(fs.readFileSync(path.join(root,'components/trail-scene-details.tsx'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText;
const out={exports:{}};const importer=name=>name.endsWith('.module.css')?new Proxy({},{get:(_,key)=>key==='__esModule'?false:String(key)}):require(name);
new Function('require','module','exports',code)(importer,out,out.exports);
const Component=out.exports.TrailSceneDetails;
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname.startsWith('/brand/')){const file=path.join(root,'public',url.pathname);if(!file.startsWith(path.join(root,'public'))||!fs.existsSync(file)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type','image/webp');fs.createReadStream(file).pipe(res);return;}
 const trail=url.searchParams.get('trail')||'fruitful';const moduleIndex=Number(url.searchParams.get('stop')||3)-1;
 const source=trail==='fruitful'?`/brand/fruitful-life-360/scene-${moduleIndex+1}.webp`:[1,4,5].includes(moduleIndex)?`/brand/trail-world/gifts-${moduleIndex+1}.webp`:`/brand/spiritual-gifts-mobile/scene-${moduleIndex+1}.webp`;
 const html=renderToStaticMarkup(React.createElement(Component,{trail,moduleIndex,selectedLessonTitle:'Theory to Practice',selectedLessonBody:['Serve, and watch what God blesses. Spiritual gifts are discerned and developed through faithful action, not only through reflection. Assessment gives language, service gives evidence, and fruit over time gives confirmation.']}));
 res.setHeader('Content-Type','text/html; charset=utf-8');res.end(`<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#243e2b}.art{position:fixed;inset:0;background:center/cover url('${source}')} ${css}</style></head><body><div class="art sg-scene-art"></div>${html}</body></html>`);
});
server.listen(Number(process.env.ART_PORT||3993),'127.0.0.1',()=>console.log('Read-only art harness on 127.0.0.1:'+server.address().port));
