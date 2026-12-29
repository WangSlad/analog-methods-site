function coreDiagram(name, credit, note) {
  return { image: `diagrams/${name}.svg?v=50-mos`, credit, note };
}

const diagrams = {
  telescopic: coreDiagram('telescopic', '方法包参考网表', 'v008 单端九管核心。VBN、VBT 作为外部偏置端口。'),
  folded: coreDiagram('folded', '方法包参考网表', 'v008 十一管核心。VBPS、VBN、VBT 作为外部偏置端口。'),
  bandgap: coreDiagram('kuijk', '方法包参考网表', 'Kuijk 温补核心。三角符号代表误差放大器，启动、补偿及放大器内部偏置见包内网表。'),
  cmota: coreDiagram('cmota', '方法包参考网表', 'v010 十管核心。XL、XR、Z 和 BIAS 的同名标注表示同一电气节点。'),
  ptat: coreDiagram('ptat', 'v014 参考网表', '保留 PMOS 镜像、PNP 面积比和设定电阻。放大器用三角符号表示，启动与补偿见包内网表。'),
  miller: coreDiagram('miller', '方法包参考网表', '七管单端核心。Miller 电容跨接第一级输出和 VOUT，VBN、VBP 为外部偏置端。'),
  ldo: coreDiagram('ldo', '基础拓扑示意', '只画 PMOS 调整管、外部参考、误差放大器和反馈分压。'),
  comparator: coreDiagram('comparator', '基础拓扑示意', '一级带有源负载的 CMOS 差分增益级，加两级 CMOS 反相器。'),
  bootstrap: coreDiagram('bootstrap', '基础拓扑示意', '保留主采样管、自举电容及充电和跟踪开关。开关用理想符号表示，由不重叠的充电与跟踪相位控制。'),
  ring: coreDiagram('ring', '基础拓扑示意', '三个 CMOS 反相器组成振荡环路。'),
  brokaw: coreDiagram('brokaw', '基础拓扑示意', '保留双极管、集电极电阻、发射极电阻及误差放大器。'),
};
const performance = {
  miller: {
    values: [['开环增益', '81.84 dB'], ['单位增益带宽', '14.52 MHz'], ['相位裕度', '64.83°'], ['核心功耗', '292.18 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2 pF',
    source: '随包参考基线，瞬态最大步长 0.2 ns 复验。数据见包内 qualification.json 的 baseline_fine。',
  },
  telescopic: {
    values: [['开环增益', '90.32 dB'], ['单位增益带宽', '20.61 MHz'], ['相位裕度', '72.46°'], ['核心功耗', '48.71 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2 pF',
    source: 'v008 均衡方案，输入共模 0.7 V，理想外加偏置。1% 建立最慢 27.07 ns。数据见包内 PROFILES.json 的 balanced / step01。',
  },
  folded: {
    values: [['开环增益', '88.34 dB'], ['单位增益带宽', '28.31 MHz'], ['相位裕度', '76.83°'], ['核心功耗', '129.32 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2 pF',
    source: 'v008 默认方案，输入共模 0.9 V，理想外加偏置。1% 建立最慢 23.65 ns。数据见包内 PROFILES.json 的 default / fine_step_metrics。',
  },
  bandgap: {
    values: [['基准电压', '1.162 V'], ['温度系数', '38.58 ppm/°C'], ['静态电流', '55.64 µA'], ['相位裕度', '92.69°']],
    condition: 'TT · 1.8 V · 标称工况',
    source: '稳健版基准电压与静态电流取 27 °C。32 个测试工况均通过，所测工况中最高温度系数为 95.57 ppm/°C，最低相位裕度为 66.83°。数据见包内 qualification.json。',
  },
  cmota: {
    values: [['低频增益', '48.15 dB'], ['交越频率', '42.61 MHz'], ['相位裕度', '70.58°'], ['功耗', '293.42 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2.75 pF',
    source: 'v010 高速例，外部参考电流 15 µA，跨导 0.798 mS。上升和下降建立时间分别为 9.70 ns 和 10.14 ns。数据见包内 README.md 的高速固定电路。',
  },
  ptat: {
    values: [['27 °C 输出', '5.0001 µA'], ['温度斜率', '17.49 nA/K'], ['最坏 PTAT 偏差', '1.53%'], ['上电建立', '0.19 µs']],
    condition: 'TT · 1.72 V · 输出钳位 0.8 V',
    source: 'v014 nominal 方案，第 4 个候选通过。PTAT 偏差取 −40 至 125 °C 八个离散温点相对理想 PTAT 的最大绝对偏差。数据见 verified/nominal/result.json。',
  },
};
// 增加条目时，为已形成方法包的电路填写 file；图源信息在 diagram 中维护。
const circuits = [
  {
    id: 'telescopic', title: '套筒式共源共栅 OTA', english: 'Telescopic Cascode OTA', group: '放大器',
    tags: ['SMIC180', '单级', 'v008'],
    detail: '方法包针对 NMOS 输入、单端输出的九管套筒式核心，提供参考网表与参数搜索流程。',
    file: 'telescopic-ota-v008.zip',
    diagram: diagrams.telescopic,
    performance: performance.telescopic,
  },
  {
    id: 'folded', title: '折叠式共源共栅 OTA', english: 'Folded Cascode OTA', group: '放大器',
    tags: ['SMIC180', '理想偏置', 'v008'],
    detail: '方法包面向固定的 11 管核心与理想外加偏置，适用条件以包内测试记录为准。',
    file: 'folded-ota-v008.zip',
    diagram: diagrams.folded,
    performance: performance.folded,
  },
  {
    id: 'bandgap', title: '经典 BJT 带隙基准', english: 'Kuijk Bandgap Reference', group: '偏置与基准',
    tags: ['SMIC180', 'Kuijk', '稳健版'],
    detail: '稳健版使用 PNP 发射极面积比生成 PTAT 分量，并通过 CTAT 与 PTAT 叠加生成基准电压。ZIP 内含方法、参考网表、仿真运行脚本与工况验证记录。',
    file: 'kuijk-bandgap-robust.zip',
    diagram: diagrams.bandgap,
    performance: performance.bandgap,
  },
  {
    id: 'cmota', title: '电流镜 OTA', english: 'Current Mirror OTA', group: '放大器',
    tags: ['SMIC180', '电流镜负载', 'v010'],
    detail: 'v010 包含尺寸选取、测试台生成、运行脚本和示例设计。原理图用相同网名表示跨列连接。',
    file: 'cmota-v010.zip',
    diagram: diagrams.cmota,
    performance: performance.cmota,
  },
  {
    id: 'ptat', title: 'PTAT 电流源', english: 'PTAT Current Reference', group: '偏置与基准',
    tags: ['SMIC180', '温度补偿', 'v014'],
    detail: '下载包为现有 v014 交接版本，包含具体实现材料。',
    file: 'ptat-v014.zip',
    diagram: diagrams.ptat,
    performance: performance.ptat,
  },
  {
    id: 'miller', title: '两级 Miller 补偿 OTA', english: 'Two-Stage Miller Amplifier', group: '放大器',
    tags: ['SMIC180', 'Miller 补偿', '两级'],
    detail: '方法包适用于固定七管核心、外部理想偏置及已测工况。提供尺寸设计规则、Spectre 测试台与复用示例。',
    file: 'miller-ota-smic180.zip',
    diagram: diagrams.miller,
    performance: performance.miller,
  },
  {
    id: 'ldo', title: 'PMOS 低压差稳压器', english: 'PMOS-Pass LDO', group: '电源管理',
    tags: ['LDO', '负反馈'],
    detail: '可进一步研究环路稳定性、负载瞬态与电源抑制比。',
    diagram: diagrams.ldo,
  },
  {
    id: 'comparator', title: '三级 CMOS 比较器', english: 'Three-Stage CMOS Comparator', group: '比较与采样',
    tags: ['比较器', 'CMOS'],
    detail: '可进一步研究偏置、失调、判决延迟和输入回踢。',
    diagram: diagrams.comparator,
  },
  {
    id: 'bootstrap', title: '自举开关', english: 'Bootstrapped Switch', group: '比较与采样',
    tags: ['开关', '自举'],
    detail: '自举开关的主要权衡包括导通电阻、充电时间和器件端电压。',
    diagram: diagrams.bootstrap,
  },
  {
    id: 'ring', title: '三级环形振荡器', english: 'Three-Stage Ring Oscillator', group: '时钟与振荡',
    tags: ['环形振荡', 'CMOS'],
    detail: '三个 CMOS 反相器首尾相连，形成振荡环路。',
    diagram: diagrams.ring,
  },
  {
    id: 'brokaw', title: 'Brokaw 带隙基准', english: 'Brokaw Bandgap Reference', group: '偏置与基准',
    tags: ['BJT', '带隙'],
    detail: '可作为 Kuijk 带隙基准的对照拓扑。',
    diagram: diagrams.brokaw,
  },
  {
    id: 'common-source', title: '电阻负载共源放大器', english: 'Resistively Loaded Common Source', group: '放大器',
    tags: ['共源', '电压增益'],
    diagram: coreDiagram('common-source', '基础拓扑示意', '单只 NMOS 与漏极电阻组成反相增益级。'),
  },
  {
    id: 'source-follower', title: 'NMOS 源极跟随器', english: 'NMOS Source Follower', group: '放大器',
    tags: ['共漏', '缓冲器'],
    diagram: coreDiagram('source-follower', '基础拓扑示意', '输出取自源极，偏置用理想电流源表示。'),
  },
  {
    id: 'five-transistor', title: '五管 CMOS OTA', english: 'Five-Transistor CMOS OTA', group: '放大器',
    tags: ['单级', '电流镜负载'],
    diagram: coreDiagram('five-transistor', '基础拓扑示意', 'NMOS 差分输入对、PMOS 电流镜负载和外部偏置的尾管，单端输出。'),
  },
  {
    id: 'resistive-diff', title: '电阻负载差分放大器', english: 'Resistively Loaded Differential Pair', group: '放大器',
    tags: ['差分', '电阻负载'],
    diagram: coreDiagram('resistive-diff', '基础拓扑示意', '共用尾电流源的 NMOS 差分对，从两个漏极读出差分信号。'),
  },
  {
    id: 'common-gate', title: '共栅放大器', english: 'Common-Gate Amplifier', group: '放大器',
    tags: ['共栅', '低输入阻抗'],
    diagram: coreDiagram('common-gate', '基础拓扑示意', '输入取自源极，栅极由外部偏置固定，漏极接电阻负载。'),
  },
  {
    id: 'beta-multiplier', title: 'MOS β 倍增偏置源', english: 'MOS Beta-Multiplier Reference', group: '偏置与基准',
    tags: ['恒跨导', '自偏置'],
    diagram: coreDiagram('beta-multiplier', '基础拓扑示意', 'PMOS 电流镜令两支路电流近似相等，NMOS 尺寸比与源极电阻设定电流。图中省略启动支路。'),
  },
  {
    id: 'widlar', title: 'Widlar 电流源', english: 'Widlar Current Source', group: '偏置与基准',
    tags: ['BJT', '电流基准'],
    diagram: coreDiagram('widlar', '基础拓扑示意', '双极电流镜的输出支路串接发射极电阻，可用较大的参考电流生成较小的输出电流。'),
  },
  {
    id: 'wilson', title: 'Wilson 双极电流镜', english: 'Wilson BJT Current Mirror', group: '偏置与基准',
    tags: ['BJT', '电流镜'],
    diagram: coreDiagram('wilson', '基础拓扑示意', '三只 NPN 形成局部反馈，提高小信号输出电阻。IIN 与 IOUT 为外部电流端。'),
  },
  {
    id: 'vbe-reference', title: 'VBE 电压基准', english: 'VBE Voltage Reference', group: '偏置与基准',
    tags: ['BJT', 'CTAT'],
    diagram: coreDiagram('vbe-reference', '基础拓扑示意', '恒流偏置下的二极管接法 NPN，以基极与发射极间电压作为 CTAT 电压基准。'),
  },
  {
    id: 'pmos-cs', title: 'PMOS 共源放大器', english: 'PMOS Common Source', group: '放大器',
    tags: ['共源'],
    diagram: coreDiagram('pmos-cs', '基础拓扑示意', 'PMOS 源极接电源，漏极通过电阻接地，从漏极读取反相输出。'),
  },
  {
    id: 'active-load-cs', title: '有源负载共源放大器', english: 'Active-Load Common Source', group: '放大器',
    tags: ['有源负载'],
    diagram: coreDiagram('active-load-cs', '基础拓扑示意', 'PMOS 有源负载和 NMOS 共源级共用漏极，偏置端独立引出。'),
  },
  {
    id: 'degenerated-cs', title: '源极退化共源放大器', english: 'Source-Degenerated Common Source', group: '放大器',
    tags: ['源极退化'],
    diagram: coreDiagram('degenerated-cs', '基础拓扑示意', '源极电阻提供局部负反馈，漏极电阻把电流变化转换为电压。'),
  },
  {
    id: 'cascode-cs', title: 'NMOS 共源共栅放大器', english: 'NMOS Cascode Gain Stage', group: '放大器',
    tags: ['共源共栅'],
    diagram: coreDiagram('cascode-cs', '基础拓扑示意', '下管作共源输入，上管作共栅级，由独立栅压偏置。'),
  },
  {
    id: 'inverter-amp', title: 'CMOS 反相器放大器', english: 'CMOS Inverter Amplifier', group: '放大器',
    tags: ['互补输入'],
    diagram: coreDiagram('inverter-amp', '基础拓扑示意', 'PMOS 与 NMOS 同时接收小信号，输出取公共漏极。外部电路设定输入静态点。'),
  },
  {
    id: 'class-b-buffer', title: '互补源极跟随器', english: 'Complementary Class B Buffer', group: '放大器',
    tags: ['Class B'],
    diagram: coreDiagram('class-b-buffer', '基础拓扑示意', '上管 NMOS 与下管 PMOS 的源极并接为输出。图示为共栅驱动的 Class B 核心。'),
  },
  {
    id: 'bjt-ce', title: 'BJT 共射放大器', english: 'BJT Common Emitter', group: '放大器',
    tags: ['共射'],
    diagram: coreDiagram('bjt-ce', '基础拓扑示意', 'NPN 发射极接地，基极接外部信号和偏置，集电极电阻负载输出反相信号。'),
  },
  {
    id: 'bjt-re-ce', title: '发射极退化共射放大器', english: 'Emitter-Degenerated Common Emitter', group: '放大器',
    tags: ['发射极退化'],
    diagram: coreDiagram('bjt-re-ce', '基础拓扑示意', '发射极电阻保留在交流路径中，提供局部负反馈。'),
  },
  {
    id: 'bjt-cc', title: 'BJT 射极跟随器', english: 'BJT Emitter Follower', group: '放大器',
    tags: ['共集'],
    diagram: coreDiagram('bjt-cc', '基础拓扑示意', '输入接基极，输出取发射极，发射极电流由理想下拉偏置设定。'),
  },
  {
    id: 'bjt-cb', title: 'BJT 共基放大器', english: 'BJT Common Base', group: '放大器',
    tags: ['共基'],
    diagram: coreDiagram('bjt-cb', '基础拓扑示意', '基极电位固定，输入从发射极注入，经集电极电阻形成同相输出。'),
  },
  {
    id: 'bjt-cascode', title: 'BJT 共射共基放大器', english: 'BJT Cascode Gain Stage', group: '放大器',
    tags: ['共射共基'],
    diagram: coreDiagram('bjt-cascode', '基础拓扑示意', '下管共射、上管共基，输出由上管集电极和负载电阻形成。'),
  },
  {
    id: 'bjt-diff', title: 'BJT 差分放大器', english: 'BJT Differential Pair', group: '放大器',
    tags: ['差分'],
    diagram: coreDiagram('bjt-diff', '基础拓扑示意', '电阻负载的 NPN 输入对共用尾电流，图中同名 E 节点相连。'),
  },
  {
    id: 'pmos-five-transistor', title: 'PMOS 输入五管 OTA', english: 'PMOS-Input Five-Transistor OTA', group: '放大器',
    tags: ['PMOS 输入'],
    diagram: coreDiagram('pmos-five-transistor', '基础拓扑示意', 'PMOS 输入对共用尾端，NMOS 镜像负载将差分电流合成单端输出。 图中同名节点相连。'),
  },
  {
    id: 'differential-mos-cascode', title: '差分共源共栅放大器', english: 'Differential Cascode Amplifier', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('differential-mos-cascode', '基础拓扑示意', '双路电阻负载和共栅管构成全差分输出，两只输入管共享尾电流。 图中同名节点相连。'),
  },
  {
    id: 'nmos-mirror', title: '基本 NMOS 电流镜', english: 'NMOS Current Mirror', group: '偏置与基准',
    tags: ['下拉电流镜'],
    diagram: coreDiagram('nmos-mirror', '基础拓扑示意', '参考支路的栅漏短接，另一支路用同一个栅压下拉输出电流。 图中同名节点相连。'),
  },
  {
    id: 'pmos-mirror', title: '基本 PMOS 电流镜', english: 'PMOS Current Mirror', group: '偏置与基准',
    tags: ['上拉电流镜'],
    diagram: coreDiagram('pmos-mirror', '基础拓扑示意', 'PMOS 源极接 VDD，用栅漏短接支路的栅压偏置输出管。 图中同名节点相连。'),
  },
  {
    id: 'bjt-mirror', title: '基本 BJT 电流镜', english: 'BJT Current Mirror', group: '偏置与基准',
    tags: ['双极电流镜'],
    diagram: coreDiagram('bjt-mirror', '基础拓扑示意', '参考 NPN 的基极和集电极相连，输出 NPN 共用基极电压。 图中同名节点相连。'),
  },
  {
    id: 'nmos-cascode-mirror', title: 'NMOS 共栅电流镜', english: 'NMOS Cascode Current Mirror', group: '偏置与基准',
    tags: ['高输出电阻'],
    diagram: coreDiagram('nmos-cascode-mirror', '基础拓扑示意', '双层二极管接法生成栅偏置，输出支路采用对应的两管堆叠。 图中同名节点相连。'),
  },
  {
    id: 'wide-swing-mirror', title: '宽摆幅 NMOS 共栅电流镜', english: 'Wide-Swing NMOS Cascode Mirror', group: '偏置与基准',
    tags: ['宽摆幅'],
    diagram: coreDiagram('wide-swing-mirror', '基础拓扑示意', '独立的外部 VC 偏置允许共栅管源极工作在较低电位。参考管的栅漏短接。 图中同名节点相连。'),
  },
  {
    id: 'degenerated-mirror', title: '源极退化 MOS 电流镜', english: 'Source-Degenerated MOS Mirror', group: '偏置与基准',
    tags: ['电阻退化'],
    diagram: coreDiagram('degenerated-mirror', '基础拓扑示意', '匹配源极电阻给两个镜像支路引入局部反馈。 图中同名节点相连。'),
  },
  {
    id: 'beta-helper-mirror', title: '基极电流补偿镜', english: 'Beta-Helper BJT Mirror', group: '偏置与基准',
    tags: ['基极电流补偿'],
    diagram: coreDiagram('beta-helper-mirror', '基础拓扑示意', '辅助射极跟随器为两个镜像晶体管提供基极电流，减轻参考电流端负担。 图中同名节点相连。'),
  },
  {
    id: 'vgs-reference', title: 'VGS 电压基准', english: 'MOS VGS Reference', group: '偏置与基准',
    tags: ['MOS 电压基准'],
    diagram: coreDiagram('vgs-reference', '基础拓扑示意', '恒流偏置二极管接法 NMOS，从栅漏节点取出 VGS。'),
  },
  {
    id: 'delta-vgs', title: 'ΔVGS 电压基准', english: 'MOS Delta-VGS Reference', group: '偏置与基准',
    tags: ['差分电压'],
    diagram: coreDiagram('delta-vgs', '基础拓扑示意', '同一电流流过不同尺寸的两只二极管接法 NMOS，两栅压之差为输出。温度特性取决于工作区。 图中同名节点相连。'),
  },
  {
    id: 'delta-vbe', title: 'ΔVBE 电压基准', english: 'BJT Delta-VBE Reference', group: '偏置与基准',
    tags: ['PTAT'],
    diagram: coreDiagram('delta-vbe', '基础拓扑示意', '等电流偏置两只发射极面积不同的 NPN，取两个基极节点之差。 图中同名节点相连。'),
  },
  {
    id: 'vbe-multiplier', title: 'VBE 倍增电压基准', english: 'VBE Multiplier', group: '偏置与基准',
    tags: ['CTAT'],
    diagram: coreDiagram('vbe-multiplier', '基础拓扑示意', '发射极接地，电阻分压将集电极电压的一部分送到基极，得到倍增的 VBE。 图中同名节点相连。'),
  },
  {
    id: 'opamp-current-sink', title: '运放控制恒流下拉', english: 'Op-Amp Controlled Current Sink', group: '偏置与基准',
    tags: ['电流基准'],
    diagram: coreDiagram('opamp-current-sink', '基础拓扑示意', '误差放大器固定采样电阻压降，设定下拉电流。'),
  },
  {
    id: 'rc-lowpass', title: '一阶 RC 低通', english: 'Passive RC Low-Pass', group: '滤波器',
    tags: ['一阶滤波'],
    diagram: coreDiagram('rc-lowpass', '基础拓扑示意', '串联电阻、并联电容，输出取电容节点。'),
  },
  {
    id: 'sallen-key', title: 'Sallen–Key 二阶低通', english: 'Sallen–Key Low-Pass', group: '滤波器',
    tags: ['二阶滤波'],
    diagram: coreDiagram('sallen-key', '基础拓扑示意', '单位增益缓冲器配合两只电阻和两只电容构成二阶低通。'),
  },
  {
    id: 'transmission-gate', title: 'CMOS 传输门', english: 'CMOS Transmission Gate', group: '比较与采样',
    tags: ['互补开关'],
    diagram: coreDiagram('transmission-gate', '基础拓扑示意', 'NMOS 与 PMOS 并联，互补时钟分别控制两个栅极。'),
  },
  {
    id: 'rc-relaxation', title: 'RC 弛张振荡器', english: 'RC Relaxation Oscillator', group: '时钟与振荡',
    tags: ['阈值反馈'],
    diagram: coreDiagram('rc-relaxation', '基础拓扑示意', '比较器正反馈形成两级阈值，输出通过电阻给电容充放电。'),
  },
];
