// 奶奶的生日 | Skia 画布。坐标以 1000×1360 为准。以下笔迹全部自绘。
const {createCanvas,Path2D,ImageData}=require('@napi-rs/canvas'),fs=require('fs')
const final=process.argv.includes('--final'),S=final?3:1,W=S*1000,H=S*1360
const sheet=createCanvas(W,H),master=sheet.getContext('2d')
let page,ctx,layers=[],name='',sv='',lines=[],seed=12014
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const sin=Math.sin,cos=Math.cos,pi=Math.PI,rand=n=>(rnd()-.5)*2*n
const B='#55312b',I='#3f2926',red='#e64134',berry='#b12b2a',rust='#953526',rose='#f88070',shell='#fff4d9',white='#fffdf2',pink='#ffada0',gold='#ffb930',tan='#b96630',green='#34776a',jade='#6ba989',dark='#264f49',skin='#ffdbad',sh='#f3a17b',blush='#ff9072',milk='#fffae9',hair='#ddd6ce',ash='#a09898',steel='#686064'
const fmt=v=>Number(v.toFixed(2))
function layer(label){
 if(page){
  if(final)layers.push({name,canvas:page})
  master.drawImage(page,0,0)
  sv+='</g>\n'
 }
 if(!label)return
 name=label;page=createCanvas(W,H);ctx=page.getContext('2d');ctx.scale(S,S)
 ctx.lineCap='round';ctx.lineJoin='round';sv+='<g inkscape:groupmode="layer" inkscape:label="'+name+'">\n'
}
function place(x,y,deg,scale,f,sy=scale){
 ctx.save();ctx.translate(x,y);ctx.rotate(deg*pi/180);ctx.scale(scale,sy)
 sv+='<g transform="translate('+fmt(x)+' '+fmt(y)+') rotate('+fmt(deg)+') scale('+fmt(scale)+' '+fmt(sy)+')">\n';f();sv+='</g>\n';ctx.restore()
}
// 手绘笔的压感和分叉。采样手写曲线，笔锋沿法线逐渐提按。
function points(d){
 let toks=d.match(/[a-zA-Z]|-?\d*\.?\d+/g),a=0,x=0,y=0,op,p=[],n=()=>Number(toks[a++])
 while(a<toks.length){
  if(/[A-Za-z]/.test(toks[a]))op=toks[a++]
  if(op=='M'){x=n();y=n();p.push([x,y]);op='L';continue}
  if(op=='Z'){p.push(p[0]);break}
  if(!['L','Q','C'].includes(op))throw Error(d)
  let X=x,Y=y,u=n(),v=n(),l=u,m=v
  if(op=='C'){l=n();m=n()}
  if(op!='L'){x=n();y=n()}else{x=u;y=v}
  let L=Math.hypot(u-X,v-Y)+Math.hypot(u-l,v-m)+Math.hypot(l-x,m-y),steps=Math.ceil(L/2.35)
  for(let j=1;j<=steps;j++){
   let t=j/steps,r=1-t,b,c,h,e
   if(op=='C'){b=r*r*r;c=3*t*r*r;h=3*t*t*r;e=t*t*t}
   if(op=='Q'){b=r*r;c=2*r*t;h=0;e=t*t}
   if(op=='L'){b=r;c=0;h=0;e=t}
   p.push([b*X+c*u+h*l+e*x,b*Y+c*v+h*m+e*y])
  }
 }
 return p
}
function stroke(d,col=B,w=4,alpha=1,tip=.42){
 if(d.includes('|')){for(let part of d.split('|')) stroke(part,col,w,alpha,tip);return}
 if(d.indexOf('M',1)>0){for(let part of d.split('M').slice(1))stroke('M'+part,col,w,alpha,tip);return}
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=col
 let p=points(d),m=p.length-1;if(!m){ctx.restore();return}
 let f=rnd()*8,g=rnd()*7,h=rnd()*6,edge=Math.min(.83,.13*w+.08)
 let left=[],right=[]
 for(let j=0;j<=m;j++){
  const t=j/m,l=p[Math.max(0,j-1)],r=p[Math.min(m,j+1)],dx=r[0]-l[0],dy=r[1]-l[1],ds=Math.hypot(dx,dy)||1
  let n=edge*(sin(.137*j+f)*.74+sin(.38*j+h)*.36+rand(.26))
  let width=w*.5*(1+.11*sin(.25*j+g)+.065*sin(j*.43+f)+rand(.07))*(tip+(1-tip)*Math.pow(Math.max(0,sin(t*pi)),.57))
  let X=p[j][0]-n*dy/ds,Y=p[j][1]+n*dx/ds,tx=dy/ds*width,ty=-dx/ds*width
  left.push([X-tx,Y-ty]);right.push([X+tx,Y+ty])
 }
 let path=new Path2D();path.moveTo(...left[0])
 for(let pt of left.slice(1))path.lineTo(...pt)
 for(let pt of right.reverse())path.lineTo(...pt)
 path.closePath();ctx.fill(path)
 if(tip>.23)for(let pt of [p[0],p[m]]){ctx.beginPath();ctx.arc(...pt,w*.455*tip,0,pi*2);ctx.fill()}
 // 侧锋在纸上的细碎铅痕
 if(w>=2.8){
  ctx.globalAlpha=.28*alpha;ctx.strokeStyle=col;ctx.lineWidth=Math.min(.95,w*.17)
  for(let pts of [left,right]){
   ctx.beginPath();let j=0
   for(let [x,y] of pts){
    let tx=x+rand(.8)+.8*sin(f+j*.1),ty=y+rand(.8)+.8*cos(j*.18+h)
    if(!j||rnd()<.12)ctx.moveTo(tx,ty);else ctx.lineTo(tx,ty);j++
   }
   ctx.stroke()
  }
 }
 ctx.restore()
 sv+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+fmt(w)+'" stroke-linecap="round" stroke-linejoin="round" opacity="'+fmt(alpha)+'"/>\n'
 lines.push([name,d])
}
function paint(d,color,strokeColor=null,w=4,alpha=1){
 ctx.save();ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.fill(new Path2D(d));ctx.restore()
 sv+='<path d="'+d+'" fill="'+color+'" opacity="'+fmt(alpha)+'"/>\n'
 if(strokeColor)stroke(d,strokeColor,w,1,.82)
}
function oval(x,y,rx,ry,col,pen=null,w=4,alpha=1){
 let k=.5523*rx,m=.5523*ry
 paint('M'+[x-rx,y,'C',x-rx,y-m,x-k,y-ry,x,y-ry,'C',x+k,y-ry,x+rx,y-m,x+rx,y,'C',x+rx,y+m,x+k,y+ry,x,y+ry,'C',x-k,y+ry,x-rx,y+m,x-rx,y,'Z'].map(v=>typeof v=='number'?fmt(v):v).join(' '),col,pen,w,alpha)
}
function dot(x,y,r,c=B,a=1){oval(x,y,r,r,c,null,0,a)}
let gradId=0
function soft(x,y,rx,ry,c,a=.7){
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha=a
 let g=ctx.createRadialGradient(0,0,.06,0,0,1);g.addColorStop(0,c);g.addColorStop(.48,c+'a5');g.addColorStop(1,c+'00')
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 let id='g'+gradId++;sv+='<defs><radialGradient id="'+id+'"><stop offset="5%" stop-color="'+c+'"/><stop offset="48%" stop-color="'+c+'" stop-opacity=".65"/><stop offset="100%" stop-color="'+c+'" stop-opacity="0"/></radialGradient></defs><ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="url(#'+id+')" opacity="'+a+'"/>\n'
}
function hatch(x,y,xx,yy,dx,dy,n,col,w=1.8,a=.52){
 for(let j=0;j<n;j++){
 let i=j/n,X=x+(xx-x)*i+rand(1.9),Y=y+(yy-y)*i+rand(1.9),q=sin(i*pi)*.41+.74+rand(.17)
 stroke('M'+[X,Y,'Q',X+dx*.45*q+rand(2),Y+dy*.45*q+rand(1.8),X+dx*q,Y+dy*q].map(v=>typeof v=='number'?fmt(v):v).join(' '),col,w+rand(w*.3),a,.17)
 }
}
function petal(x,y,sz,c=red,ctr=gold,pen=null,ang=0){
 place(x,y,ang,sz,()=>{
 paint('M-8 -7 C-23 -34 6 -40 8 -15 C18 -37 44 -15 21 -3 Q16 -1 11 0 C40 3 21 34 6 15 Q3 11 1 8 C1 37 -30 30 -16 9 L-12 4 C-40 12 -38 -20 -15 -10 Z',c,pen,2.8)
 oval(-1,-1,6.5,6,ctr);dot(1,-3,1.8,white)
 })
}
function heart(x,y,s,c=red,deg=0,pen=null){
 place(x,y,deg,s,()=>{paint('M0 26 C-4 21 -30 6 -29 -9 Q-29 -25 -15 -23 Q-5 -23 0 -11 C9 -35 34 -20 28 -4 Q24 9 0 26Z',c,pen,2.7);stroke('M-22 -7 Q-20 -17 -13 -17',milk,3,.9)})
}
function spark(x,y,s,c=gold){
 place(x,y,0,s,()=>paint('M-1 -27 Q3 -4 19 -2 Q4 2 1 25 Q-3 3 -19 1 Q-3 -4 -1 -27Z',c))
}
function draw(){
paper()
party()
jumper()
portrait()
face()
palms()
table()
cake()
words()
layer(null)
}


