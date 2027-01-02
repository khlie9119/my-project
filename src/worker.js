const NAMES = {joey:'Joey Kor Kor',kh:'KH 反骨仔',vernon:'Vernon 修仙人',jason:'Jason 白嫖王',min:'Min 仔',chad:'Chad花心男',yang:'Yang失踪',mel:'Mel 喵喵'};
const IDS = Object.keys(NAMES), MOODS=['😊','😂','😎','🥹','😮‍💨','😔','😡','🍻','☕','🌙','💪','🤡','🔥','🎉','🫂','🤫'], REACTIONS=['🍻','🫂','🤡','👊','👀','☕'];
const DAY=86400000, SESSION=30*DAY;
const SQL=[
 'CREATE TABLE IF NOT EXISTS garden_sessions (token TEXT PRIMARY KEY, member TEXT NOT NULL, expires INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS garden_attempts (key TEXT PRIMARY KEY, bucket INTEGER NOT NULL, count INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS garden_profiles (member TEXT PRIMARY KEY, data TEXT NOT NULL, seen INTEGER NOT NULL DEFAULT 0)',
 'CREATE TABLE IF NOT EXISTS garden_posts (id TEXT PRIMARY KEY, author TEXT, anon_key TEXT UNIQUE, day TEXT NOT NULL, text TEXT NOT NULL, mood TEXT NOT NULL, image TEXT NOT NULL DEFAULT \'\', at INTEGER NOT NULL)',
 'CREATE INDEX IF NOT EXISTS garden_posts_author_day ON garden_posts(author,day)',
 'CREATE TABLE IF NOT EXISTS garden_comments (id TEXT PRIMARY KEY, post TEXT NOT NULL, author TEXT NOT NULL, text TEXT NOT NULL, at INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS garden_reactions (post TEXT NOT NULL, member TEXT NOT NULL, emoji TEXT NOT NULL, PRIMARY KEY(post,member,emoji))',
 'CREATE TABLE IF NOT EXISTS garden_events (id TEXT PRIMARY KEY, author TEXT NOT NULL, title TEXT NOT NULL, date TEXT NOT NULL, kind TEXT NOT NULL)',
 'CREATE TABLE IF NOT EXISTS garden_rsvp (event TEXT NOT NULL, member TEXT NOT NULL, PRIMARY KEY(event,member))',
 'CREATE TABLE IF NOT EXISTS garden_availability (member TEXT NOT NULL, date TEXT NOT NULL, PRIMARY KEY(member,date))',
 'CREATE TABLE IF NOT EXISTS garden_memories (id TEXT PRIMARY KEY, author TEXT NOT NULL, text TEXT NOT NULL, image TEXT NOT NULL, opens TEXT NOT NULL, at INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS garden_games (id TEXT PRIMARY KEY, host TEXT NOT NULL, guest TEXT, state TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, at INTEGER NOT NULL)'
];
let initialized = new WeakMap();
async function ensure(db){if(!initialized.has(db)){initialized.set(db,db.batch(SQL.map(s=>db.prepare(s))).catch(e=>{initialized.delete(db);throw e}));}await initialized.get(db);}
const json=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff',...headers}});
const fail=(error,status=400)=>json({ok:false,error},status);
const dbq=(db,s,...args)=>db.prepare(s).bind(...args);
const rows=async(db,s,...args)=>(await dbq(db,s,...args).all()).results;
const now=()=>Date.now();
const day=(t=now())=>new Date(t+8*3600000).toISOString().slice(0,10);
function week(){const d=new Date(day()+'T00:00:00Z');d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10);}
function clip(v,n){return typeof v==='string'?v.trim().slice(0,n):''}
function image(v){return typeof v==='string'&&v.length<=350000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(v)?v:''}
function hex(bytes){return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
async function hash(s){return hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
async function blind(secret,member){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);return hex(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(member+':'+week())))}
function eq(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let n=0;for(let i=0;i<a.length;i++)n|=a.charCodeAt(i)^b.charCodeAt(i);return n===0}
function config(env){try{const p=JSON.parse(env.LOUNGE_MEMBER_PINS||'null');return p&&IDS.every(id=>typeof p[id]==='string'&&/^\d{6}$/.test(p[id]))&&new Set(IDS.map(id=>p[id])).size===8&&typeof env.LOUNGE_AUTH_KEY==='string'&&env.LOUNGE_AUTH_KEY.length>=32?p:null}catch{return null}}
const cookie=(token='',age=0,secure=true)=>'garden_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'');
function getToken(req){return req.headers.get('cookie')?.match(/(?:^|;\s*)garden_session=([a-f0-9]{64})(?:;|$)/)?.[1]||''}
async function body(req){const text=await req.text();if(new TextEncoder().encode(text).length>420000)throw Object.assign(new Error('图片或内容太大'),{status:413});try{const value=JSON.parse(text);if(!value||typeof value!=='object'||Array.isArray(value))throw Error();return value}catch{throw Object.assign(new Error('无效内容'),{status:400})}}
async function rate(db,key,limit){const bucket=Math.floor(now()/900000);const row=await dbq(db,'INSERT INTO garden_attempts(key,bucket,count) VALUES(?,?,1) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN bucket=excluded.bucket THEN count+1 ELSE 1 END,bucket=excluded.bucket RETURNING count',key,bucket).first();return Number(row.count)<=limit}
async function profileRows(db){const ps=await rows(db,'SELECT member,data,seen FROM garden_profiles');return IDS.map(id=>{const p=ps.find(x=>x.member===id);return {id,name:NAMES[id],profile:p?JSON.parse(p.data):{},online:!!p&&p.seen>now()-90000}})}
async function postRows(db,archive=false){const posts=await rows(db,'SELECT id,author,text,mood,image,at FROM garden_posts WHERE '+(archive?'author IS NOT NULL':'at >= ?')+' ORDER BY at DESC LIMIT 80',...(archive?[]:[now()-2*DAY]));if(!posts.length)return[];const keys=posts.map(p=>p.id), marks=keys.map(()=>'?').join(',');const [comments,reactions]=await Promise.all([rows(db,'SELECT id,post,author,text,at FROM garden_comments WHERE post IN ('+marks+') ORDER BY at',...keys),rows(db,'SELECT post,member,emoji FROM garden_reactions WHERE post IN ('+marks+')',...keys)]);return posts.map(p=>({...p,comments:comments.filter(c=>c.post===p.id),reactions:reactions.filter(r=>r.post===p.id)}))}
function newGame(){return {turn:0,p:[{x:0,y:2,hp:3},{x:6,y:2,hp:3}],winner:null,log:'等待兄弟加入'}}
function gameMove(state,idx,action){if(state.winner!==null||state.turn!==idx)throw Object.assign(new Error('还没轮到你'),{status:409});const a=state.p[idx],b=state.p[1-idx],delta={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[action];if(delta){const x=a.x+delta[0],y=a.y+delta[1];if(x<0||x>6||y<0||y>4||x===b.x&&y===b.y)throw Object.assign(new Error('不能走到那里'),{status:400});a.x=x;a.y=y;state.log='移动了一格'}else if(action==='fire'){if(a.x===b.x||a.y===b.y){b.hp--;state.log='命中！';if(b.hp<=0)state.winner=idx}else state.log='炮弹打空了！'}else throw Object.assign(new Error('未知动作'),{status:400});state.turn=1-idx;return state}
export default {async fetch(req,env){
 const url=new URL(req.url),path=url.pathname,method=req.method;
 if(!path.startsWith('/api/'))return env.ASSETS.fetch(req);
 const db=env.DB,pins=config(env),secure=url.protocol==='https:';
 if(path==='/api/status'&&method==='GET')return json({ok:true,cloud:!!db,authReady:!!db&&!!pins,version:2});
 if(!db||!pins)return fail('秘密基地还未配置账号服务',503);
 if(!['GET','HEAD'].includes(method)&&req.headers.get('origin')!==url.origin)return fail('请求来源无效',403);
 try{
 await ensure(db);
 if(path==='/api/login'&&method==='POST'){
  const b=await body(req),member=clip(b.member,20),pin=typeof b.pin==='string'?b.pin:'',ip=req.headers.get('CF-Connecting-IP')||'local';
  const allow=await rate(db,'ip:'+await hash(ip),24); const memberAllow=await rate(db,'member:'+(IDS.includes(member)?member:'invalid'),6);
  if(!allow||!memberAllow)return fail('尝试太多次，请15分钟后再试',429);
  if(!IDS.includes(member)||!/^\d{6}$/.test(pin)||!eq(pin,pins[member]))return fail('用户名或密码不正确',401);
  const token=hex(crypto.getRandomValues(new Uint8Array(32)));
  await dbq(db,'DELETE FROM garden_sessions WHERE expires<?',now()).run();
  await dbq(db,'INSERT INTO garden_sessions VALUES(?,?,?)',await hash(token),member,now()+SESSION).run();
  return json({ok:true,member,name:NAMES[member] },200,{'set-cookie':cookie(token,SESSION/1000,secure)});
 }
 const token=getToken(req);
 const session=token?await dbq(db,'SELECT member FROM garden_sessions WHERE token=? AND expires>?',await hash(token),now()).first():null;
 if(!session||!IDS.includes(session.member))return fail('请先登录',401);
 const me=session.member;
 if(path==='/api/logout'&&method==='POST'){await dbq(db,'DELETE FROM garden_sessions WHERE token=?',await hash(token)).run();return json({ok:true},200,{'set-cookie':cookie('',0,secure)})}
 if(path==='/api/me'&&method==='GET')return json({ok:true,member:me,name:NAMES[me]});
 if(path==='/api/garden'&&method==='GET'){
  await dbq(db,'INSERT INTO garden_profiles(member,data,seen) VALUES(?,?,?) ON CONFLICT(member) DO UPDATE SET seen=excluded.seen',me,'{}',now()).run();
  const [members,posts,used,anon,events,rsvp,availability,games]=await Promise.all([profileRows(db),postRows(db),dbq(db,'SELECT COUNT(*) AS n FROM garden_posts WHERE author=? AND day=?',me,day()).first(),dbq(db,'SELECT 1 AS used FROM garden_posts WHERE anon_key=?',await blind(env.LOUNGE_AUTH_KEY,me)).first(),rows(db,'SELECT * FROM garden_events ORDER BY date LIMIT 100'),rows(db,'SELECT * FROM garden_rsvp'),rows(db,'SELECT * FROM garden_availability WHERE date>=?',day()),rows(db,'SELECT * FROM garden_games WHERE at>=? ORDER BY at DESC LIMIT 20',now()-DAY)]);
  return json({ok:true,me,members,posts,remaining:Math.max(0,3-used.n),anonymousLeft:!anon,events:events.map(e=>({...e,joined:rsvp.filter(r=>r.event===e.id).map(r=>r.member)})),availability,games:games.map(g=>({...g,state:JSON.parse(g.state)}))});
 }
 if(path==='/api/post'&&method==='POST'){
  const b=await body(req),text=clip(b.text,300),pic=image(b.image),mood=MOODS.includes(b.mood)?b.mood:'😊',anon=b.anonymous===true;
  if((!text&&!pic)||typeof b.text==='string'&&b.text.trim().length>300||b.image&&!pic)return fail('请输入有效内容（最多300字，一张图片）');
  if(anon){if(pic)return fail('匿名树洞只支持文字');const r=await dbq(db,'INSERT OR IGNORE INTO garden_posts VALUES(?,?,?,?,?,?,?,?)',crypto.randomUUID(),null,await blind(env.LOUNGE_AUTH_KEY,me),day(),text,mood,'',now()).run();if(!r.meta.changes)return fail('本周匿名机会已经使用',409)}
  else{const r=await dbq(db,'INSERT INTO garden_posts SELECT ?,?,?, ?,?,?,?,? WHERE (SELECT COUNT(*) FROM garden_posts WHERE author=? AND day=?)<3',crypto.randomUUID(),me,null,day(),text,mood,pic,now(),me,day()).run();if(!r.meta.changes)return fail('今日三条动态已用完',409)}
  return json({ok:true},201);
 }
 if(path==='/api/comment'&&method==='POST'){const b=await body(req),post=clip(b.post,80),text=clip(b.text,300);if(!text||!await dbq(db,'SELECT id FROM garden_posts WHERE id=?',post).first())return fail('请输入留言');await dbq(db,'INSERT INTO garden_comments VALUES(?,?,?,?,?)',crypto.randomUUID(),post,me,text,now()).run();return json({ok:true},201)}
 if(path==='/api/reaction'&&method==='POST'){const b=await body(req),post=clip(b.post,80);if(!REACTIONS.includes(b.emoji)||!await dbq(db,'SELECT id FROM garden_posts WHERE id=?',post).first())return fail('无效互动');if(b.active===false)await dbq(db,'DELETE FROM garden_reactions WHERE post=? AND member=? AND emoji=?',post,me,b.emoji).run();else await dbq(db,'INSERT OR IGNORE INTO garden_reactions VALUES(?,?,?)',post,me,b.emoji).run();return json({ok:true})}
 if(path==='/api/profile'&&method==='POST'){const b=await body(req);const data={bio:clip(b.bio,70),mood:MOODS.includes(b.mood)?b.mood:'😊',style:['short','spiky','curly','buzz','long','parted'].includes(b.style)?b.style:'short',accessory:['none','glasses','cap','sunglasses'].includes(b.accessory)?b.accessory:'none',shirt:/^#[0-9a-f]{6}$/i.test(b.shirt)?b.shirt:'#577d86',photo:image(b.photo),hobbies:Array.isArray(b.hobbies)?b.hobbies.map(x=>clip(x,20)).filter(Boolean).slice(0,8):[]};await dbq(db,'INSERT INTO garden_profiles VALUES(?,?,?) ON CONFLICT(member) DO UPDATE SET data=excluded.data,seen=excluded.seen',me,JSON.stringify(data),now()).run();return json({ok:true})}
 if(path==='/api/event'&&method==='POST'){const b=await body(req),title=clip(b.title,80),date=clip(b.date,16),kind=clip(b.kind,20);if(!title||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(date)||date.slice(0,10)<day())return fail('请选择活动及有效日期');const id=crypto.randomUUID();await db.batch([dbq(db,'INSERT INTO garden_events VALUES(?,?,?,?,?)',id,me,title,date,kind),dbq(db,'INSERT INTO garden_rsvp VALUES(?,?)',id,me)]);return json({ok:true},201)}
 if(path==='/api/rsvp'&&method==='POST'){const b=await body(req),id=clip(b.id,80);if(!await dbq(db,'SELECT id FROM garden_events WHERE id=?',id).first())return fail('活动不存在');if(b.active===false)await dbq(db,'DELETE FROM garden_rsvp WHERE event=? AND member=?',id,me).run();else await dbq(db,'INSERT OR IGNORE INTO garden_rsvp VALUES(?,?)',id,me).run();return json({ok:true})}
 if(path==='/api/availability'&&method==='POST'){const b=await body(req),date=clip(b.date,10);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<day())return fail('日期无效');if(b.active===false)await dbq(db,'DELETE FROM garden_availability WHERE member=? AND date=?',me,date).run();else await dbq(db,'INSERT OR IGNORE INTO garden_availability VALUES(?,?)',me,date).run();return json({ok:true})}
 if(path==='/api/memories'&&method==='GET'){const memories=await rows(db,'SELECT id,author,opens,at,CASE WHEN opens<=? THEN text ELSE NULL END AS text,CASE WHEN opens<=? THEN image ELSE NULL END AS image FROM garden_memories ORDER BY at DESC LIMIT 100',day(),day());return json({ok:true,memories,posts:await postRows(db,true)})}
 if(path==='/api/memory'&&method==='POST'){const b=await body(req),text=clip(b.text,600),pic=image(b.image),opens=clip(b.opens,10);if(!text||!/^\d{4}-\d{2}-\d{2}$/.test(opens)||b.image&&!pic)return fail('请输入回忆和开封日期');await dbq(db,'INSERT INTO garden_memories VALUES(?,?,?,?,?,?)',crypto.randomUUID(),me,text,pic,opens,now()).run();return json({ok:true},201)}
 if(path==='/api/state'&&method==='GET'){try{const row=await dbq(db,'SELECT data,version,updated_at FROM lounge_state WHERE id=?','main').first();return json({ok:true,data:row?JSON.parse(row.data):null,version:row?.version||0,updatedAt:row?.updated_at||0})}catch(e){if(String(e).includes('no such table'))return json({ok:true,data:null,version:0});throw e}}
 if(path==='/api/state'&&method==='PUT')return fail('旧版数据已转为只读回忆，不会被覆盖',405);
 if(path==='/api/game'&&method==='POST'){const b=await body(req);if(b.action==='create'){const id=crypto.randomUUID();await dbq(db,'INSERT INTO garden_games(id,host,guest,state,at) VALUES(?,?,NULL,?,?)',id,me,JSON.stringify(newGame()),now()).run();return json({ok:true,id},201)}const g=await dbq(db,'SELECT * FROM garden_games WHERE id=?',clip(b.id,80)).first();if(!g||g.at<now()-DAY)return fail('游戏已经结束',404);if(b.action==='join'){if(g.host===me)return fail('等另一位兄弟加入');const state=JSON.parse(g.state);state.log='开战！';const r=await dbq(db,'UPDATE garden_games SET guest=?,state=?,version=version+1,at=? WHERE id=? AND guest IS NULL',me,JSON.stringify(state),now(),g.id).run();if(!r.meta.changes)return fail('房间已满',409);return json({ok:true})}const idx=g.host===me?0:g.guest===me?1:-1;if(idx<0||!g.guest)return fail('还没加入游戏',403);const state=gameMove(JSON.parse(g.state),idx,b.action);const r=await dbq(db,'UPDATE garden_games SET state=?,version=version+1,at=? WHERE id=? AND version=?',JSON.stringify(state),now(),g.id,g.version).run();if(!r.meta.changes)return fail('请刷新游戏',409);return json({ok:true})}
 return fail('找不到此功能',404);
 }catch(e){if(e.status)return fail(e.message,e.status);console.error('Garden API error',e?.message);return fail('云端暂时忙碌，请稍后再试',500)}
}};
