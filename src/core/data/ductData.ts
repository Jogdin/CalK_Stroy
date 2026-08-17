export interface DuctStandardSize {
  diameter?: number;
  width?: number;
  height?: number;
}

export const STANDARD_ROUND_DIAMETERS_MM = [
  100, 125, 140, 160, 180, 200, 225, 250, 280, 315, 355, 400, 450, 500, 560, 630, 710, 800, 900, 1000, 1120, 1250
];

export const STANDARD_RECT_SIZES_MM = [
  { width: 150, height: 100 },
  { width: 150, height: 150 },
  { width: 200, height: 100 },
  { width: 200, height: 150 },
  { width: 200, height: 200 },
  { width: 250, height: 150 },
  { width: 250, height: 200 },
  { width: 250, height: 250 },
  { width: 300, height: 150 },
  { width: 300, height: 200 },
  { width: 300, height: 250 },
  { width: 300, height: 300 },
  { width: 400, height: 200 },
  { width: 400, height: 250 },
  { width: 400, height: 300 },
  { width: 400, height: 400 },
  { width: 500, height: 250 },
  { width: 500, height: 300 },
  { width: 500, height: 400 },
  { width: 500, height: 500 },
  { width: 600, height: 300 },
  { width: 600, height: 400 },
  { width: 600, height: 500 },
  { width: 600, height: 600 },
  { width: 800, height: 400 },
  { width: 800, height: 500 },
  { width: 800, height: 600 },
  { width: 800, height: 800 },
  { width: 1000, height: 500 },
  { width: 1000, height: 600 },
  { width: 1000, height: 800 },
  { width: 1000, height: 1000 },
  { width: 1200, height: 800 },
  { width: 1200, height: 1000 }
];

export const DUCT_ROUGHNESS_VALUES = [
  { id: 'steel_galv', name: 'Оцинкованная листовая сталь (новая)', kMm: 0.1 },
  { id: 'steel_rust', name: 'Сталь листовая бывшая в употреблении / ржавая', kMm: 0.5 },
  { id: 'plastic_pvc', name: 'Пластик / ПВХ / винипласт', kMm: 0.02 },
  { id: 'flexible_alu', name: 'Гибкий алюминиевый воздуховод (растянутый)', kMm: 1.0 },
  { id: 'concrete_smooth', name: 'Бетонные / шлакобетонные каналы (затертые)', kMm: 1.5 },
  { id: 'brick_channel', name: 'Кирпичные каналы', kMm: 4.0 }
];

export const COMMON_KMS_ELEMENTS = [
  { id: 'elbow_90_round', name: 'Отвод круглый 90° (R = D)', zeta: 0.35 },
  { id: 'elbow_45_round', name: 'Отвод круглый 45°', zeta: 0.20 },
  { id: 'elbow_90_rect', name: 'Отвод прямоугольный 90° с направляющими лопатками', zeta: 0.45 },
  { id: 'elbow_90_rect_sharp', name: 'Отвод прямоугольный 90° без лопаток', zeta: 1.20 },
  { id: 'diffuser_smooth', name: 'Плавный переход (конфузор / диффузор)', zeta: 0.15 },
  { id: 'tee_branch_inflow', name: 'Тройник на приток (на ответвление)', zeta: 0.90 },
  { id: 'tee_straight_inflow', name: 'Тройник на приток (на проход)', zeta: 0.25 },
  { id: 'tee_branch_exhaust', name: 'Тройник на вытяжку (на ответвление)', zeta: 1.20 },
  { id: 'fire_damper_open', name: 'Клапан противопожарный открытый', zeta: 0.40 },
  { id: 'check_valve_open', name: 'Обратный клапан лепестковый', zeta: 0.70 },
  { id: 'grille_air_supply', name: 'Решетка приточная регулируемая', zeta: 1.80 },
  { id: 'silencer_splitter', name: 'Шумоглушитель трубчатый / пластинчатый', zeta: 0.60 }
];
