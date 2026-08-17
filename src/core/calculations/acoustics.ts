import {
  AcousticsInput,
  AcousticsResult,
  FanType,
  RoomCategoryAcoustic,
  SilencerType
} from '../types';

export const OCTAVE_FREQUENCIES = [63, 125, 250, 500, 1000, 2000, 4000, 8000];
export const A_WEIGHTING_CORRECTIONS = [-26.2, -16.1, -8.6, -3.2, 0.0, 1.2, 1.0, -1.1];

// Удельные уровни звуковой мощности вентиляторов и спектральные добавки
export const FAN_SPEC_DATA: Record<FanType, { name: string; lws: number; spectralDelta: number[] }> = {
  radial_backward: {
    name: 'Радиальный с лопатками назад (высокий КПД)',
    lws: 25,
    spectralDelta: [-2, -3, -4, -6, -9, -12, -16, -20]
  },
  radial_forward: {
    name: 'Радиальный с лопатками вперед (компактный)',
    lws: 32,
    spectralDelta: [-6, -4, -2, -5, -8, -11, -15, -19]
  },
  axial: {
    name: 'Осевой вентилятор',
    lws: 35,
    spectralDelta: [-4, -3, -2, -3, -5, -8, -12, -16]
  },
  duct_rectangular: {
    name: 'Канальный прямоугольный в шумоизолированном корпусе',
    lws: 27,
    spectralDelta: [-3, -3, -4, -6, -8, -11, -15, -19]
  },
  duct_round: {
    name: 'Канальный круглый',
    lws: 29,
    spectralDelta: [-3, -2, -3, -5, -7, -10, -14, -18]
  }
};

// Нормативы шума по СП 51.13330.2011 Таблица 1
export const ROOM_NORMS_DATA: Record<
  RoomCategoryAcoustic,
  { name: string; limitDba: number; octaveLimits: number[] }
> = {
  residential_night: {
    name: 'Жилые комнаты квартир (ночь 23:00-07:00)',
    limitDba: 30,
    octaveLimits: [59, 48, 40, 34, 29, 25, 22, 20]
  },
  residential_day: {
    name: 'Жилые комнаты квартир (день 07:00-23:00)',
    limitDba: 40,
    octaveLimits: [67, 57, 49, 44, 40, 37, 35, 33]
  },
  office_exec: {
    name: 'Кабинеты руководства, переговорные',
    limitDba: 35,
    octaveLimits: [63, 52, 45, 39, 35, 31, 28, 26]
  },
  office_open: {
    name: 'Рабочие помещения офисов (Open Space)',
    limitDba: 45,
    octaveLimits: [71, 61, 54, 49, 45, 42, 40, 38]
  },
  classroom: {
    name: 'Учебные классы, аудитории, библиотеки',
    limitDba: 35,
    octaveLimits: [63, 52, 45, 39, 35, 31, 28, 26]
  },
  conference: {
    name: 'Конференц-залы, зрительные залы',
    limitDba: 30,
    octaveLimits: [59, 48, 40, 34, 29, 25, 22, 20]
  },
  hospital_ward: {
    name: 'Палаты больниц, санаториев',
    limitDba: 30,
    octaveLimits: [59, 48, 40, 34, 29, 25, 22, 20]
  },
  retail: {
    name: 'Торговые залы супермаркетов, холлы',
    limitDba: 50,
    octaveLimits: [75, 66, 59, 54, 50, 47, 45, 43]
  },
  industrial_light: {
    name: 'Производственные цеха точной сборки / лаборатории',
    limitDba: 60,
    octaveLimits: [83, 74, 68, 64, 60, 58, 56, 54]
  },
  industrial_heavy: {
    name: 'Производственные цеха с постоянными рабочими местами',
    limitDba: 75,
    octaveLimits: [93, 85, 80, 77, 75, 74, 73, 72]
  }
};

// Затухание шумоглушителей по октавам (дБ)
export const SILENCER_DATA: Record<SilencerType, { name: string; attenuation: number[] }> = {
  none: {
    name: 'Без шумоглушителя',
    attenuation: [0, 0, 0, 0, 0, 0, 0, 0]
  },
  tubular_circular_600: {
    name: 'Трубчатый круглый L=600 мм',
    attenuation: [2, 4, 7, 12, 15, 14, 11, 8]
  },
  tubular_circular_900: {
    name: 'Трубчатый круглый L=900 мм',
    attenuation: [3, 6, 12, 18, 22, 20, 16, 11]
  },
  tubular_circular_1200: {
    name: 'Трубчатый круглый L=1200 мм (эффективный)',
    attenuation: [4, 8, 16, 24, 28, 25, 20, 14]
  },
  splitter_100_1000: {
    name: 'Пластинчатый глушитель (пластины 100 мм, L=1000 мм)',
    attenuation: [4, 9, 17, 26, 32, 28, 20, 14]
  },
  splitter_200_1000: {
    name: 'Пластинчатый глушитель (пластины 200 мм, L=1000 мм)',
    attenuation: [6, 13, 22, 30, 35, 30, 22, 15]
  },
  splitter_200_1500: {
    name: 'Пластинчатый глушитель увеличенный (пластины 200 мм, L=1500 мм)',
    attenuation: [8, 18, 30, 38, 42, 36, 26, 18]
  }
};