function portrait(X=500,Y=563,T=5,Z=1){
 layer('04  银发与发髻')
 place(X,Y,T,Z,()=>{
 paint('M39 -218 C22 -251 44 -288 76 -300 C104 -333 183 -325 207 -278 C238 -261 237 -202 205 -177 Q197 -156 169 -147Z','#c8c2bd',B,5)
 paint('M57 -235 C68 -277 125 -260 162 -307 C153 -298 165 -279 158 -273 Q141 -242 99 -229Z',white)
 stroke('M59 -274 Q96 -322 156 -302 M69 -254 Q133 -311 190 -278 M157 -300 Q217 -264 186 -219 M191 -286 Q230 -251 207 -215 M102 -321 Q125 -343 157 -327',steel,3.2)
 paint('M-232 74 C-280 64 -297 16 -276 -17 C-316 -75 -273 -157 -240 -174 C-217 -235 -139 -266 -85 -254 C-54 -277 27 -278 59 -253 C135 -262 213 -215 229 -160 C278 -141 301 -44 265 -6 C281 37 263 81 229 93 Q196 166 82 148 L-152 164 Q-232 149 -232 74Z',hair,B,6.4)
 paint('M-248 -134 Q-246 -190 -187 -217 Q-215 -182 -202 -150 Q-196 -138 -233 -114Z M-197 -214 Q-162 -247 -105 -237 Q-147 -222 -168 -177Z M-95 -239 C-56 -253 -6 -270 44 -246 Q-8 -249 -52 -215Z M64 -236 Q152 -234 192 -187 Q136 -217 93 -197Z M199 -164 Q254 -138 259 -92 Q236 -125 200 -126Z',milk)
 paint('M-275 -18 Q-273 -73 -248 -79 Q-259 -42 -230 -40 Q-151 -66 -128 -103 L-177 54 L-233 71 Q-267 59 -275 -18Z M247 -85 Q282 -73 263 -8 Q281 62 206 113 L177 -93 Q214 -65 247 -85Z',ash)
 stroke('M-154 -245 Q-245 -233 -253 -150 M-243 -175 Q-282 -171 -292 -110 M-267 -67 C-266 -151 -119 -177 -65 -240 M-231 -139 Q-200 -154 -163 -179 M-76 -251 Q-51 -263 -16 -256 M-63 -255 Q11 -301 56 -254 M74 -246 Q124 -251 150 -230 M104 -226 Q170 -207 207 -164 M229 -158 Q280 -143 287 -80 M268 -23 Q286 -4 275 45 M-269 -8 Q-307 39 -258 71',steel,2.9,.92,.12)
 stroke('M-257 -117 Q-244 -161 -174 -195 M-237 -156 Q-218 -187 -155 -216 M-97 -236 Q-160 -218 -188 -184 M-15 -244 Q-82 -208 -96 -184 M41 -240 Q95 -230 154 -177 M143 -211 Q205 -189 237 -123 M226 -144 Q268 -108 263 -62',ash,4.5)
 hatch(-237,-138,-218,-172,47,-34,8,white,3,.93)
 hatch(140,-182,174,-192,33,31,7,white,3,.93)
 // 暖色的耳朵和一对白珍珠耳钉
 for(let side of [-1,1])place(219*side,52,0,side,()=>{
  paint('M-8 -42 C18 -73 54 -44 52 -9 Q49 39 21 50 C2 66 -27 36 -8 -42Z',skin,B,5)
  paint('M4 -12 Q23 -52 38 -18 Q39 0 25 11 Q21 35 6 19Z',sh)
  stroke('M7 0 Q24 -45 37 -14 M19 21 Q35 5 15 -8',tan,3.3)
  dot(25,40,12,B);dot(25,40,9.4,shell);dot(23,36,4.5,white)
 },1)
 
 // 脸的外轮廓，一面颊微微鼓起
 paint('M-218 -48 Q-215 -156 -95 -197 C18 -236 149 -166 197 -87 Q216 -48 218 -2 C217 27 243 38 235 94 C229 148 182 196 108 215 Q68 226 35 226 Q12 234 -27 229 C-122 226 -210 176 -230 107 Q-247 68 -224 21 Q-217 2 -218 -48Z',skin,B,6.5)
 paint('M-221 29 Q-211 -3 -218 -54 Q-188 -165 -65 -173 Q-134 -89 -200 -75 Q-197 -29 -221 29Z M-231 78 Q-214 161 -110 200 Q-21 235 73 215 C157 202 210 155 233 92 Q217 188 106 212 Q62 226 35 223 Q-33 242 -123 204 Q-226 159 -231 78Z','#f4b082')
 soft(12,-60,180,105,'#fff1c7',.83);soft(-8,169,90,52,'#ffedbd',.72)
 // 刘海
 paint('M-234 -124 C-172 -161 -87 -212 -53 -220 Q45 -246 135 -191 Q215 -152 230 -74 L218 -23 C211 -55 187 -59 160 -63 C116 -69 62 -107 50 -144 C12 -97 -37 -93 -66 -101 Q-115 -52 -177 -59 Q-199 -39 -218 -9Z',hair)
 paint('M-206 -59 Q-125 -77 -91 -124 Q-105 -103 -110 -96 Q-41 -107 30 -178 Q-8 -120 -65 -101 Q-123 -52 -175 -58 Q-201 -36 -218 -12Z M61 -161 C93 -115 142 -95 175 -93 Q144 -105 162 -100 Q185 -82 214 -85 L218 -28 Q201 -62 158 -63 Q80 -77 61 -161Z','#c1bdbd')
 stroke('M-219 -12 Q-201 -39 -177 -59 Q-113 -52 -66 -101 Q2 -89 50 -144 C65 -106 117 -68 157 -64 Q210 -55 218 -15',B,5.7,.99,.52)
 stroke('M-235 -41 Q-204 -71 -157 -84 Q-99 -104 -75 -151 M-128 -77 Q-74 -98 -62 -124 M-89 -116 Q-29 -134 4 -188 M-67 -101 Q-5 -119 20 -163 M-46 -113 Q29 -118 37 -199 M51 -144 Q56 -158 53 -171 M69 -179 Q96 -119 148 -108 M139 -139 Q190 -96 216 -102 M122 -98 Q176 -65 205 -77 M179 -52 Q207 -45 208 -17',steel,3.4,1,.12)
 stroke('M-203 -103 Q-158 -119 -135 -143 M-125 -151 Q-73 -175 -38 -224 M-72 -177 Q-37 -201 -24 -226 M-57 -154 Q4 -195 4 -221 M82 -222 Q110 -181 139 -174 M97 -187 Q126 -147 177 -137 M160 -156 Q187 -129 207 -125',white,6,.83,.08)
 stroke('M-196 -47 Q-222 -49 -231 -21 M-205 -43 Q-192 -63 -162 -69 M-65 -99 Q-100 -54 -144 -47 M56 -131 Q74 -96 102 -85 M-10 -198 Q-20 -170 -60 -146 M184 -225 Q220 -211 230 -179 M-269 -74 Q-291 -106 -279 -138',B,2.1,.86,.12)
 place(228,-119,15,1,()=>{
 paint('M-13 2 Q-36 -26 -31 -49 Q1 -40 3 -6 M15 4 Q49 -15 59 -2 Q44 22 13 18Z',green,dark,3.4)
 petal(3,-4,1.42,red,gold,rust,4)
 stroke('M1 -30 L4 -16 M-26 -9 L-11 -4 M-13 14 L-5 5 M11 15 L8 6 M24 -13 L13 -9',pink,3.5)
 dot(-1,-5,4.3,milk);dot(5,-7,3.1,gold)
 })
 })
}
function face(X=500,Y=563,T=5,Z=1){
 layer('05  弯弯的眉眼与笑脸')
 place(X,Y,T,Z,()=>{
 soft(-144,97,87,66,'#ff694c',.9);soft(139,96,92,65,'#ff6e54',.92)
 soft(-3,61,49,37,'#ff8c5a',.74)
 stroke('M-141 -27 C-120 -53 -93 -51 -70 -39 M66 -40 Q102 -67 136 -34',steel,10,.99,.25)
 stroke('M-138 -39 Q-110 -62 -76 -48 M78 -56 Q106 -66 125 -50',B,2,.8,.15)
 stroke('M-43 -57 Q-17 -50 23 -59 M-29 -45 Q-7 -40 8 -46','#d88757',2.2,.64,.12)
 // 眼睛、眼角笑纹
 stroke('M-131 44 Q-104 7 -65 37 M63 36 Q95 5 132 41',I,10.5,1,.46)
 stroke('M-142 39 Q-135 46 -126 42 M125 40 Q136 43 140 37',I,4.1,1,.33)
 stroke('M-150 52 L-164 56 M-145 58 L-153 65 M-121 54 Q-102 67 -80 54 M85 52 Q104 66 121 52 M142 55 L153 62 M149 48 L163 52','#a45335',3,.92,.15)
 stroke('M-174 10 L-226 -9 M174 10 L226 -10 M-36 29 Q0 5 36 28',B,7)
 for(let [x,y,t] of [[-105,34,-6],[104,32,4]])place(x,y,t,.865,()=>{
 paint('M-81 -14 C-74 -63 -39 -71 3 -70 C47 -70 83 -52 80 -2 C80 42 53 69 0 68 C-48 67 -86 35 -81 -14Z','#fff9ed',B,5.1,.118)
 stroke('M-73 -27 Q-61 -57 -28 -61 M76 -14 Q79 11 69 28','#bc753b',2.3,.88)
 stroke('M-53 -20 L-33 -46 M-44 -13 L-28 -36',white,5,.88,.66)
 })
 stroke('M-12 50 Q-29 67 -12 73 Q-1 78 11 70',rust,4.6,1,.46)
 oval(-5,56,6.8,3.5,white)
 hatch(-173,103,-120,111,10,-16,6,'#da553b',3,.67)
 hatch(112,105,167,97,10,-14,6,'#da553b',3,.67)
 dot(-154,91,3.9,milk);dot(154,86,3.9,milk);dot(143,89,2.3,milk)
 stroke('M-80 85 Q-96 90 -97 110 M79 84 Q96 88 100 108','#bb6548',3.8,.94,.19)
 if(Z<1){stroke('M-59 111 Q-5 163 61 112',B,8);stroke('M-17 149 Q-2 155 12 149',tan,3);return}
 // 笑时露一点牙齿
 paint('M-70 100 Q-17 123 65 96 C54 136 30 166 1 166 C-40 168 -60 135 -70 100Z','#7c3430',B,4)
 paint('M-41 140 Q-7 116 34 146 Q5 181 -33 149Z','#f47665')
 paint('M-66 102 Q-7 122 62 99 L53 115 Q2 134 -57 118Z',white)
 stroke('M-71 100 Q-17 123 65 96 M-74 105 Q-76 98 -68 95 M62 92 Q73 94 69 101 M-69 101 Q-49 167 1 166 Q47 167 66 97',B,5.3)
 stroke('M-23 181 Q-7 189 14 181','#c87653',3,.88,.15)
 })
}
function jumper(){
 layer('03  松绿色毛衣和花边领')
 paint('M151 1055 Q129 971 166 869 C191 783 252 740 358 732 Q502 709 652 738 C787 752 854 839 854 1014 L839 1103 L153 1105Z','#439486',B,6.2)
 paint('M251 1041 Q307 994 312 945 Q368 964 410 903 Q471 861 503 877 Q578 937 735 998 L730 1075 L226 1079Z',green)
 paint('M367 736 Q499 693 642 741 C665 793 608 865 525 857 Q505 854 500 837 Q490 855 465 859 C401 861 338 791 367 736Z',milk,B,4.2)
 paint('M422 748 Q491 706 575 753 Q560 802 500 829 Q441 796 422 748Z',sh,B,4.6)
 stroke('M387 793 Q433 851 480 843 M525 842 Q581 853 609 799',tan,2.6)
 stroke('M490 891 L486 1042 M513 874 Q517 920 512 1020',dark,3.3)
 dot(501,881,8,shell);dot(501,881,3,tan)
 stroke('M400 968 Q394 945 411 923 M576 897 Q603 929 594 946 M336 930 Q362 915 370 886',dark,4.3)
 for(let k=0;k<6;k++)hatch(369+k*47,874,360+k*47,979,-7,17,7,'#85c2a1',2,.45)
}

