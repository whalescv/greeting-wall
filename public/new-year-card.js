// GW_NY_CARD_STUDIO_V2 — original artwork, canvas PNG export.
const W=1080, sans='Inter, Arial, sans-serif', display='Montserrat, Inter, Arial, sans-serif', signature='Allura, cursive';
export const cardDesigns={
 gold:{name:'White & Gold',ink:'#242927',accent:'#a17a31',title:'#203b32',swatch:'#bd944c'},
 emerald:{name:'Emerald Editorial',ink:'#24332d',accent:'#ad8949',title:'#164a3b',swatch:'#164a3b'},
 letter:{name:'The Personal Letter',ink:'#33332d',accent:'#a88b51',title:'#355344',swatch:'#8b9d80'},
 celebration:{name:'The Celebration',ink:'#282c2a',accent:'#b18a3c',title:'#134b42',swatch:'#d5795a'}
};
function wrap(c,text,width){const lines=[];for(const para of String(text??'').replace(/\r/g,'').split('\n')){let line='';for(const word of para.trim().split(/\s+/).filter(Boolean)){const trial=line?line+' '+word:word;if(c.measureText(trial).width<=width){line=trial;continue;}if(line)lines.push(line);line='';for(const ch of Array.from(word)){if(line&&c.measureText(line+ch).width>width){lines.push(line);line='';}line+=ch;}}lines.push(line);}return lines;}
function font(c,weight,size,face=sans){c.font=`${weight} ${size}px ${face}`;}
function text(c,str,x,y,size,weight,color,align='left',face=sans){font(c,weight,size,face);c.fillStyle=color;c.textAlign=align;c.fillText(str,x,y);}
function line(c,x1,y1,x2,y2,color,width=2){c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function star(c,x,y,r,color){c.fillStyle=color;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,d=i%2?r*.24:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}c.closePath();c.fill();}
function dot(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();}
function goldGradient(c,x1,y1,x2,y2){const g=c.createLinearGradient(x1,y1,x2,y2);for(const [p,v] of [[0,'#8e672b'],[.19,'#c59a49'],[.42,'#f6dfa1'],[.61,'#d0a65a'],[.83,'#a47b35'],[1,'#e2c687']])g.addColorStop(p,v);return g;}
function ribbon(c,x,y,mirror=1){c.save();c.translate(x,y);c.scale(mirror,1);c.fillStyle=goldGradient(c,0,0,245,220);c.beginPath();c.moveTo(-40,-18);c.bezierCurveTo(160,-5,180,135,96,157);c.bezierCurveTo(18,182,55,100,146,112);c.bezierCurveTo(206,120,245,185,230,237);c.bezierCurveTo(210,181,182,161,142,151);c.bezierCurveTo(89,138,79,184,121,170);c.bezierCurveTo(231,130,176,6,-40,14);c.closePath();c.fill();c.strokeStyle='#b48c4c88';c.lineWidth=1;c.stroke();c.restore();}
function leaf(c,x,y,angle,length,width,color){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(length*.26,-width,length*.78,-width,length,0);c.bezierCurveTo(length*.70,width*.55,length*.30,width*.7,0,0);c.fill();c.restore();}
function branch(c,x,y,angle,scale){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);c.strokeStyle='#a88b51';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(90,-16,192,8);c.stroke();for(let i=0;i<6;i++){const xx=20+i*27, yy=-5+Math.pow(i-2,2)*.65;leaf(c,xx,yy,-.85,49-i*3,13,i%2?'#91a188':'#b6bf9d');leaf(c,xx+5,yy,.8,41-i*2,12,i%2?'#c7b47d':'#788e79');}dot(c,195,8,4,'#a88b51');c.restore();}
function arch(c,x,y,r,color,width){c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.arc(x,y,r,0,Math.PI*2);c.stroke();}
function confetti(c,x,y,angle,color,w,h){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=color;c.fillRect(-w/2,-h/2,w,h);c.restore();}
function decor(c,H,key){
 const p=cardDesigns[key];c.fillStyle='#fff';c.fillRect(0,0,W,H);
 if(key==='gold'){
  c.strokeStyle='#e9dfc8';c.lineWidth=1.5;c.strokeRect(40,40,W-80,H-80);ribbon(c,-12,25);c.save();c.translate(W,H);c.rotate(Math.PI);c.scale(.58,.58);ribbon(c,-12,25);c.restore();
  [[230,95,15],[263,139,8],[82,254,11],[978,82,14],[1012,170,7],[925,H-91,14],[895,H-110,8],[1005,H-133,11],[106,H-82,14]].forEach(([x,y,r])=>star(c,x,y,r,'#c39a4e'));
 }else if(key==='emerald'){
  c.fillStyle='#164a3b';c.beginPath();c.moveTo(0,0);c.lineTo(250,0);c.bezierCurveTo(126,95,145,186,0,261);c.closePath();c.fill();
  c.fillStyle='#edf3ee';c.beginPath();c.moveTo(W,0);c.lineTo(W-162,0);c.bezierCurveTo(W-90,88,W-125,184,W,275);c.closePath();c.fill();
  arch(c,-80,46,258,'#b99757',3);arch(c,-80,46,275,'#dbc99b',1.5);arch(c,W+80,50,245,'#b99757',2);
  c.fillStyle='#164a3b';c.beginPath();c.moveTo(W,H);c.lineTo(W-210,H);c.bezierCurveTo(W-115,H-70,W-155,H-150,W,H-195);c.closePath();c.fill();arch(c,W+50,H+25,195,'#c6a469',3);
  line(c,49,299,49,H-96,'#d2e0d5',2);star(c,928,178,17,'#b99757');star(c,81,H-100,14,'#b99757');
 }else if(key==='letter'){
  c.strokeStyle='#dbdfd3';c.lineWidth=1.5;c.strokeRect(45,45,W-90,H-90);
  branch(c,38,180,-.82,1.22);branch(c,W-38,180,Math.PI+.82,1.22);branch(c,52,H-108,-.2,.88);branch(c,W-52,H-108,Math.PI+.2,.88);
  star(c,540,235,8,'#b49c65');dot(c,510,235,2.5,'#b49c65');dot(c,570,235,2.5,'#b49c65');
 }else{
  const colors=['#d5795a','#e7b75e','#2e7767','#8ab4a3','#b29dbf'];
  for(let i=0;i<24;i++){const side=i%2,x=side?W-42-(i*17%153):42+(i*17%153),y=20+(i*41%256),color=colors[i%colors.length];if(i%4===0)star(c,x,y,10+i%8,color);else if(i%3===0)dot(c,x,y,4+i%4,color);else confetti(c,x,y,i*.83,color,8,19+i%9);}
  for(let i=0;i<18;i++){const x=i%2?W-42-(i*29%152):42+(i*29%152),y=H-22-(i*19%122);if(i%3===0)star(c,x,y,10,colors[i%5]);else confetti(c,x,y,i*.75,colors[i%5],7,16);}
  c.strokeStyle='#e9e5dd';c.lineWidth=1.5;c.strokeRect(31,31,W-62,H-62);arch(c,0,100,122,'#d5795a',3);arch(c,W,94,124,'#e7b75e',3);
 }
}
let logoPromise;function logo(){if(!logoPromise){const im=new Image();im.src='/futa.webp';logoPromise=im.decode().then(()=>im).catch(e=>{logoPromise=null;throw e;});}return logoPromise;}
async function fonts(){if(!document.fonts)return;await Promise.race([Promise.allSettled([document.fonts.load('800 160px Montserrat'),document.fonts.load('700 45px Montserrat'),document.fonts.load('400 39px Inter'),document.fonts.load('600 31px Inter'),document.fonts.load('400 50px Allura')]),new Promise(r=>setTimeout(r,2200))]);}
export async function drawNewYearCard(canvas,g,design='gold'){
 const key=Object.hasOwn(cardDesigns,design)?design:'gold',p=cardDesigns[key];const [im]=await Promise.all([logo(),fonts()]);
 let c=canvas.getContext('2d');const left=111,bodyWidth=W-2*left;
 let bodySize=39;let lines;for(;bodySize>32;bodySize--){font(c,400,bodySize);lines=wrap(c,g.message,bodyWidth);if(lines.length*bodySize*1.42<=600)break;}font(c,400,bodySize);lines=wrap(c,g.message,bodyWidth);
 font(c,700,45,display);const to=wrap(c,g.recipient_name,bodyWidth);const signed=g.is_anonymous?'Someone who appreciates you':String(g.sender_name??'');font(c,600,31);const from=wrap(c,signed,bodyWidth);
 const recipientY=420,bodyY=recipientY+(to.length-1)*54+66,leading=bodySize*1.42,signatureY=bodyY+(lines.length-1)*leading+75;
 const H=Math.max(1200,Math.ceil(signatureY+from.length*41+163));canvas.width=W;canvas.height=H;c=canvas.getContext('2d');decor(c,H,key);
 const lw=235,lh=lw*im.naturalHeight/im.naturalWidth;c.drawImage(im,(W-lw)/2,62,lw,lh);
 text(c,'A  W O R D  F O R  T H E  N E W  Y E A R',W/2,166,17,600,p.accent,'center');
 if(key==='gold'){
  text(c,'Happy New Year',W/2,220,35,600,p.title,'center',display);font(c,800,149,display);c.textAlign='center';c.fillStyle=goldGradient(c,300,225,780,350);c.fillText('2027',W/2,347);line(c,414,365,666,365,'#d5bb7e',2);
 }else if(key==='emerald'){
  text(c,'HAPPY NEW YEAR',W/2,216,29,700,p.title,'center',display);font(c,800,149,display);c.textAlign='left';const a=c.measureText('20').width,b=c.measureText('27').width,x=(W-a-b)/2;c.fillStyle=p.title;c.fillText('20',x,349);c.fillStyle='#b99757';c.fillText('27',x+a,349);line(c,416,366,664,366,'#d7e2d9',2);
 }else if(key==='letter'){
  text(c,'Happy New Year',W/2,220,36,600,p.title,'center',display);text(c,'2027',W/2,343,137,700,p.title,'center',display);line(c,438,362,642,362,'#b6aa83',2);
 }else{
  text(c,'HAPPY NEW YEAR',W/2,220,31,700,p.title,'center',display);font(c,800,146,display);const colors=['#24695b','#d69b40','#ce775b','#24695b'];const digits=[...'2027'];const widths=digits.map(d=>c.measureText(d).width);let x=(W-widths.reduce((a,b)=>a+b,0))/2;c.textAlign='left';digits.forEach((d,i)=>{c.fillStyle=colors[i];c.fillText(d,x,347);x+=widths[i];});star(c,742,267,13,'#d69b40');
 }
 // All content is laid out before the canvas is sized; no truncation or footer collision.
 text(c,'T O',left,recipientY-48,17,700,p.accent);to.forEach((s,i)=>text(c,s,left,recipientY+i*54,45,700,p.title,'left',display));
 lines.forEach((s,i)=>text(c,s,left,bodyY+i*leading,bodySize,400,p.ink));
 line(c,left,signatureY-30,left+55,signatureY-30,p.accent,3);
 const hasScript=document.fonts?.check('400 50px Allura');text(c,'With love,',left,signatureY+8,hasScript?48:29,hasScript?400:600,p.accent,'left',hasScript?signature:sans);
 from.forEach((s,i)=>text(c,s,left,signatureY+52+i*41,31,600,p.title));
 line(c,300,H-82,780,H-82,'#e3e4de',1);text(c,'WORD SANCTUARY FUTA  /  THE GREETING WALL',W/2,H-49,17,600,p.title,'center');return canvas;
}
export function cardBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('Image generation failed.')),'image/png'));}
