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
await save('common-source','电阻负载共源放大器',338,266,[
  pin(184,24,'VDD','start'),resistor(184,24,108,'RD'),
  path('M184 108V143 M184 119H250 M184 183V222'),
  mos(184,163,'n','M1'),gate(154,163,'VIN',false,35),
  dot(184,119),pin(250,119,'VOUT','start'),gnd(184,222),
].join('\n'));

await save('source-follower','NMOS 源极跟随器',346,280,[
  path('M184 24V57 M184 97V144 M184 118H252 M184 176V216'),
  mos(184,77,'n','M1'),gate(154,77,'VIN',false,35),pin(184,24,'VDD','start'),
  dot(184,118),pin(252,118,'VOUT','start'),
  biasCurrent(184,160,'IB'),gnd(184,216),
].join('\n'));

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

await save('resistive-diff','电阻负载差分放大器',455,302,[
  rail(109,324,28,'VDD'),
  resistor(126,28,113,'RD1'),resistor(304,28,113,'RD2'),
  path('M126 113V146 M304 113V146 M126 126H90 M304 126H347 M126 186V205H304V186 M215 205V239 M215 271V282'),
  mos(126,166,'n','M1'),mos(304,166,'n','M2',true),biasCurrent(215,255,'ITAIL'),
  gate(96,166,'VIN+'),gate(334,166,'VIN−',true),pin(90,126,'VOUT−'),pin(347,126,'VOUT+','start'),
  gnd(215,282),marks([[126,28],[304,28],[126,126],[304,126],[215,205]]),
].join('\n'));

await save('common-gate','共栅放大器',365,320,[
  pin(194,23,'VDD','start'),resistor(194,23,99,'RD'),
  path('M194 99V126 M194 109H254 M194 166V222 M194 182H129 M194 254V278'),
  mos(194,146,'n','M1'),gate(164,146,'VBIAS',false,20),biasCurrent(194,238,'IB'),
  pin(254,109,'VOUT','start'),pin(129,182,'VIN'),gnd(194,278),marks([[194,109],[194,182]]),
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
    const device = type === 'i' ? biasCurrent(x,y,name)
      : type === 'q' ? bjt(x,y,'n',name)
      : mos(x,y,type,name);
    const terminal = type === 'i' ? 16 : 20;
    return device + path(`M${x} ${y-38}V${y-terminal} M${x} ${y+terminal}V${y+38}`)
      + (control ? gate(x-30,y,control,false,14) : '');
  }).join('\n');
}

const branchCores = [
  ["pmos-cs","PMOS 共源放大器",[["VDD","p:M1:VIN","VOUT","r:RD","VSS"]]],
  ["active-load-cs","有源负载共源放大器",[["VDD","p:M2:VBP","VOUT","n:M1:VIN","VSS"]]],
  ["degenerated-cs","源极退化共源放大器",[["VDD","r:RD","VOUT","n:M1:VIN","","r:RS","VSS"]]],
  ["cascode-cs","NMOS 共源共栅放大器",[["VDD","r:RD","VOUT","n:M2:VCAS","","n:M1:VIN","VSS"]]],
  ["inverter-amp","CMOS 反相器放大器",[["VDD","p:M1:VIN","VOUT","n:M2:VIN","VSS"]]],
  ["class-b-buffer","互补源极跟随器",[["VDD","n:MN:VIN","VOUT","p:MP:VIN","VSS"]]],
  ["bjt-ce","BJT 共射放大器",[["VCC","r:RC","VOUT","q:Q1:VIN","VSS"]]],
  ["bjt-re-ce","发射极退化共射放大器",[["VCC","r:RC","VOUT","q:Q1:VIN","","r:RE","VSS"]]],
  ["bjt-cc","BJT 射极跟随器",[["VCC","q:Q1:VIN","VOUT","i:IB","VSS"]]],
  ["bjt-cb","BJT 共基放大器",[["VCC","r:RC","VOUT","q:Q1:VBIAS","VIN","i:IB","VSS"]]],
  ["bjt-cascode","BJT 共射共基放大器",[["VCC","r:RC","VOUT","q:Q2:VCAS","","q:Q1:VIN","VSS"]]],
  ["bjt-diff","BJT 差分放大器",[["VCC","r:RC1","VOUT−","q:Q1:VIN+","E"],["VCC","r:RC2","VOUT+","q:Q2:VIN−","E"],["E","i:ITAIL","VSS"]]],
  ["pmos-five-transistor","PMOS 输入五管 OTA",[["VDD","p:M5:VBP","TAIL"],["TAIL","p:M1:VIN+","MIR","n:M3:MIR","VSS"],["TAIL","p:M2:VIN−","VOUT","n:M4:MIR","VSS"]]],
  ["differential-mos-cascode","差分共源共栅放大器",[["VDD","r:RD1","VOUT−","n:M3:VCAS","","n:M1:VIN+","TAIL"],["VDD","r:RD2","VOUT+","n:M4:VCAS","","n:M2:VIN−","TAIL"],["TAIL","i:ITAIL","VSS"]]],
  ["nmos-mirror","基本 NMOS 电流镜",[["IIN / VG","n:M1:VG","VSS"],["IOUT","n:M2:VG","VSS"]]],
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

for (const [file,title,branches] of branchCores) {
  const pitch = 184;
  const longest = Math.max(...branches.map(nodes => nodes.length));
  await save(file,title,branches.length === 1 ? 292 : branches.length*pitch+28,
    35 + (longest-1)*38 + 33,
    branches.map((nodes,index) => branch((branches.length === 1 ? 150 : 120)+index*pitch,nodes)).join('\n'));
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

await save('rc-lowpass','一阶 RC 低通',420,209,[
  horizontalResistor(82,219,64,'R'),
  path('M219 64H332 M219 64V112 M219 156V179'),
  cap(219,112,156,'C'),pin(82,64,'VIN'),pin(332,64,'VOUT','start'),dot(219,64),gnd(219,179),
].join('\n'));

await save('sallen-key','Sallen–Key 二阶低通',548,314,[
  horizontalResistor(70,166,157,'R1'),horizontalResistor(166,287,157,'R2'),
  amp(333,170,'A1'),
  path('M287 157H333 M166 157V67H261 M261 67V92 M261 125V135H415V170 M391 170H467 M415 170V224H316V183H333 M287 157V203 M287 249V265'),
  cap(261,92,125,'C1'),cap(287,203,249,'C2'),gnd(287,265),
  pin(70,157,'VIN'),pin(467,170,'VOUT','start'),
  marks([[166,157],[287,157],[415,170]]),
].join('\n'));

await save('transmission-gate','CMOS 传输门',445,292,[
  `<g transform="translate(218 92) rotate(90)">${mos(0,0,'p','')}</g>`,
  `<g transform="translate(218 184) rotate(-90)">${mos(0,0,'n','')}</g>`,
  label(221,111,'MP'),label(221,171,'MN'),
  path('M198 92H132V184H198 M238 92H304V184H238 M78 138H132 M304 138H364 M218 62V41 M218 214V239'),
  marks([[132,138],[304,138]]),pin(78,138,'A'),pin(364,138,'B','start'),
  pin(218,41,'CLK̅','start'),pin(218,239,'CLK','start'),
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
