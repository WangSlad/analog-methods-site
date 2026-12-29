import { writeFile } from 'node:fs/promises';

// All drawings use the same textbook symbols. MOS bulk terminals are omitted.
// Coordinates for MOS terminals are x,y±20 and x±30,y for the gate.
const path = d => `<path d="${d}"/>`;
const arrow = d => `<path d="${d}" fill="currentColor" stroke="none"/>`;
const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="currentColor" stroke="none"/>`;
const label = (x, y, name, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}">${name.replaceAll('&','&amp;').replaceAll('<','&lt;')}</text>`;
const wire = (...points) => path(points.map(([x,y], index) => `${index ? 'L' : 'M'}${x} ${y}`).join(' '));
function mos(x, y, type, name, right = false) {
  // Analog Canvas textbook convention: the arrow sits on the source lead.
  // Mirroring this whole group moves the gate and source arrow together.
  const sourceArrow = type === 'n'
    ? arrow('M0.6 7L-8.7 3L-8.7 11Z')
    : arrow('M-13.7 -7L-4.4 -11L-4.4 -3Z');
  return `<g transform="translate(${x} ${y}) scale(${right ? -1 : 1} 1)">
    ${path('M-30 0H-19 M0 -20V-7H-15 M0 20V7H-15')}
    ${arrow('M-22 -9.5H-19V9.5H-22Z M-16.5 -12.5H-13.5V12.5H-16.5Z')}
    ${sourceArrow}
  </g>${label(x + (right ? -6 : 6), y+5, name, right ? 'end' : 'start')}`;
}
function bjt(x,y,type,name) {
  const pnp = type === 'p';
  const mark = pnp ? arrow('M-15 -6L-8 -14L-5 -8Z') : arrow('M0 12L-9 8L-5 4Z');
  return `<g transform="translate(${x} ${y})">${path('M-30 0H-15 M-15 -10V10 M-15 -6L0 -13V-20 M-15 6L0 13V20')}${mark}</g>${label(x+8,y+4,name)}`;
}

function resistor(x,a,b,name) {
  const y = (a+b)/2;
  return path(`M${x} ${a}V${y-14}l-5 3 10 4-10 4 10 4-10 4 10 4-5 3V${b}`) + label(x+8,y+4,name);
}
function cap(x,a,b,name) {
  const y=(a+b)/2;
  return path(`M${x} ${a}V${y-3}m-9 0h18m-18 6h18m-9 0V${b}`) + label(x+13,y+3,name);
}
function amp(x,y,name) {
  return path(`M${x} ${y-30}v60l58 -30z`) + label(x+6,y-10,'+') + label(x+6,y+16,'−') + label(x+22,y+4,name);
}
function gnd(x,y) {
  return path(`M${x-9} ${y}h18m-15 4h12m-9 4h6`);
}
function pin(x,y,name,side='end') {
  return `<circle cx="${x}" cy="${y}" r="2.4" fill="white"/>` + label(x+(side==='end'?-5:6), y-5,name,side);
}
function gate(x,y,name,right=false,length=16) {
  const end=x+(right?1:-1)*length;
  return wire([x,y],[end,y]) + pin(end,y,name,right?'start':'end');
}
function rail(left,right,y,name) {
  return wire([left,y],[right,y]) + label(right+6,y+4,name);
}
function marks(points) { return points.map(([x,y])=>dot(x,y)).join(''); }

