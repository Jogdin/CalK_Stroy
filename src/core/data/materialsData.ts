import { MaterialData } from '../types';

export const MATERIALS_DATABASE: MaterialData[] = [
  // Бетоны и железобетон
  {
    id: 'concrete_heavy',
    category: 'Бетоны',
    name: 'Железобетон / Тяжелый бетон',
    density: 2500,
    lambdaA: 1.92,
    lambdaB: 2.04,
    mu: 0.03,
    heatCapacity: 0.84
  },
  {
    id: 'concrete_expanded_clay_1200',
    category: 'Бетоны',
    name: 'Керамзитобетон на кварцевом песке (ρ=1200)',
    density: 1200,
    lambdaA: 0.47,
    lambdaB: 0.52,
    mu: 0.09,
    heatCapacity: 0.84
  },
  {
    id: 'gas_concrete_d400',
    category: 'Ячеистые бетоны',
    name: 'Газобетон / Пенобетон автоклавный D400',
    density: 400,
    lambdaA: 0.11,
    lambdaB: 0.12,
    mu: 0.23,
    heatCapacity: 0.84
  },
  {
    id: 'gas_concrete_d500',
    category: 'Ячеистые бетоны',
    name: 'Газобетон / Пенобетон автоклавный D500',
    density: 500,
    lambdaA: 0.14,
    lambdaB: 0.16,
    mu: 0.20,
    heatCapacity: 0.84
  },
  {
    id: 'gas_concrete_d600',
    category: 'Ячеистые бетоны',
    name: 'Газобетон автоклавный D600',
    density: 600,
    lambdaA: 0.18,
    lambdaB: 0.22,
    mu: 0.17,
    heatCapacity: 0.84
  },
  // Каменная кладка и кирпич
  {
    id: 'brick_clay_solid',
    category: 'Кирпич и кладка',
    name: 'Кирпич глиняный обыкновенный сплошной (на ц/п растворе)',
    density: 1800,
    lambdaA: 0.70,
    lambdaB: 0.81,
    mu: 0.11,
    heatCapacity: 0.88
  },
  {
    id: 'brick_clay_hollow',
    category: 'Кирпич и кладка',
    name: 'Кирпич глиняный пустотелый (ρ=1400)',
    density: 1400,
    lambdaA: 0.52,
    lambdaB: 0.58,
    mu: 0.14,
    heatCapacity: 0.88
  },
  {
    id: 'brick_silicate_solid',
    category: 'Кирпич и кладка',
    name: 'Кирпич силикатный сплошной',
    density: 1900,
    lambdaA: 0.81,
    lambdaB: 0.87,
    mu: 0.09,
    heatCapacity: 0.88
  },
  // Теплоизоляционные материалы
  {
    id: 'mineral_wool_soft',
    category: 'Теплоизоляция',
    name: 'Минераловатные плиты ненагружаемые (ρ=50)',
    density: 50,
    lambdaA: 0.041,
    lambdaB: 0.044,
    mu: 0.55,
    heatCapacity: 0.84
  },
  {
    id: 'mineral_wool_rigid',
    category: 'Теплоизоляция',
    name: 'Минераловатные плиты повышенной жесткости / Фасад (ρ=140)',
    density: 140,
    lambdaA: 0.042,
    lambdaB: 0.045,
    mu: 0.49,
    heatCapacity: 0.84
  },
  {
    id: 'polystyrene_eps',
    category: 'Теплоизоляция',
    name: 'Пенополистирол вспененный EPS / ППС (ρ=25)',
    density: 25,
    lambdaA: 0.038,
    lambdaB: 0.041,
    mu: 0.05,
    heatCapacity: 1.34
  },
  {
    id: 'polystyrene_xps',
    category: 'Теплоизоляция',
    name: 'Экструдированный пенополистирол XPS (ρ=35)',
    density: 35,
    lambdaA: 0.031,
    lambdaB: 0.033,
    mu: 0.005,
    heatCapacity: 1.34
  },
  {
    id: 'pir_panel',
    category: 'Теплоизоляция',
    name: 'PIR-плиты (пенополиизоцианурат с фольгой)',
    density: 32,
    lambdaA: 0.022,
    lambdaB: 0.024,
    mu: 0.002,
    heatCapacity: 1.40
  },
  // Древесина и отделка
  {
    id: 'wood_pine_across',
    category: 'Дерево и плиты',
    name: 'Сосна, ель поперек волокон',
    density: 500,
    lambdaA: 0.14,
    lambdaB: 0.18,
    mu: 0.06,
    heatCapacity: 2.30
  },
  {
    id: 'osb_board',
    category: 'Дерево и плиты',
    name: 'ОСП / OSB-плита',
    density: 650,
    lambdaA: 0.13,
    lambdaB: 0.15,
    mu: 0.04,
    heatCapacity: 1.70
  },
  {
    id: 'gypsum_board',
    category: 'Отделочные материалы',
    name: 'Гипсокартонные листы (ГКЛ)',
    density: 800,
    lambdaA: 0.19,
    lambdaB: 0.21,
    mu: 0.075,
    heatCapacity: 0.84
  },
  {
    id: 'cement_mortar',
    category: 'Отделочные материалы',
    name: 'Цементно-песчаный раствор / стяжка',
    density: 1800,
    lambdaA: 0.76,
    lambdaB: 0.93,
    mu: 0.09,
    heatCapacity: 0.84
  },
  {
    id: 'lime_plaster',
    category: 'Отделочные материалы',
    name: 'Штукатурка известково-песчаная',
    density: 1600,
    lambdaA: 0.70,
    lambdaB: 0.81,
    mu: 0.12,
    heatCapacity: 0.84
  }
];
