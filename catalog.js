function coreDiagram(name, credit, note) {
  return { image: `diagrams/${name}.svg?v=connected-cores${name==="differential-mos-cascode"?"-pair":""}`, credit, note };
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
    values: [['开环增益', '81.85 dB'], ['单位增益带宽', '11.95 MHz'], ['相位裕度', '66.10°'], ['核心功耗', '196.74 µW']],
    condition: 'TT · 27 °C · 1.8 V · 1.7 pF',
    source: 'v2 低功耗案例，瞬态最大步长 0.2 ns。规格见 examples/power.json，四项结果均取自 fine_validation.json 的 FINAL/new/S2_repeat1。',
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
    tags: ['SMIC180', 'Miller 补偿', '两级', 'v2'],
    detail: 'v2 保留七管核心和外部理想偏置。在带宽有余量时，可按仿真结果调整管宽和补偿电容。新增规则仅在所列 TT 工况下验证。',
    file: 'miller-ota-smic180-v2.zip',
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
    id: 'five-transistor', title: '五管 CMOS OTA', english: 'Five-Transistor CMOS OTA', group: '放大器',
    tags: ['单级', '电流镜负载'],
    diagram: coreDiagram('five-transistor', '基础拓扑示意', 'NMOS 差分输入对、PMOS 电流镜负载和外部偏置的尾管，单端输出。'),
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
    id: 'differential-mos-cascode', title: '差分共源共栅放大器', english: 'Differential Cascode Amplifier', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('differential-mos-cascode', '基础拓扑示意', '双路电阻负载和共栅管构成全差分输出，两只输入管共享尾电流。'),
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
    id: 'sallen-key', title: 'Sallen–Key 二阶低通', english: 'Sallen–Key Low-Pass', group: '滤波器',
    tags: ['二阶滤波'],
    diagram: coreDiagram('sallen-key', '基础拓扑示意', '单位增益缓冲器配合两只电阻和两只电容构成二阶低通。'),
  },
  {
    id: 'rc-relaxation', title: 'RC 弛张振荡器', english: 'RC Relaxation Oscillator', group: '时钟与振荡',
    tags: ['阈值反馈'],
    diagram: coreDiagram('rc-relaxation', '基础拓扑示意', '比较器正反馈形成两级阈值，输出通过电阻给电容充放电。'),
  },
  {
    id: 'fd-telescopic', title: '全差分套筒式 OTA', english: 'Fully Differential Telescopic OTA', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('fd-telescopic', '核心原理图', '双侧套筒支路提供高输出阻抗。VBP 为共模控制接口，外接 CMFB。'),
  },
  {
    id: 'fd-folded', title: '全差分折叠式 OTA', english: 'Fully Differential Folded OTA', group: '放大器',
    tags: ['全差分'],
    diagram: coreDiagram('fd-folded', '核心原理图', 'NMOS 输入电流经 PMOS 共栅支路折叠，输出共模通过 VBN 控制。'),
  },
  {
    id: 'gain-boost-ota', title: '增益增强套筒式 OTA', english: 'Gain-Boosted Telescopic OTA', group: '放大器',
    tags: ['增益增强'],
    diagram: coreDiagram('gain-boost-ota', '核心原理图', '辅助放大器感测共栅管源极并驱动其栅极，提高输出电阻。两侧共用参考电压 VSET。'),
  },
  {
    id: 'fd-miller', title: '全差分两级 Miller OTA', english: 'Fully Differential Two-Stage Miller OTA', group: '放大器',
    tags: ['Miller 补偿'],
    diagram: coreDiagram('fd-miller', '核心原理图', '第一级为全差分跨导级，第二级是两个共源增益级。每边补偿电容跨接该侧两级，VBP 接外部 CMFB。'),
  },
  {
    id: 'complementary-input', title: '轨到轨互补输入跨导级', english: 'Rail-to-Rail Complementary Input Stage', group: '放大器',
    tags: ['轨到轨输入'],
    diagram: coreDiagram('complementary-input', '核心原理图', 'NMOS 与 PMOS 差分对覆盖不同的输入共模范围。四个漏极电流端接后续折叠或镜像求和网络。'),
  },
  {
    id: 'ct-cmfb', title: '连续时间共模反馈', english: 'Continuous-Time CMFB', group: '放大器',
    tags: ['共模控制'],
    diagram: coreDiagram('ct-cmfb', '核心原理图', '等值电阻提取平均输出，与共模目标比较。VCM_CTRL 用于控制全差分 OTA 的上拉负载。'),
  },
  {
    id: 'sc-cmfb', title: '开关电容共模反馈', english: 'Switched-Capacitor CMFB', group: '放大器',
    tags: ['开关电容'],
    diagram: coreDiagram('sc-cmfb', '核心原理图', '匹配电容在采样相建立参考压差，再切换到差分输出，利用电荷守恒生成共模控制电压。'),
  },
  {
    id: 'rz-miller', title: '调零电阻两级 Miller OTA', english: 'Two-Stage Miller OTA with Nulling Resistor', group: '放大器',
    tags: ['零点补偿'],
    diagram: coreDiagram('rz-miller', '功能级原理图', '在七管两级 OTA 的 Miller 电容支路串入调零电阻，改变前馈零点的位置。'),
  },
  {
    id: 'three-stage-nmc', title: '嵌套 Miller 三级放大器', english: 'Nested-Miller Three-Stage Amplifier', group: '放大器',
    tags: ['三级补偿'],
    diagram: coreDiagram('three-stage-nmc', '功能级原理图', '外环电容跨接第一级输出与总输出，内环电容跨接第二级输出与总输出。级间极性按补偿环路配置。'),
  },
  {
    id: 'class-ab-output', title: 'Class AB 推挽输出级', english: 'Class AB Push-Pull Output Stage', group: '放大器',
    tags: ['输出驱动'],
    diagram: coreDiagram('class-ab-output', '功能级原理图', 'PMOS 与 NMOS 共源输出管共用输出节点。两路直流栅电平由浮动偏置设定，使两管有静态电流。'),
  },
  {
    id: 'gilbert', title: 'Gilbert 双平衡混频器', english: 'Gilbert Double-Balanced Mixer', group: '放大器',
    tags: ['频率变换'],
    diagram: coreDiagram('gilbert', '核心原理图', '下层射频差分对驱动上层交叉换向四管。差分输出端由电阻负载将换向电流转为电压。'),
  },
  {
    id: 'chopper-amp', title: '斩波稳定放大器', english: 'Chopper-Stabilized Amplifier', group: '放大器',
    tags: ['低失调'],
    diagram: coreDiagram('chopper-amp', '功能级原理图', '输入和输出各使用一个同步差分换向器。信号经两次换向回到基带，核心 OTA 的失调被搬移至斩波频率。'),
  },
  {
    id: 'instrumentation', title: '三运放仪表放大器', english: 'Three-Op-Amp Instrumentation Amplifier', group: '放大器',
    tags: ['高输入阻抗'],
    diagram: coreDiagram('instrumentation', '功能级原理图', '前级双通道共用增益电阻，匹配的后级差分放大器提供共模抑制。'),
  },
  {
    id: 'tia', title: '电阻反馈跨阻放大器', english: 'Resistive-Feedback Transimpedance Amplifier', group: '放大器',
    tags: ['跨阻'],
    diagram: coreDiagram('tia', '核心原理图', '输入电流注入反相端，反馈电阻把电流转换为输出电压。'),
  },
  {
    id: 'limiting-amp', title: '三级差分限幅放大器', english: 'Three-Stage Differential Limiting Amplifier', group: '放大器',
    tags: ['限幅'],
    diagram: coreDiagram('limiting-amp', '功能级原理图', '三个有源负载差分增益单元级联，每个三角形表示一个差分限幅增益级。'),
  },
  {
    id: 'recycling-folded', title: '交叉电流复用折叠 OTA', english: 'Cross-Mirrored Recycling Folded OTA', group: '放大器',
    tags: ['电流复用'],
    diagram: coreDiagram('recycling-folded', '核心原理图', '拆分输入对并通过交叉镜像把部分信号电流注入对侧折叠节点。图示单端镜像合成核心。'),
  },
  {
    id: 'inverter-ota', title: '全差分互补反相 OTA', english: 'Fully Differential Inverter-Based OTA', group: '放大器',
    tags: ['互补跨导'],
    diagram: coreDiagram('inverter-ota', '核心原理图', '两支互补反相跨导单元共享可控下拉电源。VCTRL 接共模反馈，输入端外部设定共模。'),
  },
  {
    id: 'gm-c-filter', title: '全差分 Gm–C 积分器', english: 'Fully Differential Gm–C Integrator', group: '滤波器',
    tags: ['连续时间滤波'],
    diagram: coreDiagram('gm-c-filter', '功能级原理图', '跨导单元对差分电容充放电，输出为输入差分信号的积分。输出共模由 OTA 的 CMFB 控制。'),
  },
  {
    id: 'sc-integrator', title: '开关电容积分器', english: 'Switched-Capacitor Integrator', group: '滤波器',
    tags: ['离散时间滤波'],
    diagram: coreDiagram('sc-integrator', '核心原理图', '两相开关使采样电容把输入电荷转移到反馈电容。图中采用理想开关。'),
  },
  {
    id: 'regulated-mirror', title: '稳压共栅电流镜', english: 'Regulated-Cascode Current Mirror', group: '偏置与基准',
    tags: ['增益增强偏置'],
    diagram: coreDiagram('regulated-mirror', '核心原理图', '辅助放大器固定输出镜像管的漏压，缓解沟道长度调制。'),
  },
];
