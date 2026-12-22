// Test server: serves a calculator folder and injects window.__E (eval in the calc script's scope) so tests can reach the engine.
// node serve.js <root> <port>
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||__dirname+'/../app/calc'),port=+process.argv[3]||8790;
const T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.txt':'text/plain','.css':'text/css'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);
 if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}
 let b=fs.readFileSync(f);
 if(/calc\/index\.html$|^\/index\.html$/.test(u)&&/function compute\(/.test(b)){let s=b.toString();const end='}\n</script>\n</body>';const i=s.lastIndexOf(end);
  if(i>0)s=s.slice(0,i)+'window.__E=x=>eval(x);\n'+s.slice(i);b=s}
 r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});r.end(b)}).listen(port,()=>console.log('serving',root,'on',port));
