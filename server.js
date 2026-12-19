const express=require('express');const http=require('http');const {Server}=require('socket.io');const crypto=require('crypto');const path=require('path');
const app=express(),server=http.createServer(app),io=new Server(server,{pingInterval:25000,pingTimeout:20000,maxHttpBufferSize:1e6});app.use(express.static(path.join(__dirname,'public')));app.get('/health',(_,res)=>res.json({ok:true}));app.get('/config',(_,res)=>res.json({publicUrl:(process.env.PUBLIC_URL||'').replace(/\/$/,'')}));app.get(['/host','/display/:code','/join/:code'],(_,res)=>res.sendFile(path.join(__dirname,'public/index.html')));
const QUESTION_SECONDS=20;
const QUESTIONS=[
{q:'फिल्म “अमर अकबर एंथनी” में एंथनी गोंसाल्विस का किरदार किस अभिनेता ने निभाया था?',o:['अमिताभ बच्चन','विनोद खन्ना','ऋषि कपूर','शम्मी कपूर'],a:0,why:'एंथनी गोंसाल्विस का किरदार अमिताभ बच्चन ने निभाया था।'},
{q:'“कभी-कभी मेरे दिल में” गीत में अमिताभ बच्चन के साथ मुख्य अभिनेत्री कौन थीं?',o:['राखी','शर्मिला टैगोर','परवीन बाबी','रेखा'],a:0,why:'कभी-कभी (1976) में अमिताभ बच्चन के साथ राखी थीं।'},
{q:'“एक लड़की को देखा तो ऐसा लगा” का मूल गीत किस फिल्म में था?',o:['1942: अ लव स्टोरी','दिलवाले दुल्हनिया ले जाएंगे','1947: अर्थ','साजन'],a:0,why:'यह गीत 1994 की फिल्म 1942: अ लव स्टोरी का है।'},
{q:'“चुरा लिया है तुमने जो दिल को” गाने में आशा भोसले के साथ पुरुष गायक कौन थे?',o:['मोहम्मद रफ़ी','किशोर कुमार','मुकेश','मन्ना डे'],a:0,why:'यादों की बारात के इस गीत को आशा भोसले और मोहम्मद रफ़ी ने गाया था।'},
{q:'“अंजाम” और “डर” में से किस फिल्म में शाहरुख़ ख़ान का किरदार राहुल मेहरा था?',o:['डर','अंजाम','दोनों में','किसी में नहीं'],a:0,why:'डर में शाहरुख़ ने राहुल मेहरा और अंजाम में विजय अग्निहोत्री का किरदार निभाया था।'},
{q:'“मेरे अंगने में तुम्हारा क्या काम है” गीत मूल रूप से किस फिल्म में था?',o:['लावारिस','शराबी','नमक हलाल','मुकद्दर का सिकंदर'],a:0,why:'यह गीत अमिताभ बच्चन की फिल्म लावारिस (1981) का है।'},
{q:'टीवी धारावाहिक “मालगुडी डेज़” का संगीत किसने तैयार किया था?',o:['एल. वैद्यनाथन','आर. डी. बर्मन','इलैयाराजा','जतिन-ललित'],a:0,why:'मालगुडी डेज़ का यादगार संगीत एल. वैद्यनाथन ने दिया था।'},
{q:'“रूप तेरा मस्ताना” गीत में राजेश खन्ना के साथ पर्दे पर कौन थीं?',o:['शर्मिला टैगोर','मुमताज़','हेमा मालिनी','ज़ीनत अमान'],a:0,why:'आराधना में यह गीत राजेश खन्ना और शर्मिला टैगोर पर फिल्माया गया था।'},
{q:'“हम आपके हैं कौन” में रेणुका शहाणे ने किसका किरदार निभाया था?',o:['पूजा','निशा','रीमा','ललिता'],a:0,why:'रेणुका शहाणे ने फिल्म में बड़ी बहन पूजा का किरदार निभाया था।'},
{q:'“तुझे देखा तो ये जाना सनम” गीत के संगीतकार कौन थे?',o:['जतिन-ललित','नदीम-श्रवण','आनंद-मिलिंद','शंकर-एहसान-लॉय'],a:0,why:'दिलवाले दुल्हनिया ले जाएंगे का संगीत जतिन-ललित ने दिया था।'},
{q:'“शक्तिमान” में गंगाधर का पूरा नाम क्या था?',o:['गंगाधर विद्याधर मायाधर ओंकारनाथ शास्त्री','गंगाधर प्रसाद शर्मा','गंगाधर त्रिपाठी','गंगाधर ओंकारनाथ मिश्रा'],a:0,why:'शो में उनका पूरा नाम गंगाधर विद्याधर मायाधर ओंकारनाथ शास्त्री बताया गया था।'},
{q:'“दिल तो पागल है” में करिश्मा कपूर के किरदार का नाम क्या था?',o:['निशा','पूजा','माया','मीरा'],a:0,why:'करिश्मा कपूर ने निशा का किरदार निभाया था; माधुरी दीक्षित पूजा थीं।'},
{q:'“जुम्मा चुम्मा दे दे” गीत किस फिल्म का हिस्सा था?',o:['हम','अग्निपथ','खुदा गवाह','शहंशाह'],a:0,why:'यह गीत 1991 की फिल्म हम में था।'},
{q:'“क्योंकि सास भी कभी बहू थी” में तुलसी का किरदार किस अभिनेत्री ने निभाया?',o:['स्मृति ईरानी','श्वेता तिवारी','साक्षी तंवर','मौनी रॉय'],a:0,why:'तुलसी विरानी का किरदार स्मृति ईरानी ने निभाया था।'},
{q:'“ओ हंसिनी” गीत के मूल संस्करण में किस फिल्म के हीरो थे?',o:['ज़हरीला इंसान','खेल खेल में','हम किसी से कम नहीं','कर्ज़'],a:0,why:'ओ हंसिनी 1974 की फिल्म ज़हरीला इंसान का गीत है।'}
];
function shuffleArray(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function shuffledQuestions(){return shuffleArray(QUESTIONS.map((_,i)=>i));}
function makeRoundQuestion(source){const options=shuffleArray(source.o.map((text,index)=>({text,index})));return {...source,o:options.map(x=>x.text),a:options.findIndex(x=>x.index===source.a)};}
const rooms=new Map(),hostSessions=new Set();const safeEqual=(a,b)=>{const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&crypto.timingSafeEqual(x,y)};function isHost(s,r){return !!r&&s.data.role==='host'&&r.code===s.data.code&&r.hostToken===s.data.hostToken}const makeCode=()=>Math.random().toString(36).slice(2,6).toUpperCase();
function leaderboard(r){return [...r.players.values()].map(p=>({name:p.name,score:p.score,online:p.online})).sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name,'hi'))}
function pub(r){const q=r.currentQuestion||QUESTIONS[r.questionOrder[r.round]];return {code:r.code,status:r.status,round:r.round,total:QUESTIONS.length,seconds:QUESTION_SECONDS,serverTime:Date.now(),startAt:r.startAt,timerEndsAt:r.timerEndsAt,question:(r.status==='question'||r.status==='revealed')?{q:q.q,o:q.o}:null,leaderboard:leaderboard(r),answer:r.answer,winner:r.winner,hostConnected:r.hostConnected,fontScale:r.fontScale||1}}
function emitRoom(r){io.to(r.code).emit('state',pub(r))}function reveal(r,reason='timeout'){if(r.status!=='question'||r.answer)return;clearTimeout(r.timer);const q=r.currentQuestion||QUESTIONS[r.questionOrder[r.round]];r.status='revealed';r.startAt=null;r.timerEndsAt=null;r.answer={correctIndex:q.a,explanation:q.why,reason};emitRoom(r)}function startRound(r){r.status='question';r.answer=null;r.currentQuestion=makeRoundQuestion(QUESTIONS[r.questionOrder[r.round]]);r.startAt=Date.now()+1200;r.timerEndsAt=r.startAt+QUESTION_SECONDS*1000;r.attempted=new Set();clearTimeout(r.timer);r.timer=setTimeout(()=>reveal(r),r.timerEndsAt-Date.now());emitRoom(r)}
io.on('connection',s=>{
s.on('clock:sync',(clientSentAt,cb=()=>{})=>cb({clientSentAt,serverTime:Date.now()}));
s.on('host:login',({pin},cb=()=>{})=>{if(!process.env.HOST_PIN)return cb({ok:false,error:'सर्वर पर HOST_PIN सेट नहीं है।'});if(!safeEqual(pin,process.env.HOST_PIN))return cb({ok:false,error:'गलत होस्ट PIN।'});const token=crypto.randomBytes(32).toString('hex');hostSessions.add(token);s.data={role:'host-auth',hostToken:token};cb({ok:true,token})});
s.on('host:resume',({token},cb=()=>{})=>{if(!hostSessions.has(token))return cb({ok:false,error:'होस्ट सेशन मान्य नहीं है। फिर से PIN डालें।'});const r=[...rooms.values()].find(x=>x.hostToken===token);s.data={role:'host',hostToken:token,code:r?.code||null};if(r){r.hostId=s.id;r.hostConnected=true;s.join(r.code);emitRoom(r)}cb({ok:true,room:r?pub(r):null,code:r?.code||null})});
s.on('host:create',({token,hostName},cb=()=>{})=>{if(!hostSessions.has(token))return cb({ok:false,error:'पहले होस्ट PIN से लॉगिन करें।'});let c=makeCode();while(rooms.has(c))c=makeCode();const r={code:c,hostId:s.id,hostToken:token,hostName:hostName||'Host',hostConnected:true,fontScale:1,status:'lobby',round:0,questionOrder:shuffledQuestions(),players:new Map(),attempted:new Set(),winner:null,answer:null,timer:null,startAt:null,timerEndsAt:null,currentQuestion:null};rooms.set(c,r);s.join(c);s.data={code:c,role:'host',hostToken:token};cb({ok:true,code:c,state:pub(r)});emitRoom(r)});
s.on('display:join',({code:c})=>{const r=rooms.get((c||'').toUpperCase());if(r){s.join(r.code);s.emit('state',pub(r))}});
s.on('join',({code:c,name},cb=()=>{})=>{const r=rooms.get((c||'').toUpperCase());if(!r)return cb({ok:false,error:'यह गेम कोड नहीं मिला।'});if(r.status==='finished')return cb({ok:false,error:'यह गेम समाप्त हो चुका है।'});if(!name||!name.trim())return cb({ok:false,error:'अपना नाम लिखें।'});if(r.players.size>=60)return cb({ok:false,error:'इस गेम में अधिकतम 60 खिलाड़ी जुड़ सकते हैं।'});const clean=name.trim().slice(0,24);if([...r.players.values()].some(p=>p.name.toLowerCase()===clean.toLowerCase()))return cb({ok:false,error:'यह नाम पहले से लिया गया है। कोई दूसरा नाम लिखें।'});const p={id:s.id,name:clean,online:true,score:0};r.players.set(s.id,p);s.join(r.code);s.data={code:r.code,role:'player'};cb({ok:true,code:r.code,state:pub(r)});emitRoom(r)});
s.on('host:end',(cb=()=>{})=>{
const r=rooms.get(s.data.code);
if(!isHost(s,r))return cb({ok:false,error:'केवल होस्ट गेम समाप्त कर सकता है।'});
clearTimeout(r.timer);
r.timer=null;
r.timerEndsAt=null;
io.to(r.code).emit('session:ended',{message:'होस्ट ने गेम सेशन समाप्त कर दिया है।'});
io.in(r.code).socketsLeave(r.code);
rooms.delete(r.code);
s.leave(r.code);
s.data={role:'host-auth',hostToken:s.data.hostToken};
cb({ok:true});
});
s.on('host:font-scale',(value,cb=()=>{})=>{const r=rooms.get(s.data.code);if(!isHost(s,r))return cb({ok:false,error:'केवल होस्ट फ़ॉन्ट साइज़ बदल सकता है।'});const scale=Number(value);if(!Number.isFinite(scale)||scale<0.9||scale>1.4)return cb({ok:false,error:'फ़ॉन्ट साइज़ की वैल्यू मान्य नहीं है।'});r.fontScale=Math.round(scale*100)/100;emitRoom(r);cb({ok:true,fontScale:r.fontScale});});
s.on('host:reset',()=>{const r=rooms.get(s.data.code);if(!isHost(s,r))return;clearTimeout(r.timer);r.status='lobby';r.round=0;r.questionOrder=shuffledQuestions();r.answer=null;r.startAt=null;r.timerEndsAt=null;r.currentQuestion=null;r.winner=null;r.attempted=new Set();for(const p of r.players.values())p.score=0;emitRoom(r)});
s.on('host:start',()=>{const r=rooms.get(s.data.code);if(!isHost(s,r)||r.status!=='lobby'||!r.players.size)return;startRound(r)});
s.on('answer',({index},cb=()=>{})=>{const r=rooms.get(s.data.code),p=r?.players.get(s.id);if(!r||!p||r.status!=='question'||Date.now()<r.startAt||Date.now()>r.timerEndsAt||!Number.isInteger(index)||index<0||index>3)return cb({ok:false,error:'जवाब स्वीकार नहीं हुआ।'});if(r.attempted.has(s.id))return cb({ok:false,error:'इस सवाल के लिए आपका जवाब दर्ज हो चुका है।'});r.attempted.add(s.id);const correct=index===(r.currentQuestion||QUESTIONS[r.questionOrder[r.round]]).a;if(correct){p.score++;r.winner=p.name;clearTimeout(r.timer);const q=r.currentQuestion||QUESTIONS[r.questionOrder[r.round]];r.status='revealed';r.startAt=null;r.timerEndsAt=null;r.answer={correctIndex:q.a,explanation:q.why,reason:'fastest',winner:p.name};}cb({ok:true,correct});emitRoom(r)});
s.on('host:reveal',()=>{const r=rooms.get(s.data.code);if(isHost(s,r))reveal(r,'host')});
s.on('host:next',()=>{const r=rooms.get(s.data.code);if(!isHost(s,r)||r.status!=='revealed')return;if(r.round===QUESTIONS.length-1){r.status='finished';r.timerEndsAt=null;emitRoom(r)}else{r.round++;startRound(r)}});
s.on('disconnect',()=>{const r=rooms.get(s.data.code);if(!r)return;if(s.data.role==='host'&&r.hostId===s.id){r.hostConnected=false;emitRoom(r)}const p=r.players.get(s.id);if(p){r.players.delete(s.id);r.attempted?.delete(s.id);emitRoom(r)}})
});const PORT=process.env.PORT||3000;server.listen(PORT,()=>console.log(`Fastest Finger First running on ${PORT}`));