function palms(){
 layer('06  双手托腮')
 // 左手从身侧向上托住脸颊，右手腕稍低
 for(let [x,y,t,side] of [[305,659,-5,1],[677,691,4,-1]])place(x,y,t,side,()=>{
 paint('M-26 172 Q-31 136 -49 104 C-72 77 -78 33 -74 6 Q-72 -10 -61 -8 Q-55 -9 -52 2 Q-60 -31 -48 -33 Q-35 -37 -29 -13 Q-33 -39 -20 -41 C-4 -44 -1 -16 3 -6 C1 -25 20 -33 27 -9 Q41 51 69 68 C86 78 86 99 68 121 Q56 142 62 175Z',skin,B,5.8)
 paint('M-67 14 Q-54 89 -25 103 Q-16 117 -7 137 L-17 144 Q-27 121 -47 101 Q-72 67 -67 14Z M20 -8 Q42 58 62 66 Q85 84 67 113 Q55 80 39 76 Q21 50 20 -8Z','#f9b083')
 stroke('M-52 2 Q-48 24 -37 45 M-29 -13 Q-23 21 -11 31 M3 -8 Q10 20 19 31',B,4.1,.97,.22)
 stroke('M-43 9 L-35 6 M-19 -2 L-11 -6 M-15 3 L-9 0 M11 -1 L18 -4 M-12 104 Q5 111 24 107',tan,2.3,.73,.22)
 soft(3,58,53,41,sh,.61)
 hatch(-28,67,11,62,7,-12,5,tan,1.5,.5)
 // 袖口
 paint('M-63 150 Q-24 112 63 116 Q82 123 89 172 L-38 203 Q-65 171 -63 150Z','#a8d0ae',B,5.3)
 stroke('M-48 148 L-33 188 M-29 142 L-18 177 M-10 135 L3 170 M10 131 L22 172 M29 127 L41 169 M47 126 L58 168 M64 128 L73 161',green,3.6,1,.33)
 paint('M-50 184 C-16 167 35 143 83 154 C112 159 113 184 114 201 Q137 250 131 302 C158 373 119 427 53 432 Q-31 441 -85 392 Q-133 345 -111 293 C-119 261 -85 219 -75 204 Q-68 190 -50 184Z','#4a9d8a',B,6)
 paint('M75 167 Q107 165 105 213 Q126 239 124 300 L74 304 Q89 276 83 252 Q100 231 75 167Z',green)
 stroke('M-95 266 Q-83 230 -56 210 M98 204 Q93 182 78 177 M-58 194 Q-35 179 -15 176 M-77 303 Q-95 318 -86 341',dark,3.3,.9,.13)
 stroke('M-56 204 Q-45 187 -1 178 M-79 250 Q-73 234 -56 221','#99d0af',4.2)
 for(let [x,y,r] of [[-32,222,1],[51,201,.81],[2,287,1.12],[-55,336,.77],[69,294,.96],[7,378,.85]]){
  place(x,y,-13,r,()=>{
   stroke('M-3 16 Q-2 28 -16 37',dark,3)
   paint('M-7 27 Q-3 10 13 19 Q11 27 -7 27 M-9 30 Q-23 31 -27 16 Q-14 11 -9 30',dark)
   petal(0,3,.56,shell,gold,null,18)
  })
 }
 },1)
}

