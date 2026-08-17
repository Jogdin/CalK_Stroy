import {
  HydraulicBalancingInput,
  HydraulicBalancingResult,
  BalancingValveType
} from '../types';

interface ValvePresetTable {
  name: string;
  kvs: number;
  settings: { setting: string; kv: number }[];
}

const VALVE_TABLES: Record<BalancingValveType, ValvePresetTable> = {
  thermostatic_valve_15: {
    name: 'Термостатический клапан Ду 15 (Danfoss RA-N / Valtec VT.048)',
    kvs: 0.90,
    settings: [
      { setting: '1', kv: 0.08 },
      { setting: '2', kv: 0.16 },
      { setting: '3', kv: 0.25 },
      { setting: '4', kv: 0.36 },
      { setting: '5', kv: 0.47 },
      { setting: '6', kv: 0.60 },
      { setting: '7', kv: 0.73 },
      { setting: 'N (полностью открыт)', kv: 0.90 }
    ]
  },
  thermostatic_valve_20: {
    name: 'Термостатический клапан Ду 20 (Danfoss RA-N)',
    kvs: 1.40,
    settings: [
      { setting: '1', kv: 0.16 },
      { setting: '2', kv: 0.30 },
      { setting: '3', kv: 0.45 },
      { setting: '4', kv: 0.65 },
      { setting: '5', kv: 0.85 },
      { setting: '6', kv: 1.10 },
      { setting: '7', kv: 1.30 },
      { setting: 'N (полностью открыт)', kv: 1.40 }
    ]
  },
  manual_msv_bd_15: {
    name: 'Ручной балансировочный клапан Ду 15 (MSV-BD Leno)',
    kvs: 3.00,
    settings: [
      { setting: 'Позиция 0.5 об.', kv: 0.15 },
      { setting: 'Позиция 1.0 об.', kv: 0.32 },
      { setting: 'Позиция 1.5 об.', kv: 0.58 },
      { setting: 'Позиция 2.0 об.', kv: 0.95 },
      { setting: 'Позиция 2.5 об.', kv: 1.45 },
      { setting: 'Позиция 3.0 об.', kv: 1.95 },
      { setting: 'Позиция 3.5 об.', kv: 2.50 },
      { setting: 'Позиция 4.0 об. (Kvs)', kv: 3.00 }
    ]
  },
  manual_msv_bd_20: {
    name: 'Ручной балансировочный клапан Ду 20 (MSV-BD Leno)',
    kvs: 6.00,
    settings: [
      { setting: 'Позиция 0.5 об.', kv: 0.30 },
      { setting: 'Позиция 1.0 об.', kv: 0.70 },
      { setting: 'Позиция 1.5 об.', kv: 1.30 },
      { setting: 'Позиция 2.0 об.', kv: 2.10 },
      { setting: 'Позиция 2.5 об.', kv: 3.20 },
      { setting: 'Позиция 3.0 об.', kv: 4.50 },
      { setting: 'Позиция 3.5 об.', kv: 5.40 },
      { setting: 'Позиция 4.0 об. (Kvs)', kv: 6.00 }
    ]
  },
  manual_msv_bd_25: {
    name: 'Ручной балансировочный клапан Ду 25 (MSV-BD Leno)',
    kvs: 9.50,
    settings: [
      { setting: 'Позиция 0.5 об.', kv: 0.60 },
      { setting: 'Позиция 1.0 об.', kv: 1.40 },
      { setting: 'Позиция 1.5 об.', kv: 2.60 },
      { setting: 'Позиция 2.0 об.', kv: 4.10 },
      { setting: 'Позиция 2.5 об.', kv: 5.80 },
      { setting: 'Позиция 3.0 об.', kv: 7.40 },
      { setting: 'Позиция 3.5 об.', kv: 8.70 },
      { setting: 'Позиция 4.0 об. (Kvs)', kv: 9.50 }
    ]
  },
  dpcv_regulator: {
    name: 'Автоматический регулятор перепада давления (АРПД / DPCV)',
    kvs: 5.0,
    settings: []
  },
  orifice_plate: {
    name: 'Дроссельная шайба (диафрагма)',
    kvs: 0,
    settings: []
  }
};