/**
 * Логарифмическое сложение уровней звука (дБ)
 */
export function sumDecibels(dbList: number[]): number {
  if (dbList.length === 0) return 0;
  let linearSum = 0;
  for (const db of dbList) {
    if (!isNaN(db)) {
      linearSum += Math.pow(10, 0.1 * db);
    }
  }
  return Math.round(10 * Math.log10(Math.max(1e-12, linearSum)) * 10) / 10;
}

/**
 * Расчет эквивалентного уровня звука в дБА по октавному спектру
 */
export function calcAWeightedDba(octaves: number[]): number {
  const corrected = octaves.map((val, idx) => val + (A_WEIGHTING_CORRECTIONS[idx] || 0));
  return sumDecibels(corrected);
}

/**
 * Полный акустический расчет вентиляционной системы (СП 51.13330.2011 / СП 60.13330.2020)
 */
export function calcAcoustics(input: AcousticsInput): AcousticsResult {
  const airFlowM3h = Math.max(10, input.airFlowM3h);
  const totalPressurePa = Math.max(10, input.totalPressurePa);
  const fanInfo = FAN_SPEC_DATA[input.fanType] || FAN_SPEC_DATA.radial_backward;
  const roomNorm = ROOM_NORMS_DATA[input.roomCategory] || ROOM_NORMS_DATA.office_exec;
  const silencerInfo = SILENCER_DATA[input.silencerType] || SILENCER_DATA.none;

  // 1. Расчет суммарного уровня звуковой мощности вентилятора Lw (СП 51 п. 11.2)
  // Lw = Lws + 10*lg(V) + 20*lg(P), где V в м³/с (L / 3600)
  const lws = fanInfo.lws;
  const airFlowM3s = airFlowM3h / 3600;
  const totalLwFan = lws + 10 * Math.log10(airFlowM3s) + 20 * Math.log10(totalPressurePa) - 3; // -3 дБ деление на нагнетание/всасывание
  
  // Октавный спектр вентилятора
  const fanSoundPowerOctaves = OCTAVE_FREQUENCIES.map((_, idx) => {
    return Math.round((totalLwFan + fanInfo.spectralDelta[idx]) * 10) / 10;
  });
  const totalFanPowerDba = calcAWeightedDba(fanSoundPowerOctaves);

  // 2. Затухание в прямых воздуховодах по октавам
  // Металлические неизолированные воздуховоды дают ~0.1 - 0.5 дБ/м в зависимости от частоты и диаметра
  const ductAttenuationOctaves = OCTAVE_FREQUENCIES.map((_, idx) => {
    let totalAtten = 0;
    for (const seg of input.ductSegments) {
      const len = Math.max(0, seg.lengthM);
      const isIns = seg.isInsulated;
      // базовый коэффициент затухания дБ/м
      const baseCoeffs = [0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
      const insMultiplier = isIns ? 3.5 : 1.0;
      totalAtten += len * baseCoeffs[idx] * insMultiplier;
    }
    return Math.round(totalAtten * 10) / 10;
  });

  // 3. Затухание в поворотах 90°
  const bendsCount = Math.max(0, input.bendsCount90);
  const bendOctaveCoeffs = [0.5, 1.0, 1.5, 2.5, 3.0, 3.0, 3.0, 3.0];
  const bendsAttenuationOctaves = OCTAVE_FREQUENCIES.map((_, idx) => {
    return Math.round(bendsCount * bendOctaveCoeffs[idx] * 10) / 10;
  });

  // 4. Затухание в ответвлениях (деление звуковой мощности)
  const branchesCount = Math.max(0, input.branchesCount);
  const branchAttenDb = branchesCount > 0 ? Math.round(10 * Math.log10(branchesCount + 1) * 10) / 10 : 0;
  const branchAttenuationOctaves = OCTAVE_FREQUENCIES.map(() => branchAttenDb);

  // 5. Отражение звука от конца воздуховода / решетки (СП 51 Таблица 17)
  // На низких частотах открытый конец трубы сильно отражает звук назад
  const endReflectionAttenuationOctaves = [12, 8, 4, 1.5, 0.5, 0, 0, 0];

  // 6. Затухание шумоглушителя
  const silencerAttenuationOctaves = [...silencerInfo.attenuation];

  // 7. Суммарное затухание в элементах тракта до выхода в помещение
  const totalSystemAttenuationOctaves = OCTAVE_FREQUENCIES.map((_, idx) => {
    return (
      ductAttenuationOctaves[idx] +
      bendsAttenuationOctaves[idx] +
      branchAttenuationOctaves[idx] +
      endReflectionAttenuationOctaves[idx] +
      silencerAttenuationOctaves[idx]
    );
  });

  // Звуковая мощность на выходе из решеток в помещение
  const outletSoundPowerOctaves = OCTAVE_FREQUENCIES.map((_, idx) => {
    return Math.max(0, fanSoundPowerOctaves[idx] - totalSystemAttenuationOctaves[idx]);
  });

  // 8. Расчет звукового давления в расчетной точке помещения (СП 51 п. 9.1)
  // Lp = Lw_вых - 10*lg(4*pi*r^2/Phi + 4/B_пом) + 10*lg(n_диффузоров)
  const dist = Math.max(0.5, input.distanceFromDiffuserM);
  const diffusersCount = Math.max(1, input.diffusersCountInRoom);
  const roomVol = Math.max(10, input.roomVolumeM3);
  const directivityFactor = 2; // полусферическое излучение от потолка/стены

  // Постоянная помещения B_0 = V / 20 (СП 51)
  const b0 = roomVol / 20;
  const roomFrequencyFactors = [0.8, 0.9, 1.0, 1.1, 1.2, 1.2, 1.1, 1.0];

  const roomAttenuationOctaves: number[] = [];
  const netSoundPressureOctaves: number[] = [];

  for (let idx = 0; idx < 8; idx++) {
    const bFreq = b0 * roomFrequencyFactors[idx];
    const directPart = directivityFactor / (4 * Math.PI * dist * dist);
    const revPart = 4 / bFreq;
    const roomSpaceFactor = 10 * Math.log10(1 / (directPart + revPart));
    const roomAtten = Math.round(roomSpaceFactor * 10) / 10;
    roomAttenuationOctaves.push(roomAtten);

    const diffusersCorrection = 10 * Math.log10(diffusersCount);
    const lp = Math.round((outletSoundPowerOctaves[idx] - roomAtten + diffusersCorrection) * 10) / 10;
    netSoundPressureOctaves.push(Math.max(0, lp));
  }

  // Суммарный эквивалентный уровень шума в дБА в расчетной точке
  const totalRoomNoiseDba = calcAWeightedDba(netSoundPressureOctaves);
  const noiseLimitDba = roomNorm.limitDba;
  const isCompliant = totalRoomNoiseDba <= noiseLimitDba;
  const requiredAttenuationDba = Math.max(0, Math.round((totalRoomNoiseDba - noiseLimitDba) * 10) / 10);

  // Рекомендация глушителя если есть превышение
  let recommendedSilencerName = 'Глушитель не требуется';
  if (!isCompliant) {
    if (requiredAttenuationDba <= 8) {
      recommendedSilencerName = 'Трубчатый глушитель L=600-900 мм';
    } else if (requiredAttenuationDba <= 16) {
      recommendedSilencerName = 'Трубчатый глушитель L=1200 мм или пластинчатый 100 мм (L=1000 мм)';
    } else {
      recommendedSilencerName = 'Пластинчатый глушитель повышенной эффективности 200 мм (L=1000-1500 мм)';
    }
  }

  const formulas: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef: string;
  }[] = [];

  formulas.push({
    title: 'Звуковая мощность вентилятора по расходу и давлению',
    formulaStr: 'L_w = L_{w,уд} + 10 \\lg(L) + 20 \\lg(P) - 3',
    substitutionStr: `L_w = ${lws} + 10 \\lg(${airFlowM3h}) + 20 \\lg(${totalPressurePa}) - 3`,
    resultStr: `L_w = ${Math.round(totalLwFan)} дБ (${totalFanPowerDba} дБА)`,
    snipRef: 'СП 51.13330.2011 п. 11.2'
  });

  formulas.push({
    title: 'Уровень звукового давления в расчетной точке помещения',
    formulaStr: 'L_p = L_{w,вых} - 10 \\lg\\left(\\frac{\\Phi}{4 \\pi r^2} + \\frac{4}{B_{пом}}\\right) + 10 \\lg(n)',
    substitutionStr: `L_{p} = ${Math.round(totalFanPowerDba)} дБА - \\Sigma \\Delta L_{тракта} (${Math.round(totalRoomNoiseDba)} дБА), \\quad r = ${dist} м, \\quad n = ${diffusersCount}`,
    resultStr: `L_{A,экв} = ${totalRoomNoiseDba} дБА (Норматив: ${noiseLimitDba} дБА) — ${isCompliant ? 'НОРМА СОБЛЮДЕНА' : 'ТРЕБУЕТСЯ ШУМОГЛУШИТЕЛЬ'}`,
    snipRef: 'СП 51.13330.2011 Таблица 1'
  });

  return {
    octaveFrequencies: OCTAVE_FREQUENCIES,
    fanSoundPowerOctaves,
    ductAttenuationOctaves,
    bendsAttenuationOctaves,
    branchAttenuationOctaves,
    endReflectionAttenuationOctaves,
    silencerAttenuationOctaves,
    roomAttenuationOctaves,
    netSoundPressureOctaves,
    sp51LimitOctaves: roomNorm.octaveLimits,
    totalRoomNoiseDba,
    noiseLimitDba,
    isCompliant,
    requiredAttenuationDba,
    totalFanPowerDba,
    recommendedSilencerName,
    roomCategoryName: roomNorm.name,
    formulas
  };
}