function table(){
 layer('07  桌布和小礼物')
 paint('M0 1049 Q300 1058 1000 1051 L1000 1202 Q420 1218 0 1207Z','#ffdeb0')
 for(let x=0;x<=1000;x+=49)stroke('M'+x+' 1053 L'+(x-42)+' 1207','#ffa171',19,.46,.97)
 stroke('M2 1096 L998 1091 M2 1151 L998 1150',rose,19,.43,1)
 stroke('M0 1049 Q300 1058 1000 1051',B,4.8)
 function gift(x,y,r,s,c,rib){place(x,y,r,s,()=>{
 paint('M-79 -113 L76 -113 L75 48 Q3 57 -76 48Z',c,B,5)
 paint('M-88 -122 L85 -127 L88 -85 L-89 -78Z',c,B,4.8)
 for(let i of [-53,47])for(let j of [-101,-59,-17,24])dot(i+rand(11),j,6,milk)
 paint('M-18 -120 L13 -122 L17 49 L-15 52Z',rib,B,3.5)
 paint('M-5 -125 Q-85 -123 -79 -168 Q-55 -201 0 -137 Q37 -204 66 -177 C100 -140 31 -117 -5 -125Z',rib,B,5)
 stroke('M-55 -155 Q-35 -157 -10 -132 M47 -160 L11 -139',B,3)
 oval(-2,-131,18,15,rib,B,4)
 })}
 gift(130,1090,-8,1.05,gold,red);gift(868,1096,6,1,red,'#ffb6a2')
}
function strawberry(x,y,s,r){
 place(x,y,r,s,()=>{
 paint('M-36 -16 C-32 -43 27 -42 36 -16 C42 2 18 41 -2 43 Q-27 42 -36 -16Z',red,B,4)
 paint('M32 -14 Q29 24 -6 37 Q12 47 32 2Z',berry)
 stroke('M-26 0 Q-30 -12 -20 -17',pink,6)
 for(let [x,y] of [[-17,10],[-5,26],[8,12],[19,-4],[1,-10]])oval(x,y,2.6,3.8,shell)
 paint('M-6 -32 Q-18 -38 -31 -34 L-15 -26 L-26 -17 Q-10 -17 -3 -24 Q4 -11 13 -13 L8 -25 L29 -23 Q25 -35 5 -34 L1 -45Z',jade,dark,3)
 })
}
const wax=[[411,907,-7,'#fb715e'],[501,883,0,'#f8ae1b'],[594,907,6,'#79ad97']]
function cake(){
 layer('08  草莓奶油蛋糕')
 oval(502,1142,354,54,'#d27645',null,0,.38)
 oval(498,1131,318,59,'#9ecfc1',B,5.6)
 oval(497,1123,318,55,milk,B,4.8)
 oval(498,1124,278,39,'#fdd393')
 paint('M248 1012 Q242 997 250 985 Q524 929 750 985 L750 1114 C716 1175 286 1170 251 1116Z','#f9af62',B,5.3)
 paint('M252 1044 C342 1081 650 1082 747 1047 L748 1092 Q493 1154 253 1092Z',milk)
 stroke('M253 1071 C368 1112 625 1112 747 1070',rose,12)
 paint('M245 984 C252 918 730 912 752 979 C790 1063 710 1068 701 1026 Q675 1031 660 1032 C658 1091 600 1088 601 1037 L530 1043 C523 1124 452 1101 461 1042 L400 1040 C399 1082 337 1083 336 1031 L300 1023 C279 1085 214 1043 245 984Z',white,B,5.4)
 stroke('M259 995 Q323 1027 476 1027 M521 1028 Q647 1026 732 993','#edb48b',4.5)
 for(let [x,y] of [[278,1105],[332,1123],[389,1132],[445,1138],[502,1139],[559,1136],[619,1130],[677,1121],[725,1107]]){oval(x,y,23,15,shell,tan,2.6);stroke('M'+(x-14)+' '+y+'Q'+' '+(x-11)+' '+(y-9)+' '+(x-1)+' '+(y-10),white,4)}
 layer('09  三支蜡烛与水果')
 for(let [x,y,r,c] of wax)place(x,y,r,1,()=>{
 paint('M-12 0 Q0 -4 12 0 L12 94 Q1 100 -12 94Z',c,B,3.9)
 stroke('M-11 26 L11 10 M-11 54 L11 38 M-11 82 L11 66',milk,9,.98,1)
 stroke('M0 -1 L-1 -14',B,4.4)
 })
 strawberry(314,953,.99,-119);strawberry(689,948,.99,125)
 strawberry(355,981,.94,-126);strawberry(643,975,.91,135)
 heart(466,993,.45,rose,-14);heart(539,991,.33,red,11)
 layer('10  烛光')
 if(!process.argv.includes('--bare'))for(let [x,y,r] of wax) place(x,y,r,1,()=>{
 soft(1,-30,81,83,'#ffd34b',.78)
 paint('M0 -12 Q-38 -20 -2 -73 C-1 -52 23 -44 18 -26 Q15 -14 0 -12Z',gold,'#db6019',3.2)
 paint('M1 -13 Q-17 -14 -3 -45 Q14 -25 1 -13Z',white)
 })
}
const glyph={
 一:'M5 54 Q54 48 94 49',
 碗:'M6 20 L37 16 M26 19 Q18 48 4 59 M14 50 L14 84 M16 48 L33 46 L32 77 L15 78 M57 6 L65 15 M44 17 L41 31 M46 20 L95 18 L90 29 M53 35 Q51 54 38 69 M51 46 L64 43 Q60 73 38 93 M45 60 L54 68 M72 39 L91 37 L88 68 L81 64 M72 38 L71 84 Q74 91 92 87 L95 77',
 面:'M7 13 L94 10 M52 13 L44 28 M14 31 L14 94 M16 32 L87 28 L87 91 M36 31 L36 88 M64 31 L63 87 M38 49 L63 48 M37 68 L63 66 M15 90 L86 86',
 有:'M7 24 L92 19 M48 5 Q28 40 5 58 M36 38 Q36 75 26 93 M37 39 L78 35 L78 93 L64 87 M36 56 L76 53 M34 73 L76 70',
 许:'M15 10 L25 23 M7 42 L24 39 L23 85 L41 70 M57 6 Q53 26 39 40 M49 26 L89 23 M36 54 L95 51 M66 26 L66 92',
 个:'M48 6 Q32 37 5 49 M49 10 Q75 39 94 45 M51 41 L50 94',
 愿:'M14 15 L90 10 M16 15 Q19 62 6 88 M52 14 L45 24 M32 26 L33 53 M34 26 L79 22 L78 52 M33 39 L77 36 M33 52 L78 49 M56 52 L56 69 L49 66 M39 57 L29 67 M73 54 L84 63 M25 74 L16 88 M37 75 Q37 96 74 90 L78 82 M53 76 L61 82 M84 71 L94 81',
 我:'M43 8 L15 19 M5 40 L92 33 M33 17 L34 91 L18 84 M9 72 L49 52 M56 6 Q58 68 90 90 L95 74 M82 45 Q73 67 48 83 M74 10 L84 21',
 爱:'M78 6 L22 13 M23 21 L29 29 M44 18 L49 26 M79 14 L68 28 M13 33 L8 48 M14 35 L92 31 L88 43 M21 51 L86 47 M43 40 Q36 78 8 91 M43 62 L76 59 Q68 80 35 94 M43 64 Q57 84 93 92',
 喜:'M12 14 L88 11 M51 4 L50 24 M22 26 L80 24 M26 35 L27 48 L75 46 L76 33 L28 35 M32 51 L39 62 M69 50 L62 61 M6 64 L94 61 M22 74 L23 94 M25 75 L78 72 L77 93 M24 90 L76 89',
 奶:'M26 9 Q19 41 9 62 Q26 70 43 84 M5 41 Q25 39 42 34 Q39 75 10 94 M47 19 Q66 16 81 17 L68 45 L93 40 Q93 78 82 93 L68 86 M58 22 Q57 76 36 94',
 生:'M28 16 Q22 37 8 50 M24 38 Q56 35 87 31 M50 8 Q52 42 51 87 M22 62 Q45 58 79 57 M7 90 Q43 85 93 87',
 日:'M18 14 Q16 50 19 93 M20 17 Q46 12 78 12 Q83 44 80 91 M20 53 L77 49 M22 87 L80 85',
 快:'M10 35 Q11 47 6 57 M24 8 L23 94 M34 33 L40 44 M44 28 L83 25 L81 54 M35 57 Q63 55 96 54 M62 8 C62 50 65 74 39 93 M65 58 Q76 80 94 91',
 乐:'M77 8 Q49 19 21 21 M21 22 L14 48 Q36 44 88 41 M52 28 L51 92 L36 85 M26 63 Q17 76 6 83 M72 62 Q85 70 93 81',
 岁:'M17 14 L16 34 L84 31 L85 12 M50 5 L49 29 M43 38 Q31 57 8 65 M39 48 L81 45 Q64 86 13 95 M32 63 Q39 66 47 74',
 平:'M14 16 L88 12 M51 16 L50 95 M20 31 L30 45 M80 26 L69 42 M6 58 Q43 55 95 55',
 安:'M43 6 L53 15 M13 22 L8 40 M15 26 Q49 22 91 21 L84 36 M46 33 Q36 51 27 66 Q53 73 85 92 M71 47 Q64 86 14 94 M5 51 L96 47',
 天:'M21 17 Q52 16 82 13 M7 48 Q49 44 93 43 M50 18 Q54 75 9 93 M52 47 Q64 79 93 90',
 开:'M16 16 L85 13 M6 49 L94 45 M34 18 Q38 78 14 92 M69 15 L69 95',
 心:'M16 41 Q15 61 6 70 M33 32 C30 78 32 90 65 86 Q76 85 79 71 M43 11 L62 30 M77 35 L94 56',
 长:'M79 10 Q68 24 48 34 M6 49 L94 44 M31 7 L30 92 L57 78 M52 49 Q67 76 93 87',
 寿:'M16 18 L84 14 M22 32 L77 29 M8 49 L92 45 M46 5 Q43 54 6 79 M30 66 L92 62 M70 49 L70 94 L54 90 M31 75 L43 85',
 花:'M6 21 L93 16 M31 5 L33 32 M68 4 L63 30 M36 37 Q24 57 6 68 M24 53 L23 93 M54 36 Q51 83 58 88 Q72 94 87 88 L93 73 M83 42 L41 73',
 常:'M22 9 L29 19 M50 5 L50 22 M80 6 L72 17 M11 25 L8 40 M14 27 L91 23 L87 37 M30 37 L32 53 L69 51 L71 35 L33 38 M18 65 L18 86 M19 67 L83 63 L82 85 L72 82 M51 54 L50 96',
 陪:'M11 94 L11 12 L33 9 L23 37 Q46 70 21 69 M56 6 L64 16 M40 24 L87 21 M49 31 L55 46 M78 29 L69 47 M36 50 L95 47 M44 63 L46 92 M46 65 L85 61 L84 90 M46 88 L84 86',
 您:'M25 6 Q15 22 5 30 M16 21 L16 53 M48 5 L32 27 M43 17 L90 14 L84 26 M62 23 L60 54 L49 50 M44 32 L33 46 M74 31 L87 43 M17 67 L8 83 M32 64 Q26 98 72 88 L78 78 M47 61 L57 73 M79 60 L93 72',
 看:'M79 6 Q55 13 18 14 M17 27 L81 24 M6 41 L94 38 M45 13 Q37 47 5 68 M29 51 L29 94 M32 52 L78 49 L77 93 M30 65 L76 63 M31 78 L76 75 M31 90 L76 88',
 海:'M9 9 L22 19 M6 37 L19 45 M7 89 L23 66 M49 5 L29 31 M42 19 L91 16 M44 34 L34 78 L93 75 M45 34 L83 31 Q81 81 73 94 L60 90 M28 57 L96 54 M55 40 L64 48 M53 61 L60 69'
}
function penWord(ch,x,y,scale,deg,c=red,w=10){
 place(x,y,deg,scale,()=>{stroke(glyph[ch],c,w,1,.88);stroke(glyph[ch],c,w*.84,.62,.89)})
}
function lettering(){
 penWord('奶',49,125,1.29,-12);penWord('奶',191,85,1.29,-6)
 stroke('M351 163 Q356 181 336 199',red,18,.99,.54)
 penWord('生',366,59,1.29,-4);penWord('日',507,51,1.22,2)
 penWord('快',647,54,1.25,6);penWord('乐',792,81,1.28,10)
 stroke('M948 139 Q938 172 922 210',red,17,1,.81);dot(914,234,10.4,red)
}
function words(){
 layer('11  亲笔祝福')
 lettering()
 heart(509,1255,.55,red,7)
 ;[...'岁岁平安天天开心'].forEach((k,i)=>penWord(k,108+i*90+(i>3?69:0),1220+[7,2,1,4,-3,4,2,-1][i],.76,[-5,3,-2,3,-4,2,-4,4][i],B,8.6))
 stroke('M70 1249 L44 1234 M67 1268 L41 1276 M929 1243 L957 1228 M930 1261 L956 1271',red,6)
}
function paper(c='#fff6dc'){
 layer('01  纸');paint('M0 0L1000 0L1000 1360L0 1360Z',c)
}
function balloon(x,y,s,t,c,edge){
 place(x,y,t,s,()=>{
 stroke('M0 110 C60 195 -72 188 -8 218 C24 231 43 193 -10 213 C-96 246 43 313 0 400',edge,4.2)
 paint('M0 109 L13 126 L-8 129Z',c,edge,3.7)
 paint('M0 113 C-53 97 -103 16 -80 -58 C-57 -135 64 -132 82 -43 C96 36 46 102 0 113Z',c,edge,5)
 stroke('M-54 -42 Q-48 -67 -23 -76',milk,10)
 dot(-60,-23,5,milk)
 stroke('M-12 98 Q19 91 42 54',edge,4,.5)
 })
}
function party(){
 layer('02  彩带和气球')
 balloon(88,480,1.17,-10,'#ff9c93','#d75143')
 balloon(892,416,1.11,12,'#ffcd54','#d47828')
 heart(186,312,.79,red,-24);heart(407,244,.7,red,14);heart(865,639,.7,red,8)
 heart(72,785,.61,rose,-14);heart(953,764,.67,rose,18)
 spark(219,383,1.1);spark(492,228,.74)
 spark(71,655,1.2);spark(812,703,1.1);spark(145,833,.8)
 stroke('M30 257 Q109 285 67 308 Q40 325 39 301 Q35 275 118 332 M975 566 Q927 576 941 613 Q965 634 963 600 Q950 582 921 671',red,6.5)
 stroke('M182 603 L191 579 M287 241 L275 220 M800 245 L789 266 M846 233 L858 254 M76 854 L58 837 M918 845 L929 820',green,9)
 petal(186,697,.74,red,gold);petal(912,717,.65,gold,red)
 for(let [x,y] of [[347,267],[20,356],[159,253],[956,251],[45,726],[946,889],[111,705],[872,771],[859,576],[172,526],[212,287],[354,238],[788,319],[93,883]])dot(x,y,5.3,rnd()<.5?gold:rose)
}
function paperTooth(canvas){
 let ct=canvas.getContext('2d'),buf=ct.getImageData(0,0,W,H),a=buf.data
 const noise=(step)=>{
  let n=Math.ceil(W/step)+2,m=Math.ceil(H/step)+2,b=Float32Array.from({length:n*m},()=>rand(1))
  return (x,y)=>{
   let u=x/step,v=y/step,k=(u|0)+(v|0)*n
   u-=u|0;v-=v|0
   return (b[k]*(1-u)+b[k+1]*u)*(1-v)+(b[k+n]*(1-u)+b[k+n+1]*u)*v
  }
 }
 let coarse=noise(19*S),mid=noise(4*S),fine=noise(.82*S),dr=noise(2.1*S),orig=new Uint8ClampedArray(a)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  let i=(y*W+x)*4,t=fine(x,y),n=mid(x,y),p=coarse(x,y)
  let dx=Math.round(S*(t*.47+n*.48+rand(.21))),dy=Math.round(S*(dr(x,y)*.63+rand(.36)))
  let j=(x+dx<0||x+dx>=W||y+dy<0||y+dy>=H)?i:i+(dx+dy*W)*4
  let v=(rand(8)+rand(6)+t*11+n*5+p*4),dry=Math.max(0,(t*1.24+rnd()*.76+rand(.35)-1.19))*.44
  for(let k=0;k<3;k++)a[i+k]=orig[j+k]*(1-dry)+dry*(k===2?221:253)+v
 }
 ct.putImageData(buf,0,0)
}
const names=['早安长寿面','花开有喜','陪您看海','奶奶生日快乐','封面','许愿']
const id=Number(process.argv.find(v=>v.startsWith('id='))?.slice(3)||4)
function finish(){
 if(id===1)noodles();else if(id===2)flowers();else if(id===3)shore();else if(id===5)envelope();else draw()
 const label=String(id)+'-'+names[id-1],output='../贺卡/'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" width="1000" height="1360" viewBox="0 0 1000 1360">\n'+sv+'</svg>'
 if(final){
  fs.mkdirSync(output,{recursive:true});fs.mkdirSync('矢量',{recursive:true});fs.mkdirSync('网站插画',{recursive:true})
  if(id===5){
   const env=createCanvas(1275,1230), ec=env.getContext('2d')
   for(let l of layers.slice(1,-2))ec.drawImage(l.canvas,75*S,185*S,850*S,820*S,0,0,1275,1230)
   fs.writeFileSync('网站插画/cover.webp',env.toBuffer('image/webp',95))
   let start=sv.indexOf('<g inkscape:groupmode="layer" inkscape:label="07')
   fs.writeFileSync('网站插画/title.svg','<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 20 1000 255">'+sv.slice(start,sv.indexOf('<g inkscape:groupmode="layer" inkscape:label="08'))+'</svg>')
  }
  if(id===4){
   const psd=require('ag-psd')
   psd.initializeCanvas(createCanvas,(w,h)=>new ImageData(w,h))
   fs.writeFileSync('生日快乐-分层.psd',Buffer.from(psd.writePsdBuffer({width:W,height:H,canvas:sheet,children:layers},{trimImageData:true})))
  }
  if(id!==6)fs.writeFileSync('矢量/'+label+'.svg',svg)
 }
 paperTooth(sheet)
 if(final){
  if(id<6)fs.writeFileSync(output+label+'.png',sheet.toBuffer('image/png'))
  const c=createCanvas(1400,1904),ct=c.getContext('2d');ct.imageSmoothingQuality='high';ct.drawImage(sheet,0,0,c.width,c.height)
  fs.writeFileSync('网站插画/'+id+'.webp',c.toBuffer('image/webp',89))
 }
 const prev=createCanvas(750,1020);prev.getContext('2d').drawImage(sheet,0,0,750,1020)
 fs.writeFileSync('p'+id+'.png',prev.toBuffer('image/png'));console.log(label,lines.length,'pen lines')
}