export function calcHydraulicBalancing(input: HydraulicBalancingInput): HydraulicBalancingResult {
  const {
    branchFlowKgH,
    availablePressureKPa,
    circuitLossKPa,
    valveType = 'thermostatic_valve_15'
  } = input;

  // 1. Объемный расход воды (м³/ч)
  const volumeFlowM3h = branchFlowKgH / 980; // при средней t=60..70°C плотность ~980 кг/м³

  // 2. Избыточный напор, подлежащий дросселированию
  const excessPressureKPa = Number((availablePressureKPa - circuitLossKPa).toFixed(2));
  const targetValveDropKPa = Number(Math.max(excessPressureKPa, 3.0).toFixed(2));
  const targetValveDropBar = targetValveDropKPa / 100;

  // 3. Требуемый коэффициент Kv
  // Kv = V / sqrt(dP_bar)
  const requiredKvM3h = targetValveDropBar > 0
    ? Number((volumeFlowM3h / Math.sqrt(targetValveDropBar)).toFixed(3))
    : 0.01;

  // 4. Авторитет регулирующего клапана
  // a = dP_кл / (dP_кл + dP_ветки) = dP_кл / dP_распол
  const totalAvailable = Math.max(availablePressureKPa, targetValveDropKPa + circuitLossKPa);
  const valveAuthority = Number((targetValveDropKPa / totalAvailable).toFixed(2));
  const isAuthorityOptimal = valveAuthority >= 0.30 && valveAuthority <= 0.70;

  // 5. Подбор настройки или расчет шайбы
  const valveInfo = VALVE_TABLES[valveType] || VALVE_TABLES.thermostatic_valve_15;
  let presetSetting = 'N';
  let orificeDiameterMm: number | undefined = undefined;
  let warningNote: string | undefined = undefined;
  let isAcceptableBalance = true;

  if (valveType === 'orifice_plate') {
    // Расчет диаметра дроссельной шайбы:
    // d = sqrt(4 * V_m3s / (pi * mu * sqrt(2 * dP_Pa / rho)))
    const vM3s = volumeFlowM3h / 3600;
    const dP_Pa = targetValveDropKPa * 1000;
    const rho = 980;
    const mu = 0.62; // коэффициент расхода диафрагмы
    const areaM2 = vM3s / (mu * Math.sqrt((2 * dP_Pa) / rho));
    const dM = Math.sqrt((4 * areaM2) / Math.PI);
    orificeDiameterMm = Number((dM * 1000).toFixed(2));
    presetSetting = `Шайба ⌀ ${orificeDiameterMm} мм (отверстие диафрагмы)`;
  } else if (valveType === 'dpcv_regulator') {
    presetSetting = `Настройка шкалы АРПД: ΔP = ${targetValveDropKPa} кПа`;
  } else {
    // Подбор настройки из таблицы
    let bestSetting = valveInfo.settings[0];
    let minDiff = Infinity;

    for (const item of valveInfo.settings) {
      const diff = Math.abs(item.kv - requiredKvM3h);
      if (diff < minDiff) {
        minDiff = diff;
        bestSetting = item;
      }
    }

    presetSetting = `${bestSetting.setting} (Kv = ${bestSetting.kv} м³/ч)`;

    if (requiredKvM3h > valveInfo.kvs) {
      warningNote = `Требуемый Kv (${requiredKvM3h}) превышает максимальную пропускную способность клапана Kvs (${valveInfo.kvs}). Требуется клапан большего типоразмера Ду!`;
      isAcceptableBalance = false;
    } else if (requiredKvM3h < (valveInfo.settings[0]?.kv || 0.05) * 0.7) {
      warningNote = `Требуемый Kv (${requiredKvM3h}) слишком мал для данного клапана. Высокий риск кавитационного шума и засорения зазора!`;
      isAcceptableBalance = false;
    }
  }

  const formulas = [
    {
      title: 'Избыточный напор для дросселирования (ΔP_кл)',
      formulaStr: 'ΔP_кл = ΔP_распол - ΔP_ветки',
      substitutionStr: `${availablePressureKPa} кПа - ${circuitLossKPa} кПа`,
      resultStr: `${targetValveDropKPa} кПа (${(targetValveDropKPa / 100).toFixed(3)} бар)`,
      snipRef: 'СП 60.13330.2020 п. 6.4'
    },
    {
      title: 'Требуемый коэффициент пропускной способности (Kv)',
      formulaStr: 'Kv = V / √ΔP_кл',
      substitutionStr: `${volumeFlowM3h.toFixed(3)} м³/ч / √${targetValveDropBar.toFixed(3)} бар`,
      resultStr: `${requiredKvM3h} м³/(ч·бар⁰·⁵)`,
      snipRef: 'СП 510.1325800.2022'
    },
    {
      title: 'Авторитет регулирующего клапана (a)',
      formulaStr: 'a = ΔP_кл / ΔP_распол',
      substitutionStr: `${targetValveDropKPa} / ${totalAvailable.toFixed(2)}`,
      resultStr: `${valveAuthority} (${isAuthorityOptimal ? 'Оптимально 0.30–0.70' : 'Отклонение от нормы'})`,
      snipRef: 'СП 60.13330 / СП 510'
    },
    {
      title: 'Назначенная преднастройка балансировочного элемента',
      formulaStr: 'Подбор по номограмме производителя',
      substitutionStr: `Клапан ${valveInfo.name}`,
      resultStr: presetSetting,
      snipRef: 'Паспорт производителя'
    }
  ];

  return {
    excessPressureKPa,
    targetValveDropKPa,
    requiredKvM3h,
    valveAuthority,
    isAuthorityOptimal,
    presetSetting,
    orificeDiameterMm,
    isAcceptableBalance,
    warningNote,
    formulas
  };
}
