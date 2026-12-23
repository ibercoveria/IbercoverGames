// Dibuja el marco barroco (para border-image), el remate de arriba y el paño del telón del cuadro de preguntas. node marco.js -> assets/goya/*.webp
const {open}=require('../ver/lib');const fs=require('fs');
(async()=>{const q=await open(process.env.HOME+'/goya/juego/prototipo-plataformas','goya',900,600);
const r=await q.p.evaluate(()=>{const K=G.trazo,D=G.draw,mk=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v};
const ORO={d:'#5e3608',s:'#8f5c14',m:'#cf9026',l:'#f0be4c',h:'#fff2b8'};
const voluta=(R,vueltas,dir,a0=0)=>{const p=[];for(let i=0;i<=16;i++){const u=i/16,a=a0+dir*u*vueltas*Math.PI*2,rr=R*(1-u)**.8+R*.1;p.push([Math.cos(a)*rr,Math.sin(a)*rr])}return p};
// Relieve: cada adorno se pinta tres veces, con la sombra abajo a la derecha y la luz arriba a la izquierda, sea cual sea su giro.
const talla=(c,f,k=1)=>{for(const [dx,dy,col,g] of [[5,6,'rgba(50,24,2,.55)',1],[2.4,3,ORO.d,1],[0,0,ORO.m,1],[-1.2,-1.5,ORO.l,.68],[-2.4,-3,ORO.h,.26]]){c.save();const m=c.getTransform();c.setTransform(1,0,0,1,0,0);c.translate(dx*k,dy*k);c.transform(m.a,m.b,m.c,m.d,m.e,m.f);f(c,col,g);c.restore()}};
// Hoja de acanto: nervio y lóbulos que se abren a los lados.
const hoja=(c,col,g,L,W,n=4)=>{K.blade(c,[[0,0],[L*.5,-W*.04],[L,0]],W*.5*g,col);for(const s of[-1,1])for(let i=0;i<n;i++){const u=.06+i/n*.66,l=W*(1-u*.62);K.blade(c,[[L*u,0],[L*u+l*.42,s*l*.38],[L*u+l*.5,s*l*.82],[L*u+l*.98,s*l*.86]],W*.34*g*(1-u*.35),col)}};
const S=528,C=176,A=92; // lado, esquina y ancho del listón (el resto de la franja es adorno que cae sobre el lienzo)
const perfil=(c,x,y,L,girar)=>{}; const v=mk(S,S),c=v.getContext('2d');
// Listón: perfil con toro exterior, media caña y filo. t: 0 fuera, 1 dentro
const PR=[[0,'#4a2806'],[.05,'#a86f1a'],[.12,'#ffe795'],[.2,'#f3c451'],[.31,'#a4691a'],[.36,'#54300a'],[.42,'#7c4c12'],[.58,'#b57a20'],[.7,'#d79c33'],[.77,'#7a4a10'],[.8,'#4a2806'],[.84,'#d79c33'],[.9,'#fff0b0'],[.95,'#c48a28'],[1,'#4a2806']],PS=[[0,'#3a1e04'],[.05,'#7c4c12'],[.12,'#d79c33'],[.2,'#b57a20'],[.31,'#6e430f'],[.36,'#3a1e04'],[.42,'#d79c33'],[.58,'#b57a20'],[.7,'#7c4c12'],[.77,'#54300a'],[.8,'#3a1e04'],[.84,'#a4691a'],[.9,'#eec255'],[.95,'#8f5c14'],[1,'#3a1e04']];
const lado=(i)=>{c.save();c.translate(S/2,S/2);c.rotate(i*Math.PI/2);c.translate(-S/2,-S/2);c.beginPath();c.moveTo(0,0);c.lineTo(S,0);c.lineTo(S-A,A);c.lineTo(A,A);c.closePath();c.clip();const g=c.createLinearGradient(0,0,0,A);for(const[a,b]of(i===0||i===3?PR:PS))g.addColorStop(a,b);c.fillStyle=g;c.fillRect(0,0,S,A);c.restore()};for(let i=0;i<4;i++)lado(i);
// perlas del filo interior y rizos del centro de cada lado
for(let i=0;i<4;i++){c.save();c.translate(S/2,S/2);c.rotate(i*Math.PI/2);c.translate(-S/2,-S/2);
 for(let x=C+8;x<S-C;x+=16)talla(c,(c,col,g)=>D.circle(c,x,A*.905,5.4*g+.6,col),.4);
 for(let x=C+11;x<S-C;x+=22)talla(c,(c,col,g)=>D.ellipse(c,x,A*.19,8.6*g+.8,5.6*g+.6,col),.4); // gallones del borde de fuera
 for(const x0 of[C,C+88])for(const s of[1]){c.save();c.translate(x0+44,A*.56);talla(c,(c,col,g)=>{for(const k of[-1,1]){c.save();c.scale(k,1);c.translate(24,0);c.beginPath();K.ribbon(c,[[-26,9],[-16,13],[-3,13],...voluta(12,1.15,-1,Math.PI/2)],u=>(8-5*u)*g+.4);c.fillStyle=col;c.fill();K.blade(c,[[-2,-11],[8,-17],[20,-12]],6*g,col);c.restore()}for(const a of[-.62,0,.62]){c.save();c.rotate(a);K.blade(c,[[0,12],[0,-4],[0,-20]],8*g,col);c.restore()}},.62);c.restore()}
 c.restore()}
// esquinas: concha con hojas de acanto y volutas que siguen los dos lados
for(let i=0;i<4;i++){c.save();c.translate(S/2,S/2);c.rotate(i*Math.PI/2);c.translate(-S/2,-S/2);
 for(const e of[0,1]){c.save();if(e)c.transform(0,1,1,0,0,0);
  c.save();c.translate(66,52);c.rotate(-.05);talla(c,(c,col,g)=>hoja(c,col,g,104,46,4),1);c.restore();
  c.save();c.translate(104,86);talla(c,(c,col,g)=>{c.beginPath();K.ribbon(c,[[-34,-6],[-14,6],[6,17],...voluta(15,1.3,-1,Math.PI/2).map(([x,y])=>[x+20,y+4])],u=>(13-9*u)*g+.5);c.fillStyle=col;c.fill()},.8);c.restore();c.restore()}
 c.save();c.translate(50,50);c.rotate(-Math.PI/4);talla(c,(c,col,g)=>D.circle(c,0,0,44*(.72+.28*g),col),1);for(let j=-3;j<=3;j++){c.save();c.rotate(j*.42);talla(c,(c,col,g)=>K.form(c,col,[-3*g,20],[-15*g,-10,-13*g,-42,0,-46-4*g],[13*g,-42,15*g,-10,3*g,20]),.7);c.restore()}
 talla(c,(c,col,g)=>{D.circle(c,0,22,14*(.45+.55*g),col)},.8);c.restore();c.restore()}
// remate: concha entre dos volutas con hojas
const w=mk(620,230),d=w.getContext('2d');d.translate(310,150);
for(const k of[-1,1]){d.save();d.scale(k,1);d.save();d.translate(46,26);d.rotate(-.12);talla(d,(c,col,g)=>hoja(c,col,g,212,58,5),1);d.restore();
 d.save();d.translate(70,-6);talla(d,(c,col,g)=>{c.beginPath();K.ribbon(c,[[-40,34],[-6,36],[34,20],[62,4],...voluta(27,1.45,-1,Math.PI*.15).map(([x,y])=>[x+48,y-22])],u=>(24-17*u)*g+.6);c.fillStyle=col;c.fill()},1);d.restore();
 d.save();d.translate(34,-20);d.rotate(-1.05);talla(d,(c,col,g)=>hoja(c,col,g,84,34,3),.8);d.restore();d.restore()}
talla(d,(c,col,g)=>D.ellipse(c,0,0,60*(.75+.25*g),58*(.75+.25*g),col),1);for(let j=-4;j<=4;j++){d.save();d.translate(0,30);d.rotate(j*.36);talla(d,(c,col,g)=>K.form(c,col,[-4*g,0],[-20*g,-50,-18*g,-88,0,-94-4*g],[18*g,-88,20*g,-50,4*g,0]),.8);d.restore()}
talla(d,(c,col,g)=>D.ellipse(c,0,36,25*(.5+.5*g),19*(.5+.5*g),col),1);for(const k of[-1,1])talla(d,(c,col,g)=>D.circle(c,k*32,44,9*(.5+.5*g),col),.7);
// paño del telón, de lado a lado: pliegues, luz y fleco. Se estrecha al abrir, así que los pliegues se aprietan como en una tela.
const t=mk(560,700),e=t.getContext('2d'),R=D.rng(6);e.fillStyle='#7d0f22';e.fillRect(0,0,560,700);const n=8;for(let i=0;i<n;i++){const x=i*70,g=e.createLinearGradient(x,0,x+70,0);for(const[a,b]of[[0,'#4f0815'],[.14,'#8f1429'],[.36,'#c9253f'],[.48,'#ea5a70'],[.58,'#c9253f'],[.82,'#8f1429'],[1,'#4f0815']])g.addColorStop(a,b);e.fillStyle=g;e.fillRect(x,0,70.5,700);K.blade(e,[[x+50,0],[x+46+R()*9,340],[x+52,690]],9,'#7d0f22');K.blade(e,[[x+30,10],[x+27+R()*8,300],[x+31,640]],7,'#ff8b9b')}
{const g=e.createLinearGradient(0,0,0,700);g.addColorStop(0,'#2a030acc');g.addColorStop(.16,'#2a030a00');g.addColorStop(.8,'#2a030a00');g.addColorStop(1,'#2a030a88');e.fillStyle=g;e.fillRect(0,0,560,700)}
e.fillStyle='#8a5a14';e.fillRect(0,628,560,30);e.fillStyle='#ffcb45';e.fillRect(0,626,560,24);e.fillStyle='#fff0b0';e.fillRect(0,629,560,5);for(let x=0;x<560;x+=28){K.shape(e,[[x+14,632],[x+22,639],[x+14,646],[x+6,639]],'#c01f38')}e.clearRect(0,658,560,42);for(let i=0;i<50;i++)K.limb(e,[[i*11.3+3,648],[i*11.3+3,694]],10,4,['#ffcb45','#d99a2b','#ffe08a'][i%3]);
return [v,w,t].map(x=>x.toDataURL('image/webp',.9))});
const dir=process.env.HOME+'/goya/juego/prototipo-plataformas/assets/goya/';fs.mkdirSync(dir,{recursive:true});['marco','remate','telon'].forEach((n,i)=>fs.writeFileSync(dir+n+'.webp',Buffer.from(r[i].split(',')[1],'base64')));
await q.p.setContent(`<body style="margin:0;background:#3a4a6a">${r.map(d=>`<img src="${d}" style="margin:8px;max-width:640px">`).join('')}`);await q.p.setViewportSize({width:1300,height:1300});await q.p.waitForTimeout(150);await q.p.screenshot({path:'/tmp/marco.jpg',type:'jpeg',quality:90});await q.close()})();