if(process.argv.includes('--words')){
 const labels=['一碗长寿面','花开有喜','陪您看海','许个心愿','奶奶，我爱您']
 for(let i=0;i<5;i++){
  sv='';seed=157+i;layer('标题')
  let x=10
  for(let ch of labels[i]){
   if(ch==='，'){stroke('M'+x+' 90 Q'+x+' 99 '+(x-12)+' 108',red,11);x+=23;continue}
   penWord(ch,x,14+rand(5),1,rand(4),i===2?'#24665c':'#bf3528',ch==='愿'||ch==='碗'?7.5:9)
   x+=116
  }
  layer(null);page=null
  fs.writeFileSync('网站插画/h'+(i+1)+'.svg','<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 '+x+' 131">'+sv+'</svg>')
 }
}else finish()

function noodles(){
 paper('#ffedc6')
 layer('02  晨光')
 dot(440,497,399,'#f9b978');dot(440,497,383,'#ffcf87')
 dot(329,390,143,'#f46439')
 stroke('M107 340 Q141 333 258 344 M164 366 Q298 356 317 363 M395 405 Q509 399 616 406 M387 429 L572 427 M219 258 L270 254',milk,14,.88,.36)
 paint('M65 441 Q195 343 367 516 Q468 333 597 406 Q718 304 798 397 L809 655 L81 662Z','#a1b695')
 paint('M53 458 Q105 381 231 504 Q391 411 569 529 C759 428 811 454 823 504 L796 708 L122 693Z','#689f87')
 paint('M57 511 Q246 464 396 613 Q598 442 816 531 L783 687 L102 740Z',green)
 stroke('M388 275 Q416 270 431 290 Q443 259 468 257 M500 240 Q519 238 534 249 Q546 226 563 226 M142 411 Q170 409 182 422 Q192 404 208 403',B,5)
 paint('M0 0 L1000 0L1000 950 L0 950 Z M55 500 C55 723 226 881 440 881 C656 881 824 704 824 500 C824 289 652 115 440 115 C223 115 55 285 55 500Z','#ffedc6')
 stroke('M55 500 C55 723 226 881 440 881 C656 881 824 704 824 500 C824 289 652 115 440 115 C223 115 55 285 55 500Z',B,8)
 stroke('M31 493 C31 237 257 69 487 94 M582 117 Q821 205 845 464',tan,4)
 stroke('M1000 475 Q905 431 911 251 Q921 158 852 54 M917 321 Q873 260 769 241 M906 186 Q949 153 962 73',B,12)
 ;[[870,95,1.25],[927,165,1],[951,118,.77],[899,226,1.23],[829,246,1.13],[763,239,.66],[923,371,.86],[975,443,.83]].forEach(([x,y,s],i)=>petal(x,y,s,i%2?rose:red,gold,rust,i*23))
 layer('03  格纹桌布')
 paint('M0 707 L1000 696 L1000 1360 L0 1360Z','#f6a578')
 for(let i=0;i<14;i++)stroke('M'+(i*90-45)+' 705 L'+(i*132-290)+' 1360',red,42,.36,.95)
 for(let i=0;i<8;i++)stroke('M0 '+(717+i*90)+' L1000 '+(710+i*90),milk,42,.38,.98)
 oval(491,1144,394,99,rust,null,0,.5)
 oval(480,1127,353,94,milk,B,6);oval(480,1122,309,79,'#b2c5b2',green,5)
 layer('04  青花大碗')
 const navy='#255976'
 paint('M315 1053 Q305 1119 332 1143 Q471 1196 621 1143 Q652 1116 642 1056Z',milk,B,6)
 paint('M59 725 C65 919 222 1114 470 1112 C754 1114 891 938 906 731Z','#fff7df',B,7)
 paint('M78 809 Q230 1133 678 1067 C503 1176 145 1078 78 809Z','#d1dfc8')
 stroke('M81 829 C265 1016 726 998 885 824 M95 857 C253 1039 738 1022 871 854',navy,9)
 oval(483,722,424,183,milk,B,6.5);oval(483,722,398,160,'#ffd98a',navy,6)
 oval(481,747,384,131,'#df8a32')
 for(let s of [1,-1])place(481,750,0,s,()=>{
 stroke('M126 269 Q207 289 290 203 M211 253 Q157 270 150 235 M253 235 Q284 242 302 220',navy,6)
 paint('M177 277 Q217 248 239 274 Q213 295 177 277 M233 243 Q224 213 261 206 Q266 231 233 243Z',navy)
 petal(140,244,.74,navy,milk)
 },1)
 penWord('寿',430,990,1.01,0,red,8.8)
 layer('05  热腾腾的面条')
 function noodle(d,w=18){stroke(d,'#be6520',w+6,1,.91);stroke(d,'#fff0ad',w,1,.95)}
 for(let i=0;i<7;i++)noodle('M'+(176+i*30)+' '+(801-i*13)+' C407 '+(551+i*18)+' 494 '+(962-i*36)+' 797 '+(680+i*18),16)
 for(let i=0;i<4;i++)noodle('M'+(352+i*56)+' '+(845-i*3)+' Q'+(505+i*39)+' '+(761-i*20)+' '+(678+i*21)+' '+(835-i*16),16)
 stroke('M488 419 L994 113 M505 458 L1047 142',B,25,.99,.5)
 stroke('M495 415 L994 110 M511 454 L1047 140','#d4833b',12,.99,.44)
 for(let i=0;i<6;i++){
 let x=517+21*i,y=402-i*12
 noodle('M'+(x-19)+' '+(y+79)+' C'+(x-38)+' '+(y-46)+' '+(x+22)+' '+(y-30)+' '+x+' '+(y+16)+' C'+(x-49)+' 547 '+(x+78)+' 593 '+(x-12)+' '+(744+i*10),16)
 }
 noodle('M333 839 C500 824 528 703 623 764 Q715 848 759 746')
 paint('M312 699 C316 633 304 600 375 605 C410 595 447 640 437 672 Q430 715 466 758 Q395 713 365 714Z','#598944',dark,4)
 stroke('M336 634 Q388 642 425 730 M406 635 Q384 647 388 662',jade,6)
 paint('M661 709 Q700 691 701 645 Q704 596 775 614 C815 598 853 666 826 694 Q834 748 746 725 L690 749Z','#75ab58',dark,4)
 stroke('M675 726 Q752 703 779 638 M737 692 L735 642 M744 685 L795 678',dark,5)
 paint('M146 751 C119 688 207 629 265 659 Q322 655 357 702 C415 731 379 796 320 807 Q263 842 207 808 Q143 807 146 751Z',white,tan,5)
 oval(256,742,72,59,gold,tan,4);stroke('M210 721 Q225 699 246 702',milk,10)
 for(let [x,y] of [[318,752],[133,710],[265,632],[418,796],[728,755],[792,721],[472,685],[493,824],[667,819],[376,729],[439,652]])place(x,y,rand(50),1,()=>oval(0,0,13,7,'#ffe08b',green,7))
 stroke('M187 615 C110 502 311 497 211 389 M340 568 C233 444 436 470 329 323 M436 550 C403 500 477 465 432 398',milk,16,.87,.07)
 heart(340,307,.65,red,-14)
 spark(86,120,1.54);heart(142,177,.64,red,-17);spark(908,597,1.1)
 petal(163,1204,1.18,red,gold,rust);petal(841,1104,.9,red);petal(895,1187,.56,milk,red)
 layer(null)
}
function flowers(){
 paper('#98daca')
 layer('02  阳光与窗帘')
 dot(765,274,148,'#ffda64')
 paint('M202 370 Q225 316 305 319 C290 205 473 180 480 277 Q586 225 622 321 Q688 312 702 360Z M748 538 Q764 480 806 493 Q840 375 920 486 Q972 491 989 527Z',white)
 stroke('M0 384 L295 370 M555 390 L745 390 M807 571 L987 565',white,10)
 stroke('M101 0 L95 901 M34 158 L993 135 M937 0 L942 892','#a96946',36)
 stroke('M100 0 L94 897 M20 158 L990 135 M936 0 L941 890',shell,26)
 for(let i=0;i<9;i++)dot(i*142,787+rand(50),143,i%2?jade:'#7fbe82')
 paint('M0 0 L285 0 Q248 351 91 531 Q159 709 151 919 L0 916Z M1000 0 L843 0 Q815 356 950 539 Q897 701 910 940 L1000 925Z','#f39581',rust,5)
 stroke('M60 491 Q163 338 196 5 M32 415 Q122 202 135 0 M66 559 Q108 673 109 842 M882 0 Q855 259 959 503 M974 579 Q947 654 940 834',berry,5,.64)
 stroke('M0 509 L88 516 M942 537 L1000 522',gold,32)
 for(let i=0;i<17;i++)petal((i%2)?960+rand(34):59+rand(37),55+i*48,.47,shell,red,null,i*13)
 layer('03  日光下的粉色布衫')
 paint('M31 1134 Q37 806 225 759 C435 672 722 770 743 1099Z','#e55b4c',B,6)
 paint('M211 754 Q290 860 414 774 Q406 894 313 852 Q211 903 211 754Z',shell,B,5)
 for(let i=0;i<6;i++)petal(130+i*69,854+rand(47),.64,pink,shell)
 portrait(347,574,-15,.862);face(347,574,-15,.862)
 layer('06  小猫和蝴蝶')
 // 窗台与橘猫
 paint('M0 1045 L1000 1036 L1000 1360 L0 1360Z','#f2bd72',B,7)
 stroke('M7 1238 Q456 1227 1000 1235 M6 1264 L998 1256','#ca7547',8)
 paint('M596 1084 Q582 973 644 875 Q638 803 690 792 L764 769 L907 841 Q981 931 938 1049 Q905 1114 596 1084Z','#e99342',B,6)
 paint('M609 1065 Q600 933 712 904 Q863 961 838 1061Z',milk)
 stroke('M923 930 L883 925 M935 972 L898 971 M929 1008 L905 1012','#a54e31',17)
 place(782,806,16,1,()=>{
 paint('M-163 -24 Q-162 -152 -127 -160 Q-110 -163 -60 -107 Q-4 -125 59 -110 Q119 -168 141 -145 Q158 -126 158 -27 C211 54 135 127 17 133 Q-139 143 -174 61 Q-190 20 -163 -24Z','#ffa84f',B,7)
 paint('M-144 -55 L-132 -128 L-87 -88Z M90 -87 L127 -122 L136 -56Z','#f58275',rust,3.6)
 paint('M-153 60 C-92 39 -77 65 -34 15 Q1 -14 26 17 Q84 67 163 55 Q139 125 4 130 Q-115 127 -153 60Z',white)
 stroke('M-56 -104 Q-53 -78 -38 -66 M-8 -111 L-4 -65 M42 -108 L30 -74','#bf542d',13)
 for(let q of [-1,1]){
  dot(q*74,-5,16,I);dot(q*74-3,-12,5,milk);oval(q*101,27,21,10,'#f27851')
  stroke('M'+q*125+' 22 L'+q*198+' 6 M'+q*127+' 39 L'+q*194+' 47',B,4)
 }
 paint('M-14 23 Q0 16 14 23 Q12 33 0 36 Q-11 34 -14 23Z',B)
 stroke('M-33 45 Q-18 67 0 37 Q18 63 34 43',B,5)
 })
 oval(816,1076,58,35,milk,B,5);stroke('M800 1107 L805 1084 M826 1109 L829 1083',B,3)
 // 上举的前爪
 paint('M674 1005 Q591 955 597 811 C565 787 576 722 605 729 Q626 695 651 729 Q688 718 690 771 Q680 804 670 807 Q684 898 738 917',milk,B,6)
 stroke('M605 729 Q622 736 620 753 M651 729 L653 748',B,4)
 oval(633,780,25,17,rose);for(let x of [605,633,660])dot(x,x===633?738:751,7,pink)
 place(719,489,29,1,()=>{
 paint('M0 4 C-54 -120 -131 -27 -61 14 C-79 77 -6 70 0 15 Q37 81 64 43 Q73 30 58 14 C144 -34 38 -112 0 4Z',gold,B,4)
 stroke('M0 -12 L0 37 M0 2 Q-1 -24 -17 -28 M2 -3 Q9 -25 23 -24',B,5)
 dot(-52,-17,13,red);dot(57,-12,14,red)
 })
 stroke('M787 506 Q811 508 821 479 M834 464 Q864 433 840 397 M820 388 Q781 361 802 351 M816 343 Q863 337 879 391',B,3.8)
 heart(610,403,.79,red,-19);heart(658,340,.46,red,8)
 layer('07  满怀鲜花')
 paint('M58 989 L312 1324 L580 1006 L340 945Z','#fbe39d',tan,5)
 for(let [x,y,t] of [[127,959,-39],[65,1048,-70],[257,895,-13],[400,930,21],[510,994,49],[542,1075,77],[383,1032,36],[226,988,-24],[332,892,5]]){
  stroke('M305 1197 Q'+(x+30)+' 1064 '+x+' '+y,green,10)
  place(x,y,t,1,()=>{
  paint('M0 54 Q-51 34 -60 -44 Q-4 -18 0 54 Q0 -10 61 -29 Q60 29 0 54Z',green,dark,4)
  })
 }
 for(let [x,y,s,t,c] of [[101,971,2.7,7,gold],[209,917,2.8,11,red],[336,893,2.3,-16,milk],[444,945,3.4,17,rose],[521,999,1.9,8,white],[301,1018,3.6,-22,gold],[201,1032,2.8,0,white],[412,1058,2.4,32,red],[80,1060,1.5,65,red]]){
  petal(x,y,s,c,c===gold?rust:gold,B,t)
  for(let i=0;i<7;i++)dot(x+cos(i*2*pi/7)*s*4,y+sin(i*2*pi/7)*s*4,s*.87,shell)
 }
 paint('M316 1179 Q185 1089 177 1166 Q185 1224 303 1195 L227 1286 L272 1276 L291 1308 L323 1201 L374 1307 L390 1275 L432 1289 L339 1199 Q460 1220 467 1163 Q451 1094 316 1179Z',red,berry,5)
 oval(320,1185,28,22,rose,berry,4)
 stroke('M204 1164 L280 1182 M355 1182 L426 1163',pink,5)
 petal(874,1175,.87,red);heart(747,1195,.64,red,18)
 layer(null)
}
function shore(){
 paper('#fa9383')
 const sea='#428a96',navy='#263e54',violet='#605671',cream='#ffeaaa'
 layer('02  云和落日')
 paint('M0 2 C181 12 215 100 409 93 Q678 49 1000 172 L1000 0 L0 0Z','#b76b83')
 paint('M0 173 C210 240 323 136 592 205 Q859 258 1000 180 L1000 737 L0 738Z','#ffae78')
 paint('M0 298 Q222 229 481 320 Q783 440 1000 323 L1000 686 L0 717Z','#ffcb81')
 paint('M0 126 C111 131 83 218 213 199 Q293 177 318 241 Q335 269 486 270 Q422 295 0 301Z M1000 96 Q954 55 911 147 Q852 118 831 186 Q756 152 702 216 L566 247 Q740 263 1000 229Z',cream)
 paint('M0 169 Q68 164 116 239 Q209 185 298 254 L366 269 L0 287Z M1000 126 Q942 101 905 175 Q843 152 842 217 Q778 172 711 224 L661 236 L1000 209Z','#ffbdac')
 stroke('M18 324 L240 317 M110 344 L187 342 M764 284 L955 274 M681 299 L832 294 M513 146 L627 142',cream,8)
 soft(517,531,368,335,'#ffe798',1)
 dot(526,556,167,'#fff9cd')
 stroke('M151 407 Q172 381 214 400 Q221 367 258 363 M272 369 Q311 332 343 353 Q358 317 399 316 M355 391 Q377 376 403 394 Q426 372 449 379',navy,7,.96,.15)
 paint('M0 502 Q99 521 152 568 Q249 553 323 627 L418 648 L0 673Z M1000 447 Q911 471 864 547 Q766 526 718 587 L610 635 L1000 656Z','#b46772')
 paint('M0 575 Q76 555 154 604 Q220 608 248 644 L0 660Z M1000 492 Q922 491 838 595 L732 644 L1000 667Z',violet)
 // 山岬的小灯塔
 paint('M828 576 L845 408 L893 407 L907 534Z',milk,navy,5)
 paint('M840 469 L898 448 L902 492 L833 515Z',red)
 paint('M841 416 L841 378 L896 378 L896 418Z',gold,navy,5)
 paint('M826 379 L866 340 L912 377Z',red,navy,5)
 stroke('M831 420 L905 419 M866 341 L865 321 M858 380 L858 413 M880 379 L880 415',navy,6)
 soft(868,393,87,65,cream,.75)
 paint('M1000 503 Q929 496 883 537 L798 553 L743 600 L637 637 L1000 642Z',navy)
 layer('03  海面和小船')
 paint('M0 633 Q404 628 1000 630 L1000 1260 L0 1283Z',sea)
 paint('M0 653 Q563 658 1000 640 L1000 758 Q587 711 0 794Z','#9bbab0')
 for(let i=0;i<75;i++){
  let x=rnd()*1000,y=643+rnd()*439
  stroke('M'+x+' '+y+' L'+(x+27+rnd()*136)+' '+(y+rand(10)),[cream,white,navy,green][i%4],2+rnd()*6,.52)
 }
 for(let i=0;i<19;i++){
  let x=520+rand(46),y=638+i*11,w=rand(61)+142-i*5
  stroke('M'+(x-w)+' '+y+' L'+(x+w)+' '+(y+rand(6)),i%2?cream:'#ffcf65',9,.93,.36)
 }
 for(let [x,y,s] of [[361,685,.6],[568,718,.72],[620,648,.44],[450,754,.88],[690,692,.67],[119,795,.82],[826,847,.84],[926,752,.68]])spark(x,y,s,white)
 paint('M94 693 L227 693 L199 717 L119 718Z',red,navy,5)
 paint('M159 567 L155 681 L102 682Z M174 591 Q233 660 216 676 L173 679Z',white,navy,4)
 stroke('M165 547 L164 694 M88 726 L244 722',navy,4)
 paint('M165 551 L125 563 L165 571Z',red)
 layer('04  并肩看海')
 paint('M0 1027 Q190 958 382 1073 Q848 1060 1000 939 L1000 1360 L0 1360Z',navy)
 // 身旁的人
 paint('M242 1219 Q233 987 327 947 Q380 928 450 946 Q561 935 576 1199Z','#e6a54b',B,7)
 stroke('M278 1165 Q268 1061 307 1049 M285 1025 Q322 949 350 958',cream,5)
 place(394,872,18,1,()=>{
 paint('M-48 51 L-62 104 Q5 130 40 95 L37 48Z',skin,B,5)
 oval(-125,30,21,29,skin,B,5)
 paint('M-110 49 C-160 -15 -124 -104 -68 -116 Q-90 -140 -109 -133 Q-90 -163 -43 -135 Q17 -161 0 -169 Q32 -164 35 -141 Q129 -137 141 -29 Q159 75 56 107 Q67 91 60 83 Q26 115 -24 87 Q-41 102 -65 92 L-53 77 Q-92 77 -110 49Z',navy,B,6)
 stroke('M-124 -39 Q-104 -103 -44 -107 M-104 -52 Q-83 -80 -45 -84 M3 -126 Q101 -134 120 -41',violet,10)
 stroke('M-102 -83 Q-77 -111 -60 -107 M-81 -78 L-51 -91',cream,4)
 })
 // 奶奶
 paint('M480 1194 Q463 1027 578 977 Q718 934 777 1081 L792 1224Z',green,B,7)
 for(let i=0;i<13;i++)petal(538+i%5*42,1036+Math.floor(i/5)*55+rand(8),.41,milk,gold,null,i*18)
 place(617,893,-12,1,()=>{
 oval(126,38,23,29,skin,B,5);dot(134,54,8,white)
 paint('M-129 22 Q-150 -49 -88 -93 C-51 -164 124 -127 127 -49 C160 -19 130 38 117 48 Q99 111 9 112 Q-120 111 -129 22Z',hair,B,6)
 paint('M-105 -7 Q-76 70 -23 82 Q70 124 118 30 Q110 112 11 108 Q-90 108 -105 -7Z',ash)
 stroke('M-126 -15 Q-77 26 -33 26 M-117 18 Q-70 67 -26 58 M119 -34 Q101 14 36 33 M124 -2 Q99 48 48 60 M-54 -100 Q-119 -55 -35 1 M57 -101 Q122 -55 40 6',steel,4)
 stroke('M-79 -91 Q-127 -49 -83 -19 M65 -83 Q101 -57 83 -24 M-104 17 Q-85 40 -60 43',milk,7)
 oval(0,23,68,63,'#c6bdb5',B,6)
 stroke('M-51 11 Q-14 -42 30 -13 M-50 39 Q8 52 49 2 M17 71 Q54 58 58 30',steel,5)
 petal(-56,-13,1.1,red,gold,berry,26)
 })
 paint('M525 967 Q642 1020 721 940 L748 986 Q657 1051 514 1009Z',red,berry,6)
 paint('M715 984 Q809 960 839 987 Q903 1010 954 940 L977 992 Q941 1068 838 1030 Q778 995 745 1013Z',red,berry,5)
 stroke('M743 991 Q812 981 857 1012 M884 1009 Q931 987 953 964',rose,5)
 layer('05  长椅与花草')
 paint('M108 1102 L879 1094 L883 1159 L110 1167Z M110 1187 L887 1179 L890 1254 L107 1264Z','#cd714a',B,8)
 stroke('M122 1111 L870 1103 M121 1197 L876 1187',gold,6)
 for(let x of [167,830]){
  place(x,0,0,1,()=>{
  paint('M-15 1073 L16 1070 L17 1360 L-17 1360Z',violet,navy,6);dot(0,1131,7,cream);dot(0,1220,7,cream)
  })
 }
 for(let i=0;i<41;i++){
  let x=rnd()*1000,y=1310-Math.pow((x-500)/500,6)*295+rand(40)
  place(x,y,rand(34),.7+rnd(),()=>{
   paint('M0 41 Q-28 4 6 -55 Q39 -13 0 41Z',i%2?green:'#477f6e')
   if(i%4===0)petal(8,-21,.73,i%3?gold:rose,white)
  })
 }
 heart(554,675,.58,red,12)
 layer(null)
}
function envelope(){
 paper()
 // 开信前的合照
 layer('02  开封')
 place(500,713,-5,1,()=>{
 paint('M-360 -126 L-17 -386 Q10 -405 49 -372 L361 -121 L365 237 L-364 237Z','#cf4431',B,8)
 paint('M-325 -100 L-1 -362 L321 -104 L331 157 L-322 157Z',berry)
 })
 // 奶奶的围巾
 paint('M231 787 Q209 590 385 557 Q606 562 619 762Z',green,B,6)
 paint('M296 595 Q383 563 502 583 L489 727 L295 682Z',red,B,5)
 portrait(404,484,-8,.72)
 face(404,484,-8,.72)
 layer('06  戴生日帽的小猫与爱心邮戳')
 place(685,560,11,.84,()=>{
 paint('M-170 149 Q-146 61 -84 69 L100 59 L136 190Z',gold,B,6)
 paint('M-163 -24 Q-162 -152 -127 -160 Q-110 -163 -60 -107 Q-4 -125 59 -110 Q119 -168 141 -145 Q158 -126 158 -27 C211 54 135 127 17 133 Q-139 143 -174 61 Q-190 20 -163 -24Z','#ffa84f',B,7)
 paint('M-144 -55 L-132 -128 L-87 -88Z M90 -87 L127 -122 L136 -56Z',rose,rust,3)
 paint('M-153 60 C-92 39 -77 65 -34 15 Q1 -14 26 17 Q84 67 163 55 Q139 125 4 130 Q-115 127 -153 60Z',white)
 stroke('M-56 -104 Q-53 -78 -38 -66 M-8 -111 L-4 -65 M42 -108 L30 -74','#bf542d',13)
 stroke('M-99 11 Q-73 -24 -46 8 M46 5 Q70 -27 97 8 M-33 45 Q-18 67 0 37 Q18 63 34 43',B,8)
 paint('M-14 23 Q0 16 14 23 Q12 33 0 36 Q-11 34 -14 23Z',B)
 stroke('M-125 22 L-200 7 M-123 37 L-189 51 M123 22 L195 5 M124 39 L198 51',B,4)
 oval(-95,39,25,13,'#f68251');oval(97,36,26,13,'#f68251')
 paint('M-90 -93 L-20 -266 L78 -106 Q16 -73 -90 -93Z',red,B,6)
 stroke('M-57 -166 L8 -212 M-76 -119 L35 -174 M-37 -91 L54 -137',shell,17)
 oval(-19,-273,21,22,gold,B,4)
 })
 place(500,713,-5,1,()=>{
 paint('M-360 -126 L-15 57 L364 -122 L363 240 L-361 239Z','#ef5642',B,7)
 stroke('M-344 -106 L-141 2 M342 -94 L164 -14',pink,5)
 paint('M-361 239 L-48 23 Q-3 -5 31 16 L363 240Z','#fa6b50',B,6)
 stroke('M-313 224 L-53 45 M42 41 L315 222',pink,5)
 stroke('M-322 213 L320 214',red,3)
 dot(-3,19,82,berry);oval(-5,11,78,76,gold,B,5.5);oval(-5,11,63,62,shell,tan,3)
 heart(-5,13,1.52,red,0,berry)
 oval(224,-56,40,28,milk,B,5);stroke('M215 -63 L212 -32 M238 -66 L235 -37',B,3)
 for(let [x,y,t] of [[-253,-79,22],[-126,-6,24]])place(x,y,t,1,()=>{
 paint('M-42 4 Q-50 -40 -23 -37 Q-7 -53 7 -41 Q31 -45 35 -29 Q54 -20 43 3 Q44 30 19 24 Q6 39 -7 26 Q-39 34 -42 4Z',skin,B,5)
 stroke('M-24 -11 L-21 23 M-4 -14 L-4 25 M20 -16 L17 20',tan,3.5)
 })
 })
 heart(165,346,1.08,red,-24);heart(573,280,.74,red,17)
 spark(121,470,1.28);spark(867,391,1.32)
 stroke('M144 560 L95 549 M171 532 L124 494 M833 281 L860 241 M870 309 L904 286',green,7)
 layer('07  手写标题')
 lettering()
 layer('08  祝愿')
 ;[...'平安喜乐'].forEach((c,i)=>penWord(c,200+i*161,1116+rand(13),1.28,rand(5),B,9))
 petal(125,1188,1.18,rose,gold);petal(876,1177,1.16,rose,gold)
 layer(null)
}