async function save(file,title,width,height,body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title">
  <title id="title">${title}</title>
  <style>text{fill:#000;stroke:none;font:italic 13px Georgia,serif}</style>
  <g color="#000" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter">
    ${body}
  </g>
</svg>\n`;
  await writeFile(new URL(file+'.svg',import.meta.url),svg);
}

await save('telescopic','九管套筒式共源共栅 OTA',420,397,[
  rail(111,304,24,'VDD'),rail(115,305,369,'VSS'),
  path('M125 24V44 M290 24V44 M125 84V107 M290 84V107 M125 147V172 M290 147V172 M125 212V229 M290 212V229 M125 269V294H290V269 M205 294V315 M205 355V369'),
  // PMOS mirror control and diode-connected cascode control.
  path('M155 64H260 M175 64V96H125 M155 127H260 M175 127V159H125'),
  path('M155 192H260 M205 192V181'),
  path('M290 159H337'),
  marks([[125,24],[290,24],[175,64],[125,96],[175,127],[125,159],[205,192],[290,159],[205,294],[205,369]]),
  pin(205,181,'VBN','start'),pin(337,159,'VOUT','start'),
  mos(125,64,'p','M7',true),mos(290,64,'p','M8'),mos(125,127,'p','M5',true),mos(290,127,'p','M6'),
  mos(125,192,'n','M3',true),mos(290,192,'n','M4'),
  mos(125,249,'n','M1'),mos(290,249,'n','M2',true),mos(205,335,'n','M9'),
  gate(95,249,'VIP'),gate(320,249,'VIN',true),gate(175,335,'VBT'),
].join('\n'));

await save('folded','十一管折叠式共源共栅 OTA',596,355,[
  rail(91,502,25,'VDD'),rail(94,503,326,'VSS'),
  path('M107 25V47 M477 25V47 M107 87V115 M477 87V115 M107 115V137 M477 115V137 M107 177V200 M477 177V200 M107 240V253 M477 240V253 M107 293V326 M477 293V326'),
  path('M107 115H232V139 M477 115H352V139 M232 179V230H352V179 M292 230V253 M292 293V326'),
  path('M137 157H173 M447 157H411 M137 220H166V188H107 M166 220V206H417V220H447 M137 273H166V247H107 M166 273V305H420V273H447 M477 188H520'),
  marks([[107,25],[477,25],[107,115],[477,115],[107,188],[166,220],[107,247],[166,273],[477,188],[292,230],[107,326],[292,326],[477,326]]),
  mos(107,67,'p','M4',true),mos(477,67,'p','M5'),mos(107,157,'p','M6',true),mos(477,157,'p','M7'),
  mos(232,159,'n','M1'),mos(352,159,'n','M2',true),
  mos(107,220,'n','M10',true),mos(477,220,'n','M11'),mos(107,273,'n','M8',true),mos(477,273,'n','M9'),mos(292,273,'n','M3'),
  dot(173,157),dot(411,157),label(172,174,'VBN','end'),label(412,174,'VBN'),pin(520,188,'VOUT','start'),
  gate(137,67,'VBPS',true),gate(447,67,'VBPS'),gate(202,159,'VIP',false,5),gate(382,159,'VIN',true,5),gate(262,273,'VBT'),
].join('\n'));

await save('cmota','十管电流镜 OTA',626,277,[
  rail(95,478,25,'VDD'),rail(95,571,254,'VSS'),
  path('M105 25V53 M218 25V53 M350 25V53 M475 25V53 M105 93V125 M218 93V125 M350 93V125 M475 93V125 M105 165V179H218V165 M161 179V199 M161 239V254 M350 165V254 M475 165V254 M557 165V254 M105 107H151V73H135 M218 107H263V73H248 M475 108H421V145H445 M557 123H513V145H527 M350 108H382'),
  marks([[105,25],[218,25],[350,25],[475,25],[105,107],[218,107],[350,108],[475,108],[161,179],[161,254],[350,254],[475,254],[557,254]]),
  mos(105,73,'p','P1',true),mos(218,73,'p','P2',true),mos(350,73,'p','P3'),mos(475,73,'p','P4'),
  mos(105,145,'n','N1'),mos(218,145,'n','N2'),mos(350,145,'n','N4'),mos(475,145,'n','N3'),mos(557,145,'n','NB'),mos(161,219,'n','NT'),
  gate(75,145,'VIN'),gate(188,145,'FB'),gate(320,73,'XL'),gate(445,73,'XR'),gate(320,145,'Z'),
  gate(131,219,'BIAS'),pin(557,123,'BIAS','start'),pin(382,108,'OUT','start'),
  label(107,119,'XL'),label(220,119,'XR'),label(478,118,'Z'),
].join('\n'));

await save('kuijk','Kuijk 带隙基准温补核心',446,250,[
  rail(90,368,26,'VREF'),
  resistor(110,26,91,'R1'),resistor(231,26,91,'R2'),resistor(231,91,151,'RD'),
  path('M110 91V151 M110 91H159 M231 91H270V111H292 M292 85H268 M350 98H368V26 M80 171H74V211H110V191 M201 171H195V211H231V191'),
  bjt(110,171,'p','Q1'),bjt(231,171,'p','Q2'),amp(292,98,'EA'),
  marks([[110,26],[231,26],[110,91],[231,91],[110,211],[231,211]]),
  pin(159,91,'X','start'),pin(268,85,'X'),gnd(110,211),gnd(231,211),
  label(123,190,'1×'),label(244,190,'N×'),
].join('\n'));

await save('ptat','PTAT 电流源核心',500,265,[
  rail(89,400,25,'VDD'),
  path('M107 25V48 M237 25V48 M392 25V48 M107 88V151 M237 88V103 M237 151V172 M392 88V155 M137 68H176 M267 68H362 M107 103H158 M237 103H274V119H294 M294 145H278 M352 132H366V98H294V68 M77 171H70V216H107V191 M207 192H201V216H237V212'),
  resistor(237,103,151,'R'),bjt(107,171,'p','QH'),bjt(237,192,'p','QL × 8'),
  mos(107,68,'p','PA',true),mos(237,68,'p','PB',true),mos(392,68,'p','PO'),
  // Gate bus joins both supply branch devices at the same net.
  path('M176 68V43H294V68'),
  marks([[107,25],[237,25],[392,25],[107,103],[237,103],[176,68],[294,68],[107,216],[237,216]]),
  amp(294,132,'EA'),pin(158,103,'A','start'),pin(278,145,'A'),
  pin(392,155,'IPTAT','start'),gnd(107,216),gnd(237,216),
].join('\n'));

await save('miller','两级 Miller 补偿 OTA 核心',520,335,[
  rail(108,414,28,'VDD'),rail(110,414,303,'VSS'),
  path('M122 28V50 M246 28V50 M397 28V50 M122 90V141 M246 90V141 M397 90V189 M397 229V303 M122 181V208H246V181 M183 208V239 M183 279V303 M152 70H216 M182 70V109H122 M246 109H284V209H367 M397 116H451 M246 122H319V141 M319 177V189H397'),
  mos(122,70,'p','M3',true),mos(246,70,'p','M4'),mos(397,70,'p','M7'),
  mos(122,161,'n','M1'),mos(246,161,'n','M2',true),mos(397,209,'n','M6'),mos(183,259,'n','M5'),
  cap(319,141,177,'CC'),gate(92,161,'VIP'),gate(276,161,'VIN',true),gate(153,259,'VBN'),gate(367,70,'VBP'),pin(451,116,'VOUT','start'),
  marks([[122,28],[246,28],[397,28],[182,70],[122,109],[246,109],[246,122],[397,116],[397,189],[183,208],[183,303],[397,303]]),
].join('\n'));

await save('ldo','PMOS 低压差稳压器核心',439,263,[
  path('M300 25V51 M300 91V103H365 M300 103V121 M300 167V172 M300 172V184 M300 224V237 M124 114H148 M124 140H148 M206 127H232V71H270 M300 172H250'),
  mos(300,71,'p','MP'),resistor(300,121,167,'R1'),resistor(300,184,224,'R2'),amp(148,127,'EA'),
  marks([[300,103],[300,172]]),gnd(300,237),
  pin(300,25,'VIN','start'),pin(365,103,'VOUT','start'),pin(250,172,'VFB'),pin(124,114,'VFB'),pin(124,140,'VREF'),
].join('\n'));

function cmosInverter(x, name, bottom = 204) {
  return [
    mos(x,73,'p',name+'P'),mos(x,161,'n',name+'N'),
    path(`M${x} 30V53 M${x} 93V141 M${x} 181V${bottom} M${x-30} 73V161`),
    marks([[x,30],[x,117],[x,bottom],[x-30,117]]),
  ].join('\n');
}

await save('comparator','三级 CMOS 比较器信号通路',663,299,[
  rail(94,594,30,'VDD'),rail(94,594,273,'VSS'),
  path('M112 30V53 M235 30V53 M112 93V116 M235 93V116 M112 156V170H235V156 M172 170V220 M172 260V273 M142 73H205 M165 73V104H112 M235 104H314V117H368 M398 117H520 M550 117H605'),
  mos(112,73,'p','M3',true),mos(235,73,'p','M4'),
  mos(112,136,'n','M1'),mos(235,136,'n','M2',true),mos(172,240,'n','M5'),
  cmosInverter(398,'M6',273),cmosInverter(550,'M7',273),
  gate(82,136,'VIP'),gate(265,136,'VIN',true),gate(142,240,'VBN'),pin(605,117,'DOUT','start'),
  marks([[112,30],[235,30],[165,73],[112,104],[235,104],[172,170],[172,273]]),
].join('\n'));
await save('bootstrap','基础自举开关核心',480,225,[
  // Charge and track are nonoverlapping; switch labels are control phases.
  `<g transform="translate(254 128) rotate(90)">${mos(0,0,'n','')}</g>`,
  label(248,151,'MS'),path('M78 128H234 M274 128H374 M254 98V68H218 M175 68H134 M134 68V53 M134 21V15 M134 87V68 M134 119V169 M134 169H175 M218 169H228V128'),
  cap(134,87,119,'CB'),pin(78,128,'VIN'),pin(374,128,'VOUT','start'),pin(134,15,'VDD','start'),
  // Charge switches connect C top to VDD and C bottom to ground.
  path('M134 53l-13 -26 M134 169V181 M134 181l-13 19 M134 204V210 M175 68l35 -13 M175 169l35 -13'),
  marks([[134,68],[134,169],[228,128]]),gnd(134,210),
  label(102,43,'φCHG','end'),label(102,201,'φCHG','end'),label(181,46,'φTRACK'),label(181,198,'φTRACK'),
].join('\n'));

await save('ring','三级 CMOS 环形振荡器核心',553,266,[
  rail(90,466,30,'VDD'),rail(90,466,204,'VSS'),
  cmosInverter(117,'M1'),cmosInverter(267,'M2'),cmosInverter(417,'M3'),
  path('M117 117H237 M267 117H387 M417 117H485 M450 117V234H56V117H87'),
  dot(450,117),pin(485,117,'CLK','start'),
].join('\n'));
await save('brokaw','Brokaw 带隙基准核心',485,299,[
  rail(94,243,24,'VDD'),
  resistor(111,24,91,'R1'),resistor(231,24,91,'R2'),
  path('M111 91V126 M231 91V126 M111 91H158 M231 91H264 M81 146H67 M201 146H183 M111 166V230H231 M231 220V230 M294 105H278 M294 131H278 M352 118H388'),
  resistor(231,166,220,'RΔ'),resistor(166,230,276,'RΣ'),
  bjt(111,146,'n','Q1'),bjt(231,146,'n','Q2 × N'),amp(294,118,'EA'),
  marks([[111,24],[231,24],[111,91],[231,91],[166,230]]),
  pin(158,91,'C1','start'),pin(264,91,'C2','start'),pin(278,105,'C1'),pin(278,131,'C2'),
  pin(67,146,'VREF'),pin(183,146,'VREF'),pin(388,118,'VREF','start'),gnd(166,276),
].join('\n'));





// Additional textbook cores for the amplifier and reference categories.
function biasCurrent(x,y,name) {
  return `<circle cx="${x}" cy="${y}" r="16"/>` +
    path(`M${x} ${y-9}v15m-4-5 4 5 4-5`) + label(x+22,y+4,name);
}

await save('five-transistor','五管 CMOS OTA',435,297,[
  rail(115,301,26,'VDD'),
  path('M125 26V51 M291 26V51 M125 91V142 M291 91V142 M155 71H261 M181 71V113H125 M291 113H351 M125 182V205H291V182 M208 205V220 M208 260V272'),
  mos(125,71,'p','M3',true),mos(291,71,'p','M4'),
  mos(125,162,'n','M1'),mos(291,162,'n','M2',true),mos(208,240,'n','M5'),
  gate(95,162,'VIN+'),gate(321,162,'VIN−',true),gate(178,240,'VBN'),
  pin(351,113,'VOUT','start'),gnd(208,272),
  marks([[125,26],[291,26],[181,71],[125,113],[291,113],[208,205]]),
].join('\n'));

await save('beta-multiplier','MOS β 倍增恒跨导偏置',460,336,[
  rail(111,384,24,'VDD'),
  path('M125 24V48 M295 24V48 M378 24V48 M125 88V152 M295 88V152 M378 88V138 M155 68H265 M184 68V114H125 M325 68H348 M325 68V52H265V68 M155 172H265 M227 172V129H295 M125 192V301 M295 192V211'),
  mos(125,68,'p','M1',true),mos(295,68,'p','M2'),mos(378,68,'p','M5'),
  mos(125,172,'n','M3',true),mos(295,172,'n','M4 (K×)'),
  resistor(295,211,301,'RS'),gnd(125,301),gnd(295,301),pin(378,138,'IREF','start'),
  marks([[125,24],[295,24],[378,24],[184,68],[265,68],[125,114],[227,172],[295,129]]),
].join('\n'));

await save('widlar','Widlar 电流源',428,314,[
  pin(138,22,'VDD','start'),resistor(138,22,115,'RREF'),
  path('M138 115V157 M138 124H89V177H108 M89 177H69V216H270V177H295 M325 110V157 M138 197V280 M325 197V211'),
  bjt(138,177,'n','Q1'),bjt(325,177,'n','Q2'),resistor(325,211,280,'RE'),
  pin(325,110,'IOUT','start'),gnd(138,280),gnd(325,280),marks([[138,124],[89,177]]),
].join('\n'));

await save('wilson','Wilson 双极电流镜',445,328,[
  path('M126 31V182 M126 95H257V76H286 M316 26V56 M316 96V150H218 M218 150V182 M218 150H103V202H96 M103 202V243H188V202 M126 222V287 M218 222V287'),
  bjt(126,202,'n','Q2'),bjt(218,202,'n','Q1'),bjt(316,76,'n','Q3'),
  pin(126,31,'IIN','start'),pin(316,26,'IOUT','start'),gnd(126,287),gnd(218,287),
  marks([[126,95],[218,150],[103,202]]),
].join('\n'));

await save('vbe-reference','VBE 电压基准',338,279,[
  pin(175,23,'VDD','start'),path('M175 23V49 M175 81V169 M175 112H233 M175 126H127V189H145 M175 209V233'),
  biasCurrent(175,65,'IB'),bjt(175,189,'n','Q1'),
  pin(233,112,'VREF','start'),gnd(175,233),marks([[175,112],[175,126]]),
].join('\n'));


// Draw vertical branches using the same terminal geometry as the authored cores.
// Repeated node names denote connections between branches or to device gates.
function branch(x, nodes) {
  const top = 35;
  const pitch = 76;
  const last = nodes.length - 1;
  return nodes.map((item, index) => {
    if (index % 2 === 0) {
      const y = top + index * pitch / 2;
      if (!item) return '';
      if (item === 'VSS') return gnd(x, y);
      if (index === 0 || index === last) return pin(x, y, item, 'start');
      return dot(x, y) + wire([x,y],[x+25,y]) + pin(x+25,y,item,'start');
    }
    const [type, name, control] = item.split(':');
    const y = top + index * pitch / 2;
    if (type === 'r') return resistor(x,y-38,y+38,name);
    if (type === 'c') return cap(x,y-38,y+38,name);
    const device = type === 'i' ? biasCurrent(x,y,name)
      : type === 'q' ? bjt(x,y,'n',name)
      : mos(x,y,type,name);
    const terminal = type === 'i' ? 16 : 20;
    return device + path(`M${x} ${y-38}V${y-terminal} M${x} ${y+terminal}V${y+38}`)
      + (control ? gate(x-30,y,control,false,14) : '');
  }).join('\n');
}

const branchCores = [
  ["fd-telescopic","全差分套筒式 OTA",[["VDD","p:M7:VBP","","p:M5:VPC","VO−","n:M3:VNC","","n:M1:VIP","TAIL"],["VDD","p:M8:VBP","","p:M6:VPC","VO+","n:M4:VNC","","n:M2:VIN","TAIL"],["TAIL","n:M9:VBT","VSS"]]],
  ["fd-folded","全差分折叠式 OTA",[["VDD","p:M4:VBP","FL","p:M6:VBF","VO−","n:M10:VNC","","n:M8:VBN","VSS"],["VDD","p:M5:VBP","FR","p:M7:VBF","VO+","n:M11:VNC","","n:M9:VBN","VSS"],["FL","n:M1:VIP","TAIL"],["FR","n:M2:VIN","TAIL"],["TAIL","n:M3:VBT","VSS"]]],
  ["gain-boost-ota","增益增强套筒式 OTA",[["VDD","p:M7:VBP","","p:M5:VPC","VO−","n:M3:GC","XL","n:M1:VIP","TAIL"],["VDD","p:M8:VBP","","p:M6:VPC","VO+","n:M4:VNC","","n:M2:VIN","TAIL"],["TAIL","n:M9:VBT","VSS"]]],
  ["fd-miller","全差分两级 Miller OTA",[["VDD","p:M3:VBP1","X1","n:M1:VIP","TAIL"],["VDD","p:M4:VBP1","X2","n:M2:VIN","TAIL"],["TAIL","n:M5:VBT","VSS"],["VDD","p:M7:VBP","VO+","n:M6:X1","VSS"],["VDD","p:M9:VBP","VO−","n:M8:X2","VSS"],["X1","c:CC1","VO+"],["X2","c:CC2","VO−"]]],
  ["complementary-input","轨到轨互补输入跨导级",[["VDD","p:MP0:VBP","TP"],["TP","p:MP1:VIP","IP1"],["TP","p:MP2:VIN","IP2"],["IN1","n:MN1:VIP","TN"],["IN2","n:MN2:VIN","TN"],["TN","n:MN0:VBN","VSS"]]],
  ["gilbert","Gilbert 双平衡混频器",[["VDD","r:RD1","VO+","n:M3:LO+","X"],["VO−","n:M4:LO−","X"],["VO−","n:M5:LO+","Y"],["VDD","r:RD2","VO−","n:M6:LO−","Y"],["X","n:M1:RF+","TAIL"],["Y","n:M2:RF−","TAIL"],["TAIL","n:M7:VBT","VSS"]]],
  ["recycling-folded","交叉电流复用折叠 OTA",[["VDD","p:P1:VBP","FL","p:F1:VF","MIR","n:N1:MIR","VSS"],["VDD","p:P2:VBP","FR","p:F2:VF","VO","n:N2:MIR","VSS"],["FL","n:MA1:VIP","TAIL"],["FR","n:MB1:VIN","TAIL"],["VDD","p:PA:LA","LA","n:MA2:VIP","TAIL"],["VDD","p:PB:LB","LB","n:MB2:VIN","TAIL"],["VDD","p:PAK:LA","FR"],["VDD","p:PBK:LB","FL"],["TAIL","n:MT:VBT","VSS"]]],
  ["inverter-ota","全差分互补反相 OTA",[["VDD","p:MP1:VIP","VO−","n:MN1:VIP","VS"],["VDD","p:MP2:VIN","VO+","n:MN2:VIN","VS"],["VS","n:MT:VCTRL","VSS"]]],
  ["regulated-mirror","稳压共栅电流镜",[["IIN / VG","n:M1:VG","VSS"],["IOUT","n:M3:GC","X","n:M2:VG","VSS"]]],

  ["differential-mos-cascode","差分共源共栅放大器",[["VDD","r:RD1","VOUT−","n:M3:VCAS","","n:M1:VIN+","TAIL"],["VDD","r:RD2","VOUT+","n:M4:VCAS","","n:M2:VIN−","TAIL"],["TAIL","i:ITAIL","VSS"]]],
  ["pmos-mirror","基本 PMOS 电流镜",[["VDD","p:M1:VG","IIN / VG"],["VDD","p:M2:VG","IOUT"]]],
  ["bjt-mirror","基本 BJT 电流镜",[["IIN / VB","q:Q1:VB","VSS"],["IOUT","q:Q2:VB","VSS"]]],
  ["nmos-cascode-mirror","NMOS 共栅电流镜",[["IIN / VC","n:M3:VC","VG","n:M1:VG","VSS"],["IOUT","n:M4:VC","","n:M2:VG","VSS"]]],
  ["wide-swing-mirror","宽摆幅 NMOS 共栅电流镜",[["IIN / VG","n:M1:VG","VSS"],["IOUT","n:M3:VC","","n:M2:VG","VSS"]]],
  ["degenerated-mirror","源极退化 MOS 电流镜",[["IIN / VG","n:M1:VG","","r:RS1","VSS"],["IOUT","n:M2:VG","","r:RS2","VSS"]]],
  ["beta-helper-mirror","基极电流补偿镜",[["IIN / VR","q:Q1:VB","VSS"],["IOUT","q:Q2:VB","VSS"],["VCC","q:Q3:VR","VB"]]],
  ["vgs-reference","VGS 电压基准",[["VDD","i:IB","VREF","n:M1:VREF","VSS"]]],
  ["delta-vgs","ΔVGS 电压基准",[["VDD","i:IB","V1","n:M1:V1","VSS"],["VDD","i:IB","V2","n:M2 (K×):V2","VSS"]]],
  ["delta-vbe","ΔVBE 电压基准",[["VDD","i:IB","V1","q:Q1:V1","VSS"],["VDD","i:IB","V2","q:Q2 (N×):V2","VSS"]]],
  ["vbe-multiplier","VBE 倍增电压基准",[["IBIAS / VREF","q:Q1:VB","VSS"],["VREF","r:R1","VB","r:R2","VSS"]]],
];

const auxiliary = {
  'gain-boost-ota': () => amp(116,130,'A')+path('M87 117H116 M87 143H116 M174 130H223')+pin(87,117,'VSET')+pin(87,143,'XL')+pin(223,130,'GC','start'),
  'regulated-mirror': () => amp(116,130,'A')+path('M87 117H116 M87 143H116 M174 130H223')+pin(87,117,'VSET')+pin(87,143,'X')+pin(223,130,'GC','start'),
};

for (const [file,title,branches] of branchCores) {
  const pitch = 162;
  const columns = Math.min(4,branches.length);
  const rowHeight = 70 + (Math.max(...branches.map(nodes => nodes.length))-1)*38;
  const extra = auxiliary[file];
  const body = branches.map((nodes,index) =>
    `<g transform="translate(0 ${Math.floor(index/columns)*rowHeight})">${branch(
      102+(index%columns)*pitch,nodes)}</g>`);
  if (extra) body.push(`<g transform="translate(${columns*pitch} 0)">${extra()}</g>`);
  await save(file,title,columns*pitch+42+(extra?190:0),
    Math.ceil(branches.length/columns)*rowHeight,body.join('\n'));
}
await save('opamp-current-sink','运放控制恒流下拉',435,313,[
  amp(130,111,'EA'),mos(294,111,'n','M1'),
  path('M103 98H130 M188 111H264 M294 50V91 M294 131V172 M294 172H212V155H111V124H130 M294 252V271'),
  resistor(294,172,252,'RS'),gnd(294,271),dot(294,172),
  pin(103,98,'VREF'),pin(294,50,'IOUT','start'),
].join('\n'));

function horizontalResistor(a,b,y,name) {
  const center=(a+b)/2;
  return path(`M${a} ${y}H${center-14}l3-5 4 10 4-10 4 10 4-10 4 10 3-5H${b}`) + label(center,y-12,name,'middle');
}

await save('sallen-key','Sallen–Key 二阶低通',548,314,[
  horizontalResistor(70,166,157,'R1'),horizontalResistor(166,287,157,'R2'),
  amp(333,170,'A1'),
  path('M287 157H333 M166 157V67H261 M261 67V92 M261 125V135H415V170 M391 170H467 M415 170V224H316V183H333 M287 157V203 M287 249V265'),
  cap(261,92,125,'C1'),cap(287,203,249,'C2'),gnd(287,265),
  pin(70,157,'VIN'),pin(467,170,'VOUT','start'),
  marks([[166,157],[287,157],[415,170]]),
].join('\n'));

await save('rc-relaxation','RC 弛张振荡器',540,350,[
  amp(290,205,'CMP'),
  // Positive input is the divider midpoint. Negative input is the RC node.
  path('M348 205H467 M439 205V77H346 M218 77H165V218H290 M165 218V245 M165 302V315 M439 205V135H357 M246 135H226V192H290 M226 192V245 M226 302V315'),
  horizontalResistor(218,346,77,'RT'),horizontalResistor(246,357,135,'R1'),
  resistor(226,245,302,'R2'),cap(165,245,302,'CT'),
  marks([[439,205],[439,135],[165,218],[226,192]]),
  pin(467,205,'VOUT','start'),gnd(165,315),gnd(226,315),
].join('\n'));

function moduleBox(x,y,width,height,name) {
  return path(`M${x} ${y}h${width}v${height}h-${width}z`) + label(x+width/2,y+height/2+4,name,'middle');
}

await save('ct-cmfb','连续时间共模反馈',475,270,[
  pin(93,32,'VO+','start'),pin(93,221,'VO−','start'),
  resistor(93,32,122,'R'),resistor(93,122,221,'R'),
  amp(244,135,'EA'),path('M93 122H244 M174 148H244 M302 135H382'),
  dot(93,122),pin(174,148,'VCM_REF'),pin(382,135,'VCM_CTRL','start'),
].join('\n'));

await save('sc-cmfb','开关电容共模反馈',610,335,[
  label(34,30,'φ1: sample'), label(325,30,'φ2: sense'),
  ...[70,360].map((x,index)=>{
    const y=127;
    return [
      cap(x,y-37,y+43,'C1'),cap(x+145,y-37,y+43,'C2'),
      path(`M${x} ${y+43}V216H${x+145}V${y+43} M${x+72} 216V251`),
      pin(x,y-37,index?'VO+':'VCM_REF','start'),
      pin(x+145,y-37,index?'VO−':'VCM_REF','start'),
      dot(x+72,216),pin(x+72,251,index?'VCM_CTRL':'VBIAS','start'),
    ].join('');
  }),
  label(305,303,'same capacitors in both phases','middle'),
].join('\n'));

await save('rz-miller','调零电阻两级 Miller OTA',525,265,[
  moduleBox(95,101,107,55,'OTA 1'),moduleBox(310,101,107,55,'CS 2 (−)'),
  pin(60,115,'VIP'),pin(60,141,'VIN'),pin(461,128,'VOUT','start'),
  path('M60 115H95 M60 141H95 M202 128H310 M417 128H461 M244 128V190H278 M350 190H393V224H439V128'),
  horizontalResistor(278,350,190,'RZ'),cap(393,190,224,'CC'),
  marks([[244,128],[439,128]]),label(249,121,'X'),
].join('\n'));

await save('three-stage-nmc','嵌套 Miller 三级放大器',620,320,[
  moduleBox(90,113,95,54,'A1 (+)'),moduleBox(245,113,95,54,'A2 (+)'),moduleBox(400,113,94,54,'A3 (−)'),
  pin(52,140,'VIN'),pin(549,140,'VOUT','start'),
  path('M52 140H90 M185 140H245 M340 140H400 M494 140H549 M213 140V203 M520 140V283 M369 140V58H418 M418 99H520V140'),
  // Outer capacitor between X1 and output. Inner capacitor between X2 and output.
  path('M213 203V248H475 M475 283H520'),
  cap(475,248,283,'CO'),
  cap(418,58,99,'CI'),
  marks([[213,140],[369,140],[520,140]]),label(216,132,'X1'),label(371,132,'X2'),
].join('\n'));

await save('class-ab-output','Class AB 推挽输出级',482,318,[
  mos(340,78,'p','MP'),mos(340,238,'n','MN'),
  path('M340 24V58 M340 98V218 M340 258V283 M340 159H402 M310 78H205V105 M310 238H205V207 M149 238H205'),
  moduleBox(163,105,84,102,'VAB'),
  pin(340,24,'VDD','start'),pin(149,238,'VIN'),pin(402,159,'VOUT','start'),gnd(340,283),
  dot(340,159),dot(205,238),
].join('\n'));

await save('chopper-amp','斩波稳定放大器',620,245,[
  moduleBox(101,95,94,64,'CHOP 1'),moduleBox(250,95,95,64,'OTA'),moduleBox(400,95,94,64,'CHOP 2'),
  path('M65 113H101 M65 141H101 M195 113H250 M195 141H250 M345 113H400 M345 141H400 M494 113H543 M494 141H543 M148 159V193H447V159 M298 193V211'),
  pin(65,113,'VIN+'),pin(65,141,'VIN−'),pin(543,113,'VO+','start'),pin(543,141,'VO−','start'),
  pin(298,211,'CLK','start'),dot(298,193),
].join('\n'));

await save('instrumentation','三运放仪表放大器',650,365,[
  amp(139,99,'A1'),amp(139,247,'A2'),
  moduleBox(440,142,123,63,'DIFF AMP'),
  path('M75 86H139 M75 234H139 M139 112H110V137H209 M139 260H110V286H209 M197 99H265V118 M197 247H289V265 M209 137V151 M209 230V286 M265 118H307V197H440 M289 265H377V151H440 M563 173H606'),
  horizontalResistor(209,265,118,'RF1'),horizontalResistor(209,289,265,'RF2'),
  path('M209 118V137 M209 265V286'),
  resistor(209,151,230,'RG'),marks([[209,137],[209,265],[265,118],[289,265]]),
  pin(75,86,'VIP'),pin(75,234,'VIN'),pin(606,173,'VOUT','start'),
  label(501,223,'matched resistor ratios','middle'),
].join('\n'));

await save('tia','电阻反馈跨阻放大器',493,289,[
  amp(247,135,'A1'),horizontalResistor(155,338,211,'RF'),
  path('M133 122H247 M77 148H247 M155 148V211 M305 135H405 M338 135V211'),
  pin(133,122,'VREF'),pin(77,148,'IIN'),pin(405,135,'VOUT','start'),marks([[155,148],[338,135]]),
].join('\n'));

await save('limiting-amp','三级差分限幅放大器',630,240,[
  ...[90,254,418].map((x,i)=>moduleBox(x,92,101,64,'CML '+(i+1))+
    path(`M${x+50} 156V196`)+pin(x+50,196,'VB'+(i+1),'start')),
  path('M53 110H90 M53 136H90 M191 110H254 M191 136H254 M355 110H418 M355 136H418 M519 110H566 M519 136H566'),
  pin(53,110,'VIP'),pin(53,136,'VIN'),pin(566,110,'VO+','start'),pin(566,136,'VO−','start'),
].join('\n'));

await save('gm-c-filter','全差分 Gm–C 积分器',525,270,[
  moduleBox(147,88,120,81,'OTA · gm'),path('M92 108H147 M92 149H147 M267 108H398V121 M267 149H325V209H398V165 M398 108H436 M398 209H436'),
  cap(398,121,165,'CD'),marks([[398,108],[398,209]]),
  pin(92,108,'VIP'),pin(92,149,'VIN'),pin(436,108,'VO+','start'),pin(436,209,'VO−','start'),
].join('\n'));

function phaseSwitch(x,y,name) {
  return path(`M${x} ${y}l27 -12`) + pin(x,y,'') + pin(x+32,y,'') + label(x+16,y-18,name,'middle');
}

await save('sc-integrator','开关电容积分器',643,360,[
  amp(443,186,'A1'),
  phaseSwitch(124,104,'φ1'),phaseSwitch(124,241,'φ2'),
  phaseSwitch(281,241,'φ1'),phaseSwitch(281,199,'φ2'),
  path('M80 104H124 M80 241H124 M156 104H179V144H219 M156 241H179V144 M219 188V199H281 M219 199V241H281 M313 241H354 M313 199H443 M411 173H443 M501 186H558 M380 199V91H449 M449 142H529V186'),
  cap(219,144,188,'CS'),cap(449,91,142,'CF'),
  marks([[179,144],[219,199],[380,199],[529,186]]),
  pin(80,104,'VIN'),pin(80,241,'VCM'),pin(354,241,'VCM','start'),
  pin(411,173,'VCM'),pin(558,186,'VOUT','start'),
].join('\n'));
