// Textbook layouts: each row is a functional tier, each column a branch.
// Wires reference actual device terminals. No internal net is a label pair.
export async function drawCores({save,biasCurrent,mos,cap,resistor,horizontalResistor,gnd,path,dot,pin,label}) {
const pitch=84, level=76;
let devices, ink, lines, ports, title, file;
function layout(id,caption,...rows) {
  file=id; title=caption; devices={}; ink=[]; lines=[]; ports=[];
  rows.forEach((row,r)=>row.split(' ').forEach((part,c)=>{
    if(part==='.') return;
    const [kind,name]=part.split(':');
    if(devices[name]) throw Error('Duplicate '+name);
    const x=c*pitch,y=r*level;
    const at=(dx,dy)=>[x+dx,y+dy];
    let pins={};
    if(['n','p','N','P'].includes(kind)){
      const right=kind===kind.toUpperCase();
      ink.push(mos(x,y,kind.toLowerCase(),name,right));
      pins={t:at(0,-20),b:at(0,20),g:at(right?30:-30,0)};
    } else if(kind==='I'){
      pins={t:at(0,-16),b:at(0,16)};
      ink.push(biasCurrent(x,y,name));
    } else if(kind==='R'||kind==='C'||kind==='V'){
      pins={t:at(0,-26),b:at(0,26)};
      if(kind==='V') ink.push(`<circle cx="${x}" cy="${y}" r="19"/>`,path(`M${x} ${y-26}v7m0 38v7`),label(x,y-4,'−','middle'),label(x,y+12,'+','middle'),label(x+25,y+4,name));
      else ink.push((kind==='R'?resistor:cap)(x,y-26,y+26,name));
    } else if(['r','c','s'].includes(kind)){
      pins={l:at(-32,0),r:at(32,0)};
      if(kind==='r') ink.push(horizontalResistor(x-32,x+32,y,name));
      if(kind==='c') ink.push(path(`M${x-32} ${y}h28m0 -12v24m8 0v-24m0 12h28`),label(x,y-17,name,'middle'));
      if(kind==='s') ink.push(path(`M${x-32} ${y}h18l26 -13M${x+14} ${y}h18`),dot(x-14,y),dot(x+14,y),label(x,y-19,name.split('_')[0],'middle'));
    } else {
      const reverse=kind.startsWith('L'), sign=reverse?-1:1;
      const diff=kind.includes('D'), single=kind.includes('S');
      const invert=kind.includes('I');
      const left=x-39*sign;
      ink.push(path(`M${left} ${y-46}v92`+(diff?`l${sign*60} -32v-28z`:`l${sign*86} -46z`)));
      if(single) pins.i=at(-39*sign,0);
      else {
        pins.u=at(-39*sign,-19); pins.d=at(-39*sign,19);
        ink.push(label(left+sign*11,y-14,invert?'−':'+','middle'),label(left+sign*11,y+24,invert?'+':'−','middle'));
      }
      if(diff){
        ink.push(label(x+11,y-9,'+','middle'),label(x+11,y+19,'−','middle'));
        pins.a=at(47*sign,-14);pins.b=at(47*sign,14);
        ink.push(path(`M${x+21*sign} ${y-14}h${26*sign}m0 28h${-26*sign}`));
      } else pins.o=at(47*sign,0);
      ink.push(label(x-1,y+5,name,'middle'));
    }
    devices[name]=pins;
  }));
}
function point(ref){
  if(Array.isArray(ref)) return ref;
  const [id,key]=ref.split('.');
  const p=devices[id]?.[key];
  if(!p) throw Error(file+' missing '+ref);
  return p;
}
function join(...refs){
  const pts=refs.map(point);
  for(let i=1;i<pts.length;i++){
    const [a,b]=pts[i-1],[c,d]=pts[i];
    if(a!==c&&b!==d) throw Error(file+' diagonal '+refs);
    if(a!==c||b!==d) lines.push([a,b,c,d]);
  }
}
function elbow(a,b,vertical=false){
  const [x,y]=point(a),[u,v]=point(b);
  join(a,vertical?[x,v]:[u,y],b);
}
function mid(a,b){
  const [x,y]=point(a),[u,v]=point(b);
  join(a,b);return [(x+u)/2,(y+v)/2];
}
function shift(ref,dx,dy){const [x,y]=point(ref);return [x+dx,y+dy];}
function stem(ref,dx,dy){const end=shift(ref,dx,dy);join(ref,end);return end;}
function bus(y,...refs){
  const pts=refs.map(point);
  const xs=pts.map(p=>p[0]);
  pts.forEach(p=>join(p,[p[0],y]));
  join([Math.min(...xs),y],[Math.max(...xs),y]);
  return [(Math.min(...xs)+Math.max(...xs))/2,y];
}
function row(ref,dy){return point(ref)[1]+dy;}
function rail(...refs){
  const y=Math.min(...refs.map(r=>point(r)[1]))-26;
  bus(y,...refs);
  const left=Math.min(...refs.map(r=>point(r)[0]))-12,right=Math.max(...refs.map(r=>point(r)[0]))+12;
  join([left,y],[right,y]); ink.push(label(right+6,y+5,'VDD'));
}
function ground(...refs){
  const y=Math.max(...refs.map(r=>point(r)[1]))+23;
  const p=bus(y,...refs); const q=stem(p,0,10); ink.push(gnd(...q));
}
function port(ref,name,dx=-26,dy=0){
  const p=stem(ref,dx,dy);
  ports.push([p,name]); ink.push(pin(...p,name,dx>0?'start':'end'));
}
function centerBias(a,b,name,dy=-17){const p=mid(a,b);port(p,name,0,dy);}
function stack(...refs){for(let i=0;i<refs.length;i+=2)join(refs[i],refs[i+1]);}
function tail(a,b,t){
  const p=mid(a,b);join(p,t);
}
function feedback(a,b,offset){
  const p=stem(a,offset,0); elbow(p,b,true);
}
function gatePair(a,b,external,dx=-27){
  const p=mid(a,b);port(p,external,dx);
}
const on=(n,a,b)=>n>=Math.min(a,b)&&n<=Math.max(a,b);
async function finish(){
  const points=new Map();
  for(const [x,y,u,v] of lines) for(const p of [[x,y],[u,v]]) points.set(p.join(),p);
  const nets=lines.map((_,i)=>i);
  for(const [x,y] of points.values()){
    const hits=lines.flatMap(([a,b,c,d],i)=>on(x,a,c)&&on(y,b,d)?[nets[i]]:[]);
    nets.forEach((n,i)=>{if(hits.includes(n)) nets[i]=hits[0]});
  }
  const nodes={};
  function record([x,y],key){
    const n=nets[lines.findIndex(([a,b,c,d])=>on(x,a,c)&&on(y,b,d))];
    (nodes[n]??=[]).push(key);
  }
  for(const [id,pins] of Object.entries(devices))for(const [key,p] of Object.entries(pins))record(p,id+'.'+key);
  for(const [p,name] of ports)record(p,name);
  for(const net of Object.values(nodes)){
    if(net.filter(key=>!key.includes('.')).length>1)throw Error(file+' short: '+net);
  }
  if(process.env.NETS)console.log(file,Object.values(nodes).map(n=>n.join(' ')).join(' | '));
  const traces=[],dots=[];
  for(const [x,y,u,v] of lines) traces.push(path(`M${x} ${y}L${u} ${v}`));
  const terminals=Object.values(devices).flatMap(d=>Object.values(d));
  for(const [x,y] of terminals){
    if(!lines.some(([a,b,c,d])=>on(x,a,c)&&on(y,b,d))) throw Error(file+' open terminal '+[x,y]);
  }
  for(const [x,y] of points.values()){
    const directions=new Set();
    for(const [a,b,c,d] of lines){
      if(!on(x,a,c)||!on(y,b,d)) continue;
      if(x>Math.min(a,c))directions.add('W');
      if(x<Math.max(a,c))directions.add('E');
      if(y>Math.min(b,d))directions.add('N');
      if(y<Math.max(b,d))directions.add('S');
    }
    if(directions.size>=3)dots.push(dot(x,y));
  }
  const xs=[...points.values()].map(p=>p[0]),ys=[...points.values()].map(p=>p[1]);
  const left=Math.min(...xs)-70, top=Math.min(...ys)-38;
  const width=Math.max(...xs)-left+78,height=Math.max(...ys)-top+42;
  await save(file,title,width,height,`<g transform="translate(${-left} ${-top})">${[...traces,...ink,...dots].join('\n')}</g>`);
}

layout('differential-mos-cascode','差分共源共栅放大器',
  'R:RD1 . R:RD2',
  'N:M3 . n:M4',
  'n:M1 . N:M2',
  '. I:ITAIL');
rail('RD1.t','RD2.t');
port(mid('RD1.b','M3.t'),'VOUT−',-42);
port(mid('RD2.b','M4.t'),'VOUT+',42);
centerBias('M3.g','M4.g','VCAS',-22);
stack('M3.b','M1.t','M4.b','M2.t');
port('M1.g','VIN+',-24);port('M2.g','VIN−',24);
tail('M1.b','M2.b','ITAIL.t');
ground('ITAIL.b');
await finish();

for(const boosted of [false,true]){
  layout(boosted?'gain-boost-ota':'fd-telescopic',boosted?'增益增强套筒式 OTA':'全差分套筒式 OTA',
    '. . P:M7 . . . p:M8',
    '. . P:M5 . . . p:M6',
    ...(boosted?['.']:[]),boosted?'A:A1 . n:M3 . . . N:M4 . LA:A2':'. . N:M3 . . . n:M4',
    ...(boosted?['.']:[]),'. . n:M1 . . . N:M2',
    '. . . . n:M9');
  rail('M7.t','M8.t');
  centerBias('M7.g','M8.g','VBP');centerBias('M5.g','M6.g','VPC');
  stack('M7.b','M5.t','M8.b','M6.t');
  const l=mid('M5.b','M3.t'),r=mid('M6.b','M4.t');
  port(l,'VO−',-42);port(r,'VO+',42);
  const xl=mid('M3.b','M1.t'),xr=mid('M4.b','M2.t');
  if(boosted){
    join('A1.o','M3.g');join('A2.o','M4.g');
    feedback('A1.d',xl,-20);feedback('A2.d',xr,20);
    const set=bus(row('A1.u',-39),stem('A1.u',-20,0),stem('A2.u',20,0));
    port(set,'VSET',0,18);
  }else centerBias('M3.g','M4.g','VNC');
  port('M1.g','VIP');port('M2.g','VIN',26);
  tail('M1.b','M2.b','M9.t');port('M9.g','VBT');ground('M9.b');
  await finish();
}

layout('fd-folded','全差分折叠式 OTA',
  'P:M4 . . . . . p:M5',
  'P:M6 . . . . . p:M7',
  '. . n:M1 . N:M2',
  '. . . n:M3',
  'N:M10 . . . . . n:M11',
  'N:M8 . . . . . n:M9');
rail('M4.t','M5.t');centerBias('M4.g','M5.g','VBP');
elbow(mid('M4.b','M6.t'),'M1.t');elbow(mid('M5.b','M7.t'),'M2.t');
tail('M1.b','M2.b','M3.t');port('M3.g','VBT');
const foldBias=bus(row('M6.g',-10),stem('M6.g',18,0),stem('M7.g',-18,0));
port(foldBias,'VBF',0,-12);
port('M1.g','VIP');port('M2.g','VIN',26);
port(mid('M6.b','M10.t'),'VO−',-36);port(mid('M7.b','M11.t'),'VO+',36);
stack('M10.b','M8.t','M11.b','M9.t');
port(shift(mid('M10.g','M11.g'),-105,0),'VNC',0,-22);port(shift(mid('M8.g','M9.g'),-105,0),'VBN',0,-22);
ground('M8.b','M9.b','M3.b');
await finish();

layout('fd-miller','全差分两级 Miller OTA',
  'P:M7 . P:M3 . . . p:M4 . p:M9',
  '. c:CC1 . . . . . c:CC2',
  'N:M6 . N:M1 . . . n:M2 . n:M8',
  '. . . . n:M5');
rail('M7.t','M3.t','M4.t','M9.t');
centerBias('M3.g','M4.g','VBP1',22);
const vbp=bus(row('M7.g',-28),stem('M7.g',6,0),stem('M9.g',-6,0));
port(shift(vbp,-222,0),'VBP',0,24);
for(const [load,input,drive,output,cc,dir] of [['M3','M1','M6','M7','CC1',-1],['M4','M2','M8','M9','CC2',1]]){
  const inner=mid(load+'.b',input+'.t'),outer=mid(output+'.b',drive+'.t');
  join(outer,cc+(dir<0?'.l':'.r'));join(inner,cc+(dir<0?'.r':'.l'));
  const tap=stem(drive+'.g',-dir*8,0);
  elbow(tap,shift(inner,0,32),true);
  port(outer,dir<0?'VO+':'VO−',dir*36);
}
port('M1.g','VIP',26);port('M2.g','VIN',-26);
tail('M1.b','M2.b','M5.t');port('M5.g','VBT');ground('M6.b','M8.b','M5.b');
await finish();

layout('complementary-input','轨到轨互补输入跨导级',
  '. . p:MP0',
  'p:MP1 . . . P:MP2',
  '.',
  'n:MN1 . . . N:MN2',
  '. . n:MN0');
rail('MP0.t');ground('MN0.b');
tail('MP1.t','MP2.t','MP0.b');tail('MN1.b','MN2.b','MN0.t');
gatePair('MP1.g','MN1.g','VIP');gatePair('MP2.g','MN2.g','VIN',27);
port('MP0.g','VBP');port('MN0.g','VBN');
for(const [device,name,dx] of [['MP1','IP1',40],['MP2','IP2',-40],['MN1','IN1',40],['MN2','IN2',-40]]){
  const upper=device.startsWith('MP');
  port(stem(device+(upper?'.b':'.t'),0,upper?24:-24),name,dx);
}
await finish();

layout('inverter-ota','全差分互补反相 OTA','p:MP1 . . . P:MP2','n:MN1 . . . N:MN2','. . n:MT');
rail('MP1.t','MP2.t');
gatePair('MP1.g','MN1.g','VIP');gatePair('MP2.g','MN2.g','VIN',27);
port(mid('MP1.b','MN1.t'),'VO−',50);port(mid('MP2.b','MN2.t'),'VO+',-50);
tail('MN1.b','MN2.b','MT.t');port('MT.g','VCTRL');ground('MT.b');
await finish();

layout('regulated-mirror','稳压共栅电流镜','. . . A:A . n:M3','.','N:M1 . . . . n:M2');
join('A.o','M3.g');
const sense=mid('M3.b','M2.t');
feedback('A.d',sense,-25);port('A.u','VSET');
const bias=mid('M1.g','M2.g');
const diode=stem('M1.t',0,-18);
elbow(bias,diode,true);port(diode,'IIN',0,-28);
port('M3.t','IOUT',0,-27);ground('M1.b','M2.b');
await finish();

layout('gilbert','Gilbert 双平衡混频器',
  'R:RD1 . . . R:RD2',
  '.',
  'n:M3 . N:M4 . n:M5 . N:M6',
  '. n:M1 . . . N:M2',
  '. . . n:M7');
rail('RD1.t','RD2.t');
bus(row('M3.t',-70),'M3.t','M6.t','RD1.b');
bus(row('M4.t',-34),'M4.t','M5.t','RD2.b');
port(shift('M3.t',0,-70),'VO+',-40);port(shift('M5.t',0,-34),'VO−',49);
tail('M3.b','M4.b','M1.t');tail('M5.b','M6.b','M2.t');
tail('M1.b','M2.b','M7.t');port('M7.g','VBT');ground('M7.b');
port('M1.g','RF+');port('M2.g','RF−',28);
const loLeft=stem('M3.g',-16,0),loRight=stem('M6.g',16,0);
bus(row(loLeft,32),loLeft,'M5.g');bus(row(loRight,-36),loRight,'M4.g');
port(loLeft,'LO+');port(loRight,'LO−',24);
await finish();

layout('recycling-folded','交叉电流复用折叠 OTA',
 'P:P1 . P:PA . p:PAK . . . P:PBK . p:PB . p:P2',
 '.',
 'P:F1 . N:MA2 . n:MA1 . . . N:MB1 . n:MB2 . p:F2',
 '. . . . . . n:MT',
 'N:N1 . . . . . . . . . . . n:N2');
rail('P1.t','PA.t','PAK.t','PBK.t','PB.t','P2.t');
const topBias=bus(row('P1.g',-24),stem('P1.g',15,0),stem('P2.g',-15,0));
port(topBias,'VBP',0,22);
for(const [load,fold,input,mirror,copy,split,dir] of [
 ['P1','F1','MA1','PA','PAK','MA2',1],['P2','F2','MB1','PB','PBK','MB2',-1]]){
  const sense=mid(mirror+'.b',split+'.t');
  const control=mid(mirror+'.g',copy+'.g');
  elbow(control,sense,true);
  join(load+'.b',fold+'.t');
  const tap=shift(load+'.b',0,dir>0?19:40);
  elbow(tap,input+'.t');
  const from=copy+'.b',other=dir>0?'P2':'P1';
  elbow(stem(from,dir*42,0),shift(other+'.b',0,dir>0?40:19),true);
  const gates=mid(input+'.g',split+'.g');
  port(gates,dir>0?'VIP':'VIN',0,-17);
}
const vf=bus(row('F1.g',27),stem('F1.g',14,0),stem('F2.g',-14,0));
port(vf,'VF',0,-20);
const tailNode=bus(row('MA1.b',22),'MA1.b','MB1.b','MA2.b','MB2.b');
join(tailNode,'MT.t');port('MT.g','VBT');
const mirrorNode=mid('F1.b','N1.t');
port(mid('F2.b','N2.t'),'VOUT',40);
const mirrorGate=stem('N1.g',60,0);
join(mirrorGate,'N2.g');elbow(mirrorGate,mirrorNode,true);
ground('N1.b','N2.b','MT.b');
await finish();

layout('ct-cmfb','连续时间共模反馈','R:R1','. . . A:EA','R:R2');
port('R1.t','VO+',0,-16);port('R2.b','VO−',0,16);
elbow('EA.u',mid('R1.b','R2.t'));port('EA.d','VCM_REF');port('EA.o','VCTRL',35);
await finish();

layout('sc-cmfb','开关电容共模反馈',
  's:φ₂_a . s:φ₁_a . . . s:φ₁_b . s:φ₂_b',
  '. C:C1 . . . . . C:C2',
  '. . . s:φ₁_c . s:φ₂_c');
port('φ₂_a.l','VO+');port('φ₂_b.r','VO−',24);
join('φ₁_a.l','φ₂_a.r');join('φ₁_b.r','φ₂_b.l');
elbow('C1.t','φ₁_a.l',true);elbow('C2.t','φ₁_b.r',true);
port(mid('φ₁_a.r','φ₁_b.l'),'VCM_REF',0,-22);
const plates=mid('C1.b','C2.b');
join(plates,mid('φ₁_c.r','φ₂_c.l'));
port('φ₁_c.l','VBIAS');port('φ₂_c.r','VCTRL',28);
await finish();

layout('rz-miller','调零电阻两级 Miller OTA',
 'P:M3 . . . p:M4 . . . . p:M7',
 '. . . . . . r:RZ c:CC',
 'n:M1 . . . N:M2 . . . . n:M6',
 '. . n:M5');
rail('M3.t','M4.t','M7.t');
const ref=mid('M3.b','M1.t');
elbow(mid('M3.g','M4.g'),ref,true);
const first=mid('M4.b','M2.t'),out=mid('M7.b','M6.t');
join(first,'RZ.l');join('RZ.r','CC.l');join('CC.r',out);
const drive=stem('M6.g',-62,0);elbow(drive,shift(first,0,27),true);
port(out,'VOUT',33);port('M7.g','VBP');
port('M1.g','VIP');port('M2.g','VIN',27);tail('M1.b','M2.b','M5.t');
port('M5.g','VBN');ground('M5.b','M6.b');
await finish();

layout('three-stage-nmc','嵌套 Miller 三级放大器',
 '. . . . . c:CI',
 'A:A1 . . S:A2 . . S:−A3',
 '. . . c:CO');
port('A1.u','VIP');port('A1.d','VIN');port('−A3.o','VOUT',60);
const x1=mid('A1.o','A2.i'),x2=mid('A2.o','−A3.i');
elbow(x1,'CO.l',true);elbow(x2,'CI.l',true);
const output=shift('−A3.o',30,0);elbow(output,'CO.r',true);elbow(output,'CI.r',true);
await finish();

layout('class-ab-output','Class AB 推挽输出级','. . p:MP','V:VAB','. . n:MN');
rail('MP.t');ground('MN.b');
port(mid('MP.b','MN.t'),'VOUT',61);
elbow('VAB.t','MP.g',true);elbow('VAB.b','MN.g',true);
port(shift('VAB.b',0,20),'VIN');
await finish();

layout('instrumentation','三运放仪表放大器',
 '. . A:A1 . . . . . r:R3',
 '. . r:RF1 . . r:R1 . . . .',
 '. R:RG . . . . . . AI:A3',
 '. . r:RF2 . . r:R2 . . . .',
 '. . AI:A2 . . . . R:R4');
port('A1.u','VIN−');port('A2.d','VIN+');
for(const [ampPin,outputPin,rf,inputR,rg,third] of [
 ['A1.d','A1.o','RF1','R1','RG.t','A3.u'],
 ['A2.u','A2.o','RF2','R2','RG.b','A3.d']]){
  elbow(rg,rf+'.l',true);
  elbow(ampPin,shift(rg,0,point(rf+'.l')[1]-point(rg)[1]));
  const sum=stem(rf+'.r',65,0);join(sum,inputR+'.l');elbow(outputPin,sum);
  const tap=stem(inputR+'.r',52,0);elbow(tap,third,true);
}
const upper=shift('R1.r',52,0),lower=shift('R2.r',52,0);
elbow(upper,'R3.l',true);elbow(lower,'R4.t');
port('R4.b','VREF',0,18);
port('A3.o','VOUT',132);
elbow('R3.r',shift('A3.o',88,0));
await finish();

layout('tia','电阻反馈跨阻放大器','. . r:RF','. . AI:A1');
port('A1.u','IIN',-115);port('A1.d','VREF');port('A1.o','VOUT',99);
elbow('RF.l',shift('A1.u',-55,0));
elbow('RF.r',shift('A1.o',54,0));
await finish();

layout('gm-c-filter','全差分 Gm–C 积分器','D:gm . . C:CD');
port('gm.u','VIP');port('gm.d','VIN');
const up=stem('gm.a',48,0),down=stem('gm.b',48,0);
elbow(up,'CD.t',true);elbow(down,'CD.b',true);
port('CD.t','VO+',48);port('CD.b','VO−',48);ink.push(dot(...point('CD.t')),dot(...point('CD.b')));
await finish();

layout('sc-integrator','开关电容积分器',
 '. . . . . . c:CF',
 's:φ₁_a . c:CS . s:φ₂_a . AI:A1',
 's:φ₂_b . . . s:φ₁_b');
port('φ₁_a.l','VIN');
const sample=mid('φ₁_a.r','CS.l'),transfer=mid('CS.r','φ₂_a.l');
elbow(sample,'φ₂_b.r',true);elbow(transfer,'φ₁_b.l',true);
const sum=stem('φ₂_a.r',33,0);elbow(sum,'A1.u',true);
elbow(shift(sum,0,-19),'CF.l',true);
const vo=stem('A1.o',52,0);port(vo,'VOUT',48);elbow(vo,'CF.r',true);
const vcm=bus(row('φ₂_b.l',36),'φ₂_b.l','φ₁_b.r',stem('A1.d',-28,0));
port(vcm,'VCM',0,20);
await finish();

// A crossbar has two straight and two crossed paths, clocked in pairs.
layout('chopper-amp','斩波稳定放大器',
 's:φ₁_a . . . . . . . s:φ₁_c',
 's:φ₂_a . . . D:A1 . . . s:φ₂_c',
 's:φ₂_b . . . . . . . s:φ₂_d',
 's:φ₁_b . . . . . . . s:φ₁_d');
for(const [top,lower,cross1,cross2] of [['φ₁_a','φ₁_b','φ₂_a','φ₂_b'],['φ₁_c','φ₁_d','φ₂_c','φ₂_d']]){
  const a=stem(top+'.l',-22,0),b=stem(lower+'.l',-22,0);
  const u=stem(top+'.r',22,0),v=stem(lower+'.r',22,0);
  elbow(a,cross1+'.l',true);elbow(b,cross2+'.l',true);
  elbow(stem(cross1+'.r',42,0),stem(v,20,0),true);
  elbow(u,cross2+'.r',true);
  if(top==='φ₁_a'){
    port(a,'VIP');port(b,'VIN');elbow('A1.u',stem(u,82,0));elbow('A1.d',stem(v,82,0));
  }else{
    elbow('A1.a',stem(a,-72,0));elbow('A1.b',stem(b,-72,0));port(u,'VO+',54);port(v,'VO−',54);
  }
}
await finish();

layout('limiting-amp','三级差分限幅放大器','D:A1 . . D:A2 . . D:A3');
for(const [first,second] of [['A1','A2'],['A2','A3']]){
  elbow(stem(first+'.a',62,0),second+'.u',true);elbow(stem(first+'.b',62,0),second+'.d',true);
}
port('A1.u','VIP');port('A1.d','VIN');port('A3.a','VO+',38);port('A3.b','VO−',38);
await finish();
}
