import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {randomInt,randomBytes} from 'node:crypto';
import worker from '../worker.js';
const db=new DatabaseSync(':memory:');
class Stmt{constructor(q,a=[]){this.q=q;this.a=a}bind(...a){return new Stmt(this.q,a)}async run(){return{meta:{changes:Number(db.prepare(this.q).run(...this.a).changes)}}}async first(){return db.prepare(this.q).get(...this.a)||null}async all(){return{results:db.prepare(this.q).all(...this.a)}}}
const DB={prepare:q=>new Stmt(q),async batch(ss){db.exec('BEGIN');try{const r=[];for(const s of ss)r.push(await s.run());db.exec('COMMIT');return r}catch(e){db.exec('ROLLBACK');throw e}}};
const ids=['joey','kh','vernon','jason','min','chad','yang','mel'],pool=new Set();while(pool.size<8)pool.add(String(randomInt(100000,1000000)));const pins=Object.fromEntries(ids.map((id,i)=>[id,[...pool][i]]));
const env={DB,LOUNGE_MEMBER_PINS:JSON.stringify(pins),LOUNGE_AUTH_KEY:randomBytes(32).toString('hex')};
const origin='https://test.invalid',clients={};
async function call(path,body,actor='kh',ownOrigin=origin){const req=new Request(origin+'/api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body!==undefined?{'content-type':'application/json',origin:ownOrigin}:{}),...(clients[actor]?{cookie:clients[actor]}:{})},body:body===undefined?undefined:JSON.stringify(body)});const response=await worker.fetch(req,env);const cookie=response.headers.get('set-cookie');if(cookie)clients[actor]=cookie.split(';')[0];return{status:response.status,data:await response.json()}}
const check=async(path,body,expected,actor,src)=>{const r=await call(path,body,actor,src);assert.equal(r.status,expected,path+': '+JSON.stringify(r.data));return r.data};
await check('garden',undefined,401);await check('state',undefined,401);await check('login',{member:'kh',pin:'invalid'},401);await check('login',{member:'kh',pin:pins.kh},200);
await check('post',{text:'CSRF',mood:'😊'},403,'kh','https://other.invalid');
for(let i=0;i<3;i++)await check('post',{text:'test '+i,mood:'😊',anonymous:false},201);
await check('post',{text:'fourth'},409);await check('post',{text:'anonymous',anonymous:true},201);await check('post',{text:'anonymous again',anonymous:true},409);
const g=await check('garden',undefined,200);const anon=g.posts.find(p=>p.author===null);assert.ok(anon&&!('anon_key' in anon));assert.equal(g.remaining,0);assert.equal(g.anonymousLeft,false);
await check('comment',{post:anon.id,text:'support'},201);await check('reaction',{post:anon.id,emoji:'🫂',active:true},200);await check('reaction',{post:anon.id,emoji:'🫂',active:false},200);
await check('profile',{bio:'test',hobbies:['羽球'],mood:'😊'},200);
await check('memory',{text:'locked',opens:'2099-01-01',image:''},201);assert.equal((await check('memories',undefined,200)).memories[0].text,null);
await check('event',{title:'meetup',date:'2099-01-01T19:00',kind:'🏸'},201);
const made=await check('game',{action:'create'},201);await check('login',{member:'joey',pin:pins.joey},200,'joey');await check('game',{action:'join',id:made.id},200,'joey');
await check('game',{action:'fire',id:made.id},409,'joey');await check('game',{action:'fire',id:made.id},200);await check('game',{action:'fire',id:made.id},200,'joey');assert.equal((await check('garden',undefined,200)).games[0].state.p[0].hp,2);
await check('logout',{},200);await check('garden',undefined,401);
console.log('PASS: auth, CSRF, 3/day, anonymous 1/week, comments/reactions, profile, capsule lock, event, tank turns, logout');
