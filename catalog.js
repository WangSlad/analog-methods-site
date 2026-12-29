function coreDiagram(name, credit, note) {
  return { image: `diagrams/${name}.svg?v=connected-cores${name==="differential-mos-cascode"?"-pair":""}`, credit, note };
}

const diagrams = {
  telescopic: coreDiagram('telescopic', '方法包参考网表', '九管单端套筒结构，VBN 和 VBT 接外部偏置。'),
  folded: coreDiagram('folded', '方法包参考网表', '十一管折叠结构，VBPS、VBN 和 VBT 接外部偏置。'),
  bandgap: coreDiagram('kuijk', '方法包参考网表', 'Kuijk 带隙核心。启动电路、频率补偿和误差放大器偏置详见参考网表。'),
  cmota: coreDiagram('cmota', '方法包参考网表', '十管电流镜结构。XL、XR、Z 和 BIAS 各自连接图中的同名端口。'),
  ptat: coreDiagram('ptat', 'v014 参考网表', 'PNP 的发射极面积比与电阻共同设定 PTAT 电流。启动和补偿电路见网表。'),
  miller: coreDiagram('miller', '方法包参考网表', 'Miller 电容从 VOUT 跨接到第一级输出。VBN 和 VBP 接外部偏置。'),
  ldo: coreDiagram('ldo', '基础拓扑示意', '误差放大器比较反馈电压与基准电压，调节 PMOS 栅压以稳定输出。'),
  comparator: coreDiagram('comparator', '基础拓扑示意', '有源负载差分级放大输入电压差，两级 CMOS 反相器将其转换为逻辑电平。'),
  bootstrap: coreDiagram('bootstrap', '基础拓扑示意', '自举电容随输入电压抬高采样管的栅压。充电与跟踪时钟互不重叠。'),
  ring: coreDiagram('ring', '基础拓扑示意', '三级 CMOS 反相器首尾相接，每级的传播延迟共同决定振荡频率。'),
  brokaw: coreDiagram('brokaw', '基础拓扑示意', '误差放大器通过集电极电阻检测两支路的电流差。'),
};
const performance = {
  miller: {
    values: [['开环增益', '81.85 dB'], ['单位增益带宽', '11.95 MHz'], ['相位裕度', '66.10°'], ['核心功耗', '196.74 µW']],
    condition: 'TT · 27 °C · 1.8 V · 1.7 pF',
    source: 'v2 低功耗案例，瞬态最大步长 0.2 ns。规格见 examples/power.json，这四项数据都来自 fine_validation.json 的 FINAL/new/S2_repeat1。',
  },
  telescopic: {
    values: [['开环增益', '90.32 dB'], ['单位增益带宽', '20.61 MHz'], ['相位裕度', '72.46°'], ['核心功耗', '48.71 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2 pF',
    source: 'v008 均衡方案，输入共模 0.7 V，理想外加偏置。最长 1% 建立时间为 27.07 ns。数据见包内 PROFILES.json 的 balanced / step01。',
  },
  folded: {
    values: [['开环增益', '88.34 dB'], ['单位增益带宽', '28.31 MHz'], ['相位裕度', '76.83°'], ['核心功耗', '129.32 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2 pF',
    source: 'v008 默认方案，输入共模 0.9 V，理想外加偏置。最长 1% 建立时间为 23.65 ns。数据见包内 PROFILES.json 的 default / fine_step_metrics。',
  },
  bandgap: {
    values: [['基准电压', '1.162 V'], ['温度系数', '38.58 ppm/°C'], ['静态电流', '55.64 µA'], ['相位裕度', '92.69°']],
    condition: 'TT · 1.8 V · 标称工况',
    source: '稳健版基准电压与静态电流取 27 °C。32 个测试工况均通过，所测工况中最高温度系数为 95.57 ppm/°C，最低相位裕度为 66.83°。数据见包内 qualification.json。',
  },
  cmota: {
    values: [['低频增益', '48.15 dB'], ['交越频率', '42.61 MHz'], ['相位裕度', '70.58°'], ['功耗', '293.42 µW']],
    condition: 'TT · 27 °C · 1.8 V · 2.75 pF',
    source: 'v010 高速方案，外部参考电流 15 µA，跨导 0.798 mS。上升和下降建立时间分别为 9.70 ns 和 10.14 ns。数据见包内 README.md 的高速固定电路。',
  },
  ptat: {
    values: [['27 °C 输出', '5.0001 µA'], ['温度斜率', '17.49 nA/K'], ['最坏 PTAT 偏差', '1.53%'], ['上电建立', '0.19 µs']],
    condition: 'TT · 1.72 V · 输出钳位 0.8 V',
    source: 'v014 标称工况下，第 4 组参数达标。PTAT 偏差取 −40 至 125 °C 八个离散温点相对理想 PTAT 的最大绝对偏差。数据见 verified/nominal/result.json。',
  },
};
// 增加条目时，为已形成方法包的电路填写 file；图源信息在 diagram 中维护。
const circuits = [
  {
    id: 'telescopic', title: '套筒式共源共栅 OTA', english: 'Telescopic Cascode OTA', group: '放大器',
    tags: ['SMIC180', '单级', 'v008'],
    detail: 'v008 提供参考网表和尺寸搜索流程，适用于 NMOS 输入、单端输出的套筒式 OTA。',
    file: 'telescopic-ota-v008.zip',
    diagram: diagrams.telescopic,
    performance: performance.telescopic,
  },
  {
    id: 'folded', title: '折叠式共源共栅 OTA', english: 'Folded Cascode OTA', group: '放大器',
    tags: ['SMIC180', '理想偏置', 'v008'],
    detail: 'v008 采用理想外部偏置。每种工况的结果都列在包里的测试记录中。',
    file: 'folded-ota-v008.zip',
    diagram: diagrams.folded,
    performance: performance.folded,
  },
  {
    id: 'bandgap', title: '经典 BJT 带隙基准', english: 'Kuijk Bandgap Reference', group: '偏置与基准',
    tags: ['SMIC180', 'Kuijk', '稳健版'],
    detail: '稳健版将温度特性相反的 VBE 与 PTAT 分量叠加，降低基准电压的温漂。包内附仿真脚本及验证记录。',
    file: 'kuijk-bandgap-robust.zip',
    diagram: diagrams.bandgap,
    performance: performance.bandgap,
  },
  {
    id: 'cmota', title: '电流镜 OTA', english: 'Current Mirror OTA', group: '放大器',
    tags: ['SMIC180', '电流镜负载', 'v010'],
    detail: 'v010 包含器件尺寸计算、测试台生成脚本和设计实例。',
    file: 'cmota-v010.zip',
    diagram: diagrams.cmota,
    performance: performance.cmota,
  },
  {
    id: 'ptat', title: 'PTAT 电流源', english: 'PTAT Current Reference', group: '偏置与基准',
    tags: ['SMIC180', '温度补偿', 'v014'],
    detail: '解压 v014 后，打开 00_START.html 就能看到说明和示例。',
    file: 'ptat-v014.zip',
    diagram: diagrams.ptat,
    performance: performance.ptat,
  },
  {
    id: 'miller', title: '两级 Miller 补偿 OTA', english: 'Two-Stage Miller Amplifier', group: '放大器',
    tags: ['SMIC180', 'Miller 补偿', '两级', 'v2'],
    detail: 'v2 在带宽有余量时调整管宽和补偿电容。新规则只在上面的 TT 条件下测过，电路用的是七管核心和外部理想偏置。',
    file: 'miller-ota-smic180-v2.zip',
    diagram: diagrams.miller,
    performance: performance.miller,
  },
  {
    id: 'ldo', title: 'PMOS 低压差稳压器', english: 'PMOS-Pass LDO', group: '电源管理',
    tags: ['LDO', '负反馈'],
    detail: '负载电流变化时，需同时检查环路稳定性、输出过冲和恢复时间。',
    diagram: diagrams.ldo,
  },
  {
    id: 'comparator', title: '三级 CMOS 比较器', english: 'Three-Stage CMOS Comparator', group: '比较与采样',
    tags: ['比较器', 'CMOS'],
    detail: '小信号输入下，失调和回踢噪声会影响判决精度。',
    diagram: diagrams.comparator,
  },
  {
    id: 'bootstrap', title: '自举开关', english: 'Bootstrapped Switch', group: '比较与采样',
    tags: ['开关', '自举'],
    detail: '选取自举电容时，需兼顾充电时间、导通电阻和器件耐压。',
    diagram: diagrams.bootstrap,
  },
  {
    id: 'ring', title: '三级环形振荡器', english: 'Three-Stage Ring Oscillator', group: '时钟与振荡',
    tags: ['环形振荡', 'CMOS'],
    detail: '各级延迟近似相等时，振荡周期约为单级传播延迟的六倍。',
    diagram: diagrams.ring,
  },
  {
    id: 'brokaw', title: 'Brokaw 带隙基准', english: 'Brokaw Bandgap Reference', group: '偏置与基准',
    tags: ['BJT', '带隙'],
    detail: '和 Kuijk 带隙基准相比，两者取出 ΔVBE 的方式不同。',
    diagram: diagrams.brokaw,
  },
  {
    id: 'five-transistor', title: '五管 CMOS OTA', english: 'Five-Transistor CMOS OTA', group: '放大器',
    tags: ['单级', '电流镜负载'],
    diagram: coreDiagram('five-transistor', '基础拓扑示意', 'NMOS 差分对接收输入，PMOS 电流镜将差分电流合成为单端输出。'),
  },
  {
    id: 'beta-multiplier', title: 'MOS β 倍增偏置源', english: 'MOS Beta-Multiplier Reference', group: '偏置与基准',
    tags: ['恒跨导', '自偏置'],
    diagram: coreDiagram('beta-multiplier', '基础拓扑示意', 'PMOS 电流镜使两支路电流近似相等。偏置电流由 NMOS 尺寸比和源极电阻决定，图中省略启动电路。'),
  },
  {
    id: 'widlar', title: 'Widlar 电流源', english: 'Widlar Current Source', group: '偏置与基准',
    tags: ['BJT', '电流基准'],
    diagram: coreDiagram('widlar', '基础拓扑示意', '输出管的发射极串联电阻，使输出电流小于参考电流。'),
  },
  {
    id: 'wilson', title: 'Wilson 双极电流镜', english: 'Wilson BJT Current Mirror', group: '偏置与基准',
    tags: ['BJT', '电流镜'],
    diagram: coreDiagram('wilson', '基础拓扑示意', '三只 NPN 管构成局部反馈，提高输出电阻。IIN 接参考电流，IOUT 为输出端。'),
  },
  {
    id: 'vbe-reference', title: 'VBE 电压基准', english: 'VBE Voltage Reference', group: '偏置与基准',
    tags: ['BJT', 'CTAT'],
    diagram: coreDiagram('vbe-reference', '基础拓扑示意', 'NPN 管的基极与集电极短接。在恒流偏置下，VBE 随温度升高而降低。'),
  },
  {
    id: 'differential-mos-cascode', title: '差分共源共栅放大器', english: 'Differential Cascode Amplifier', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('differential-mos-cascode', '基础拓扑示意', '输入对共用尾电流源。两只共栅管分别接电阻负载，形成差分输出。'),
  },
  {
    id: 'pmos-mirror', title: '基本 PMOS 电流镜', english: 'PMOS Current Mirror', group: '偏置与基准',
    tags: ['上拉电流镜'],
    diagram: coreDiagram('pmos-mirror', '基础拓扑示意', '两管源极接 VDD，参考管栅漏短接，为输出管提供栅压。 图中同名的端口接在一起。'),
  },
  {
    id: 'bjt-mirror', title: '基本 BJT 电流镜', english: 'BJT Current Mirror', group: '偏置与基准',
    tags: ['双极电流镜'],
    diagram: coreDiagram('bjt-mirror', '基础拓扑示意', '参考管基极与集电极短接，两只 NPN 管共用基极电压。 图中同名的端口接在一起。'),
  },
  {
    id: 'nmos-cascode-mirror', title: 'NMOS 共栅电流镜', english: 'NMOS Cascode Current Mirror', group: '偏置与基准',
    tags: ['高输出电阻'],
    diagram: coreDiagram('nmos-cascode-mirror', '基础拓扑示意', '参考支路的两只二极管接法 NMOS 分别为输出支路提供栅压。 图中同名的端口接在一起。'),
  },
  {
    id: 'wide-swing-mirror', title: '宽摆幅 NMOS 共栅电流镜', english: 'Wide-Swing NMOS Cascode Mirror', group: '偏置与基准',
    tags: ['宽摆幅'],
    diagram: coreDiagram('wide-swing-mirror', '基础拓扑示意', '单独调节 VC，可以降低共栅管的源极电压，给输出留出更大的摆幅。 图中同名的端口接在一起。'),
  },
  {
    id: 'degenerated-mirror', title: '源极退化 MOS 电流镜', english: 'Source-Degenerated MOS Mirror', group: '偏置与基准',
    tags: ['电阻退化'],
    diagram: coreDiagram('degenerated-mirror', '基础拓扑示意', '两支路串入匹配的源极电阻，通过局部负反馈减小电流偏差。 图中同名的端口接在一起。'),
  },
  {
    id: 'beta-helper-mirror', title: '基极电流补偿镜', english: 'Beta-Helper BJT Mirror', group: '偏置与基准',
    tags: ['基极电流补偿'],
    diagram: coreDiagram('beta-helper-mirror', '基础拓扑示意', '辅助射极跟随器为镜像对提供基极电流，减小参考支路的电流误差。 图中同名的端口接在一起。'),
  },
  {
    id: 'vgs-reference', title: 'VGS 电压基准', english: 'MOS VGS Reference', group: '偏置与基准',
    tags: ['MOS 电压基准'],
    diagram: coreDiagram('vgs-reference', '基础拓扑示意', '恒流源偏置栅漏短接的 NMOS，从栅极引出 VGS。'),
  },
  {
    id: 'delta-vgs', title: 'ΔVGS 电压基准', english: 'MOS Delta-VGS Reference', group: '偏置与基准',
    tags: ['差分电压'],
    diagram: coreDiagram('delta-vgs', '基础拓扑示意', '两只尺寸不同的 NMOS 在相同电流下产生 ΔVGS，其温度特性取决于工作区。 图中同名的端口接在一起。'),
  },
  {
    id: 'delta-vbe', title: 'ΔVBE 电压基准', english: 'BJT Delta-VBE Reference', group: '偏置与基准',
    tags: ['PTAT'],
    diagram: coreDiagram('delta-vbe', '基础拓扑示意', '两只 NPN 管的发射极面积不同。在相同电流下，两管的 VBE 之差随绝对温度升高而增大。 图中同名的端口接在一起。'),
  },
  {
    id: 'vbe-multiplier', title: 'VBE 倍增电压基准', english: 'VBE Multiplier', group: '偏置与基准',
    tags: ['CTAT'],
    diagram: coreDiagram('vbe-multiplier', '基础拓扑示意', '分压电阻把部分集电极电压反馈到基极，电阻比决定 VBE 的倍增系数。 图中同名的端口接在一起。'),
  },
  {
    id: 'opamp-current-sink', title: '运放控制恒流下拉', english: 'Op-Amp Controlled Current Sink', group: '偏置与基准',
    tags: ['电流基准'],
    diagram: coreDiagram('opamp-current-sink', '基础拓扑示意', '误差放大器将采样电阻两端的压降稳定在参考电压，下拉电流由参考电压和阻值决定。'),
  },
  {
    id: 'sallen-key', title: 'Sallen–Key 二阶低通', english: 'Sallen–Key Low-Pass', group: '滤波器',
    tags: ['二阶滤波'],
    diagram: coreDiagram('sallen-key', '基础拓扑示意', '两组 RC 元件与单位增益缓冲器组成二阶低通滤波器。'),
  },
  {
    id: 'rc-relaxation', title: 'RC 弛张振荡器', english: 'RC Relaxation Oscillator', group: '时钟与振荡',
    tags: ['阈值反馈'],
    diagram: coreDiagram('rc-relaxation', '基础拓扑示意', '比较器的正反馈设定上下阈值。电容经电阻反复充放电，形成振荡。'),
  },
  {
    id: 'fd-telescopic', title: '全差分套筒式 OTA', english: 'Fully Differential Telescopic OTA', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('fd-telescopic', '核心原理图', '两侧共源共栅支路提高输出电阻。外部共模反馈通过 VBP 调节输出共模。'),
  },
  {
    id: 'fd-folded', title: '全差分折叠式 OTA', english: 'Fully Differential Folded OTA', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('fd-folded', '核心原理图', '输入对的信号电流经 PMOS 共栅管折叠至输出支路。VBN 控制输出共模。'),
  },
  {
    id: 'gain-boost-ota', title: '增益增强套筒式 OTA', english: 'Gain-Boosted Telescopic OTA', group: '放大器',
    tags: ['增益增强'],
    diagram: coreDiagram('gain-boost-ota', '核心原理图', '辅助放大器将共栅管源极电压稳定在 VSET 附近，提高输出电阻。'),
  },
  {
    id: 'fd-miller', title: '全差分两级 Miller OTA', english: 'Fully Differential Two-Stage Miller OTA', group: '放大器',
    tags: ['Miller 补偿'],
    diagram: coreDiagram('fd-miller', '核心原理图', '差分输入级驱动两侧共源级。每侧各接一只 Miller 电容，VBP 接共模反馈。'),
  },
  {
    id: 'complementary-input', title: '轨到轨互补输入跨导级', english: 'Rail-to-Rail Complementary Input Stage', group: '放大器',
    tags: ['轨到轨输入'],
    diagram: coreDiagram('complementary-input', '核心原理图', 'NMOS 和 PMOS 输入对分别覆盖高、低共模电压范围，四路漏极电流送往后级求和。'),
  },
  {
    id: 'ct-cmfb', title: '连续时间共模反馈', english: 'Continuous-Time CMFB', group: '放大器',
    tags: ['共模控制'],
    diagram: coreDiagram('ct-cmfb', '核心原理图', '等值电阻取两路输出的平均值。误差放大器将其与 VCM_REF 比较，输出控制电压 VCTRL。'),
  },
  {
    id: 'sc-cmfb', title: '开关电容共模反馈', english: 'Switched-Capacitor CMFB', group: '放大器',
    tags: ['开关电容'],
    diagram: coreDiagram('sc-cmfb', '核心原理图', '两只匹配电容先采样参考压差，再接入差分输出，将共模变化传到控制端。'),
  },
  {
    id: 'rz-miller', title: '调零电阻两级 Miller OTA', english: 'Two-Stage Miller OTA with Nulling Resistor', group: '放大器',
    tags: ['零点补偿'],
    diagram: coreDiagram('rz-miller', '功能级原理图', '调零电阻与 Miller 电容串联，用于调整前馈零点。'),
  },
  {
    id: 'three-stage-nmc', title: '嵌套 Miller 三级放大器', english: 'Nested-Miller Three-Stage Amplifier', group: '放大器',
    tags: ['三级补偿'],
    diagram: coreDiagram('three-stage-nmc', '功能级原理图', '外环电容从总输出接回第一级输出，内环电容接回第二级输出。'),
  },
  {
    id: 'class-ab-output', title: 'Class AB 推挽输出级', english: 'Class AB Push-Pull Output Stage', group: '放大器',
    tags: ['输出驱动'],
    diagram: coreDiagram('class-ab-output', '功能级原理图', '浮动偏置源设定两管的栅压差，使推挽输出级在静态时保持小电流导通。'),
  },
  {
    id: 'gilbert', title: 'Gilbert 双平衡混频器', english: 'Gilbert Double-Balanced Mixer', group: '放大器',
    tags: ['频率变换'],
    diagram: coreDiagram('gilbert', '核心原理图', '下方差分对将射频电压转换为电流。上方四管受本振驱动交替换向，电阻负载输出差分电压。'),
  },
  {
    id: 'chopper-amp', title: '斩波稳定放大器', english: 'Chopper-Stabilized Amplifier', group: '放大器',
    tags: ['低失调'],
    diagram: coreDiagram('chopper-amp', '功能级原理图', '输入和输出同步换向，使信号返回基带，同时将放大器失调移至斩波频率附近。'),
  },
  {
    id: 'instrumentation', title: '三运放仪表放大器', english: 'Three-Op-Amp Instrumentation Amplifier', group: '放大器',
    tags: ['高输入阻抗'],
    diagram: coreDiagram('instrumentation', '功能级原理图', '前级两路放大器共用增益电阻。后级电阻比的匹配精度直接影响共模抑制。'),
  },
  {
    id: 'tia', title: '电阻反馈跨阻放大器', english: 'Resistive-Feedback Transimpedance Amplifier', group: '放大器',
    tags: ['跨阻'],
    diagram: coreDiagram('tia', '核心原理图', '输入电流流入反相端，经反馈电阻转换为输出电压。'),
  },
  {
    id: 'limiting-amp', title: '三级差分限幅放大器', english: 'Three-Stage Differential Limiting Amplifier', group: '放大器',
    tags: ['限幅'],
    diagram: coreDiagram('limiting-amp', '功能级原理图', '三个差分增益级串联，逐级放大信号，直至输出限幅。'),
  },
  {
    id: 'recycling-folded', title: '交叉电流复用折叠 OTA', english: 'Cross-Mirrored Recycling Folded OTA', group: '放大器',
    tags: ['电流复用'],
    diagram: coreDiagram('recycling-folded', '核心原理图', '输入对分成两组，交叉电流镜把部分信号电流送入对侧折叠支路，再合成为单端输出。'),
  },
  {
    id: 'inverter-ota', title: '全差分互补反相 OTA', english: 'Fully Differential Inverter-Based OTA', group: '放大器',
    tags: ['互补跨导'],
    diagram: coreDiagram('inverter-ota', '核心原理图', '两侧互补反相器共用尾管。VCTRL 接共模反馈，输入共模由外部设定。'),
  },
  {
    id: 'gm-c-filter', title: '全差分 Gm–C 积分器', english: 'Fully Differential Gm–C Integrator', group: '滤波器',
    tags: ['连续时间滤波'],
    diagram: coreDiagram('gm-c-filter', '功能级原理图', '跨导级将差分电压转换为电流，对电容 CD 充放电，实现积分。'),
  },
  {
    id: 'sc-integrator', title: '开关电容积分器', english: 'Switched-Capacitor Integrator', group: '滤波器',
    tags: ['离散时间滤波'],
    diagram: coreDiagram('sc-integrator', '核心原理图', '两相开关交替导通，将采样电容 CS 上的电荷转移到反馈电容 CF。'),
  },
  {
    id: 'regulated-mirror', title: '稳压共栅电流镜', english: 'Regulated-Cascode Current Mirror', group: '偏置与基准',
    tags: ['增益增强偏置'],
    diagram: coreDiagram('regulated-mirror', '核心原理图', '辅助放大器稳定输出镜像管的漏极电压，减小沟道长度调制引起的电流误差。'),
  },
];
