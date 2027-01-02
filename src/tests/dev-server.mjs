import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomInt,randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import worker from '../worker.js';
const sql=new DatabaseSync(':memory:');
class Stmt {
 constructor(query,args=[]){this.query=query;this.args=args;}
 bind(...args){return new Stmt(this.query,args);}
 async run(){const r=sql.prepare(this.query).run(...this.args);return {meta:{changes:Number(r.changes)}}}
 async first(){return sql.prepare(this.query).get(...this.args)||null}
 async all(){return {results:sql.prepare(this.query).all(...this.args)}}
}
const DB={prepare:q=>new Stmt(q),async batch(list){sql.exec('BEGIN');try{const r=[];for(const s of list)r.push(await s.run());sql.exec('COMMIT');return r}catch(e){sql.exec('ROLLBACK');throw e}}};
const ids=['joey','kh','vernon','jason','min','chad','yang','mel'];
const pins=Object.fromEntries(ids.map(id=>[id,String(randomInt(100000,1000000))]));
const env={DB,LOUNGE_MEMBER_PINS:JSON.stringify(pins),LOUNGE_AUTH_KEY:randomBytes(32).toString('hex'),ASSETS:{async fetch(req){const p=new URL(req.url).pathname;const file=p==='/'?'index.html':p.slice(1);if(!['index.html','garden.css','garden.js'].includes(file))return new Response('Not found',{status:404});return new Response(await readFile(resolve(file)),{headers:{'content-type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'}[extname(file)]}})}}};
const server=createServer(async(req,res)=>{try{const chunks=[];for await(const c of req)chunks.push(c);const {method,headers}=req;const request=new Request('http://localhost:'+server.address().port+req.url,{method,headers,body:method==='GET'||method==='HEAD'?undefined:Buffer.concat(chunks),duplex:'half'});const r=await worker.fetch(request,env);res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()))}catch(e){console.error(e);res.writeHead(500);res.end('test server error')}});
server.listen(8765,'127.0.0.1',()=>{console.log('DEV_SERVER_READY');console.log(JSON.stringify(pins));});
