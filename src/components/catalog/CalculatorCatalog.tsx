import React, { useState } from 'react';
import {
  Search,
  Thermometer,
  Layers,
  Wind,
  Fan,
  Flame,
  Droplets,
  Grid,
  ShieldAlert,
  ArrowRight,
  BookOpen,
  X,
  Snowflake
} from 'lucide-react';

export interface CalculatorCatalogProps {
  onSelectCalc: (id: string) => void;
  onSelectCalculator?: (id: string) => void;
  onClose?: () => void;
}

const CATALOG_ITEMS = [
  {
    id: 'climate',
    name: 'Строительная климатология РФ',
    snip: 'СП 131.2025',
    category: 'Климат',
    desc: 'Расчетные параметры А и Б наружного воздуха, энтальпия, скорость ветра и ГСОП для всех городов РФ.',
    icon: Thermometer,
    color: '#38bdf8'
  },
  {
    id: 'thermal',
    name: 'Теплотехника стены: R₀ и точка росы',
    snip: 'СП 50.13330.2024',
    category: 'Ограждающие конструкции',
    desc: 'Послойный расчет сопротивления теплопередаче, проверка санитарно-гигиенического перепада и температурный градиент.',
    icon: Layers,
    color: '#fbbf24'
  },
  {
    id: 'duct',
    name: 'Аэродинамика, Акустика (СП 51) и Струи',
    snip: 'СП 60 / СП 51.13330',
    category: 'Вентиляция',
    desc: 'Подбор сечений по Альтшулю, акустический расчет шума по октавам 63–8000 Гц, подбор шумоглушителей и дальнобойность струй.',
    icon: Wind,
    color: '#34d399'
  },
  {
    id: 'air-exchange',
    name: 'Расчет воздухообмена (4 методики)',
    snip: 'СП 60.13330 / СанПиН',
    category: 'Вентиляция',
    desc: 'Сравнение расходов воздуха по санитарным нормам (людям), кратностям, избыткам тепла и влаги.',
    icon: Fan,
    color: '#f472b6'
  },
  {
    id: 'heaters',
    name: 'Калориферы и I-d диаграмма Рамзина',
    snip: 'СП 60.13330 / ГОСТ 8.524',
    category: 'Вентиляция',
    desc: 'Тепловой расчет калориферов/охладителей, КПД рекуперации и интерактивная I-d диаграмма влажного воздуха с лучами процессов.',
    icon: Flame,
    color: '#fb923c'
  },
  {
    id: 'heat-loss',
    name: 'Теплопотери, инсоляция и баланс',
    snip: 'СП 60.13330.2020',
    category: 'Отопление',
    desc: 'Расчет полов по 4 зонам, инсоляция через окна, теплопоступления от людей/техники и круглогодичный баланс тепла и влаги.',
    icon: Thermometer,
    color: '#a78bfa'
  },
  {
    id: 'hydraulics',
    name: 'Водяное отопление, арматура и балансировка',
    snip: 'СП 60.13330 / СП 41-101',
    category: 'Отопление',
    desc: 'Гидравлика труб, подбор мембранного экспанзомата, пересчет радиаторов по LMTD, балансировка Kv и расчет компенсаторов удлинений.',
    icon: Droplets,
    color: '#60a5fa'
  },
  {
    id: 'underfloor',
    name: 'Водяной теплый пол',
    snip: 'СП 60.13330 / EN 1264',
    category: 'Отопление',
    desc: 'Тепловой поток, температура поверхности, длина и гидравлические потери петель по типам напольных покрытий.',
    icon: Grid,
    color: '#f59e0b'
  },
  {
    id: 'cooling-vrf',
    name: 'Холодоснабжение, чиллеры и VRF',
    snip: 'СП 60.13330 / EN 378',
    category: 'Холодоснабжение',
    desc: 'Сбор холодильных нагрузок, расчет буферной емкости чиллера против тактования, подбор рефнетов и диаметров VRF трасс, проверка ПДК фреона.',
    icon: Snowflake,
    color: '#06b6d4'
  },
  {
    id: 'smoke',
    name: 'Противодымная защита (СП 7)',
    snip: 'СП 7.13130.2013 Изм. 4',
    category: 'Безопасность',
    desc: 'Дымоудаление из атриумов и залов (СП 7/ВНИИПО, plugholing), приточная компенсация (v ≤ 1.0 м/с), тамбур-шлюзы и лифты, коридоры и ЛК (F ≤ 150 Н).',
    icon: ShieldAlert,
    color: '#f87171'
  }
];

export const CalculatorCatalog: React.FC<CalculatorCatalogProps> = ({
  onSelectCalc,
  onSelectCalculator,
  onClose
}) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('Все');

  const handleSelect = (id: string) => {
    if (onSelectCalc) onSelectCalc(id);
    if (onSelectCalculator) onSelectCalculator(id);
    if (onClose) onClose();
  };

  const categories = ['Все', 'Холодоснабжение', 'Вентиляция', 'Отопление', 'Ограждающие конструкции', 'Климат', 'Безопасность'];

  const filtered = CATALOG_ITEMS.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.snip.toLowerCase().includes(search.toLowerCase()) ||
      item.desc.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'Все' || item.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: '900px', padding: '32px' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
              Каталог инженерных калькуляторов ОВиК
            </h2>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Сертифицированные алгоритмы СП РФ для проектировщиков и инженеров
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={24} />
            </button>
          )}
        </div>

        {/* Search and Filters */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={18}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: '42px', fontSize: '15px' }}
              placeholder="Поиск по названию, номеру СП или назначению..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '13px',
                  fontWeight: 600,
                  border: '1px solid',
                  borderColor: activeCategory === cat ? '#3b82f6' : 'var(--border-subtle)',
                  background: activeCategory === cat ? '#eff6ff' : 'var(--bg-card)',
                  color: activeCategory === cat ? '#2563eb' : 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* List of Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px', maxHeight: '55vh', overflowY: 'auto' }}>
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className="glass-card interactive"
                style={{
                  cursor: 'pointer',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: `${item.color}15`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: item.color
                    }}
                  >
                    <Icon size={22} />
                  </div>
                  <span className="snip-badge">{item.snip}</span>
                </div>

                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
                    {item.name}
                  </h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    {item.desc}
                  </p>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600, color: '#2563eb', marginTop: 'auto' }}>
                  <span>Открыть расчет</span>
                  <ArrowRight size={14} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
