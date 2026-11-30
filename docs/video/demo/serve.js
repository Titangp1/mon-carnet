const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]),HERE=__dirname,PORT=Number(process.argv[3]||5193);
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.woff2':'font/woff2','.png':'image/png','.svg':'image/svg+xml'};
http.createServer((q,s)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
  let f=['/demo.js','/demo-boot.js'].includes(p)?path.join(HERE,p):path.join(ROOT,p);
  if(!f.startsWith(ROOT)&&!f.startsWith(HERE)){s.writeHead(403);return s.end();}
  fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end();}
    if(p==='/index.html')b=Buffer.from(b.toString('utf8').replace('<script src="core.js"></script>','<script src="demo.js"></script>\n<script src="demo-boot.js"></script>\n<script src="core.js"></script>'));
    s.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(b);});
}).listen(PORT,()=>console.log('demo prêt sur http://localhost:'+PORT));
