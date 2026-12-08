// Dependency-free local preview with the same API handler as Vercel.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
try { process.loadEnvFile('.env'); } catch(e) { if(e.code!=='ENOENT') throw e; }
const handler=require('./api/save');
const publicDir=path.join(__dirname,'public');
const PORT=4185;
http.createServer(async(req,res)=>{
  res.status=function(code){res.statusCode=code;return res;};res.json=function(data){res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data));};
  const url=new URL(req.url,'http://localhost');
  if(url.pathname==='/api/save'||url.pathname==='/api/typhu-save') { let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>70000){res.status(413).json({error:'Bản lưu quá lớn.'});return;}chunks.push(chunk);}req.body=Buffer.concat(chunks).toString();return (url.pathname==='/api/typhu-save'?require('./api/typhu-save'):handler)(req,res); }
  let decoded;try{decoded=decodeURIComponent(url.pathname);}catch{return res.status(400).end();}
  const file=path.resolve(publicDir,'.'+(decoded==='/'?'/index.html':decoded));
  if(!file.startsWith(publicDir+path.sep))return res.status(403).end();
  fs.readFile(file,(err,data)=>{if(err)return res.status(404).end('Not found');res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml; charset=utf-8','.woff2':'font/woff2'})[path.extname(file)]||'application/octet-stream');res.end(data);});
}).listen(PORT,'0.0.0.0',()=>console.log('Ban Choi: http://localhost:'+PORT));


