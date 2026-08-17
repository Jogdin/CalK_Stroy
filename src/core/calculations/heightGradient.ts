import { HeightGradientInput, HeightGradientResult } from '../types';

/**
 * Расчет градиента температур по высоте помещения (СП 60.13330.2020 п. 5.3)
 * Для производственных цехов, складов, атриумов и помещений высотой более 4 м.
 */
export function calculateHeightGradient(input: HeightGradientInput): HeightGradientResult {
  const {
    roomHeightM,
    tWorkingZoneC,
    roomType,
    hasAirHeatingOrRecirculation = false
  } = input;

  // Базовый температурный градиент на 1 метр высоты выше рабочей зоны (h > 2.0 м)
  // по СП 60.13330.2020:
  // - Склады / цеха с малым тепловыделением: 0.3 - 0.5 °C/м
  // - Помещения с высокими тепловыделениями: 1.0 - 1.5 °C/м
  // - Атриумы / общественные залы: 0.4 - 0.7 °C/м
  let baseGradient = 0.5;

  switch (roomType) {
    case 'industrial_high_heat':
      baseGradient = 1.2;
      break;
    case 'industrial_normal':
      baseGradient = 0.8;
      break;
    case 'warehouse':
      baseGradient = 0.4;
      break;
    case 'atrium':
      baseGradient = 0.6;
      break;
    case 'public_hall':
      baseGradient = 0.5;
      break;
  }

  // При активной принудительной рециркуляции или дестратификаторах градиент снижается на 40-60%
  const effectiveGradient = hasAirHeatingOrRecirculation ? Number((baseGradient * 0.45).toFixed(2)) : baseGradient;

  // Высота зоны выше рабочей (рабочая зона по ГОСТ 30494 h_рз = 2.0 м)
  const deltaH = Math.max(0, roomHeightM - 2.0);

  // Температура под перекрытием (кровлей): t_п = t_рз + grad * (H - 2)
  const deltaTWorkingToCeiling = Number((effectiveGradient * deltaH).toFixed(2));
  const tUnderCeilingC = Number((tWorkingZoneC + deltaTWorkingToCeiling).toFixed(2));

  // Средняя расчетная температура помещения по объему:
  // t_ср = t_рз + (t_п - t_рз) / 2
  const tMeanRoomC = Number((tWorkingZoneC + deltaTWorkingToCeiling / 2).toFixed(2));

  // Генерация точек профиля для SVG визуализации
  const stepCount = Math.max(5, Math.ceil(roomHeightM));
  const points: { heightM: number; tempC: number }[] = [];

  for (let i = 0; i <= stepCount; i++) {
    const h = Number(((roomHeightM / stepCount) * i).toFixed(2));
    let t = tWorkingZoneC;
    if (h > 2.0) {
      t = tWorkingZoneC + effectiveGradient * (h - 2.0);
    }
    points.push({
      heightM: h,
      tempC: Number(t.toFixed(2))
    });
  }

  const formulas = [
    {
      title: 'Температурный градиент выше рабочей зоны (h > 2 м)',
      formulaStr: 'grad_t = f(Категория помещения, Рециркуляция)',
      substitutionStr: `${baseGradient} °C/м ${hasAirHeatingOrRecirculation ? '× 0.45 (рециркуляция)' : ''}`,
      resultStr: `${effectiveGradient} °C/м`,
      snipRef: 'СП 60.13330.2020 п. 5.3'
    },
    {
      title: 'Температура воздуха под перекрытием t_п',
      formulaStr: 't_п = t_рз + grad_t · (H - 2.0)',
      substitutionStr: `${tWorkingZoneC} + ${effectiveGradient} · (${roomHeightM} - 2.0)`,
      resultStr: `${tUnderCeilingC} °C`,
      snipRef: 'СП 60.13330.2020 Формула (5.1)'
    },
    {
      title: 'Средняя температура по объему помещения t_ср',
      formulaStr: 't_ср = t_рз + Δt_п / 2',
      substitutionStr: `${tWorkingZoneC} + ${deltaTWorkingToCeiling} / 2`,
      resultStr: `${tMeanRoomC} °C`,
      snipRef: 'СП 60.13330.2020 Приложение Д'
    }
  ];

  return {
    tempGradientDegPerM: effectiveGradient,
    tUnderCeilingC,
    tMeanRoomC,
    deltaTWorkingToCeiling,
    points,
    formulas
  };
}
