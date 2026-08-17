import React, { useState } from 'react';
import {
  Search,
  BookOpen,
  Wind,
  Thermometer,
  Flame,
  Droplets,
  ShieldAlert,
  SunMedium,
  Grid,
  ArrowRight,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { CalculatorId } from '../common/Sidebar';

interface CalculatorCatalogProps {
  onSelectCalc: (id: CalculatorId) => void;
}

interface CalcCardItem {
  id: CalculatorId;
  title: string;
  category: 'ОВиК' | 'ВК' | 'ЭОМ' | 'АР/КР' | 'СС' | 'ПОС';
  snip: string;
  description: string;
  icon: React.ReactNode;
  tags: string[];
  isAvailable: boolean;
}

export const CalculatorCatalog: React.FC<CalculatorCatalogProps> = ({ onSelectCalc }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Все');
  const [selectedSnip, setSelectedSnip] = useState<string>('Все');

  const catalogItems: CalcCardItem[] = [
    {
      id: 'climate',
      title: 'Строительная климатология городов РФ',
      category: 'ОВиК',
      snip: 'СП 131.2025',
      description: 'Расчетные параметры наружного воздуха А и Б (Tн.хп, Tн.тп, энтальпия I, скорости ветра, ГСОП, отопительный период).',
      icon: <SunMedium size={24} className="text-amber-400" />,
      tags: ['климат', 'города', 'температура', 'гсоп', 'сп131'],
      isAvailable: true
    },
    {
      id: 'thermal',
      title: 'Теплотехника: R₀ и проверка точки росы',
      category: 'ОВиК',
      snip: 'СП 50.13330.2024',
      description: 'Послойный расчет приведенного сопротивления теплопередаче R₀, проверка по Rreq, температурный градиент и точка росы.',
      icon: <Thermometer size={24} className="text-rose-400" />,
      tags: ['теплотехника', 'стена', 'утеплитель', 'точка росы', 'r0', 'сп50'],
      isAvailable: true
    },
    {
      id: 'duct',
      title: 'Аэродинамический расчет воздуховодов',
      category: 'ОВиК',
      snip: 'СП 60.13330.2020',
      description: 'Подбор круглых и прямоугольных сечений, расчет потерь давления на трение по Альтшулю, эквивалентные диаметры и КМС.',
      icon: <Wind size={24} className="text-cyan-400" />,
      tags: ['воздуховод', 'аэродинамика', 'сечение', 'давление', 'кмc', 'сп60'],
      isAvailable: true
    },
    {
      id: 'air_exchange',
      title: 'Воздухообмен помещений (4 методики)',
      category: 'ОВиК',
      snip: 'СП 60 / СанПиН',
      description: 'Расчет воздухообмена по людям (санитарная норма), кратностям, явным избыткам тепла и влаги с выбором максимума.',
      icon: <Grid size={24} className="text-blue-400" />,
      tags: ['воздухообмен', 'кратность', 'люди', 'теплоизбытки', 'санпин'],
      isAvailable: true
    },
    {
      id: 'heat_loss',
      title: 'Теплопотери здания и инфильтрация',
      category: 'ОВиК',
      snip: 'СП 60.13330.2020',
      description: 'Трансмиссионные потери тепла через ограждения по сторонам света и инфильтрация воздуха через окна.',
      icon: <Flame size={24} className="text-orange-400" />,
      tags: ['теплопотери', 'инфильтрация', 'нагрузка', 'отопление', 'баланс'],
      isAvailable: true
    },
    {
      id: 'hydraulics',
      title: 'Гидравлический расчет трубопроводов',
      category: 'ОВиК',
      snip: 'СП 60.13330.2020',
      description: 'Подбор диаметра труб отопления, удельные потери давления R (Па/м), скорость теплоносителя и местные потери.',
      icon: <Droplets size={24} className="text-blue-500" />,
      tags: ['гидравлика', 'трубы', 'диаметр', 'давление', 'насос', 'расход'],
      isAvailable: true
    },
    {
      id: 'underfloor',
      title: 'Водяной теплый пол (СП 60 / EN 1264)',
      category: 'ОВиК',
      snip: 'СП 60.13330.2020',
      description: 'Расчет шага укладки, температуры поверхности (≤ 26/29°C), теплового потока, длины и гидравлики петель.',
      icon: <Thermometer size={24} className="text-emerald-400" />,
      tags: ['теплый пол', 'шаг', 'петли', 'температура пола', 'покрытие'],
      isAvailable: true
    },
    {
      id: 'heaters',
      title: 'Калориферы, охладители и рекуператоры',
      category: 'ОВиК',
      snip: 'СП 60.13330.2020',
      description: 'Тепловая и холодильная мощность обработки притока, КПД рекуператора и проверка риска обмерзания вытяжки.',
      icon: <SunMedium size={24} className="text-purple-400" />,
      tags: ['калорифер', 'охладитель', 'рекуператор', 'обмерзание', 'кпд'],
      isAvailable: true
    },
    {
      id: 'smoke',
      title: 'Противодымная защита и подпор воздуха',
      category: 'ОВиК',
      snip: 'СП 7.13130.2013',
      description: 'Расход дымоудаления из коридоров, подпор воздуха в лестничные клетки/шахты с проверкой усилия на дверь (≤ 150 Н).',
      icon: <ShieldAlert size={24} className="text-red-400" />,
      tags: ['дымоудаление', 'подпор', 'пожар', 'дверь 150н', 'сп7'],
      isAvailable: true
    }
  ];

  const categories = ['Все', 'ОВиК', 'ВК', 'ЭОМ', 'АР/КР', 'СС', 'ПОС'];
  const snipFilters = ['Все', 'СП 131.2025', 'СП 50.13330.2024', 'СП 60.13330.2020', 'СП 7.13130.2013'];

  const filteredItems = catalogItems.filter((item) => {
    const matchesSearch =
      searchQuery === '' ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.snip.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCategory = selectedCategory === 'Все' || item.category === selectedCategory;
    const matchesSnip = selectedSnip === 'Все' || item.snip.includes(selectedSnip);

    return matchesSearch && matchesCategory && matchesSnip;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Hero Banner */}
      <div
        className="glass-card"
        style={{
          background: 'linear-gradient(135deg, rgba(30, 58, 138, 0.4) 0%, rgba(15, 23, 42, 0.8) 100%)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          padding: '32px',
          borderRadius: 'var(--radius-lg)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <span className="snip-badge" style={{ padding: '4px 10px', fontSize: '12px' }}>
            <BookOpen size={14} />
            Single Source of Truth
          </span>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Официальные методики Минстроя РФ
          </span>
        </div>
        <h1 style={{ fontSize: '28px', marginBottom: '10px', color: '#ffffff' }}>
          Инженерная платформа строительных калькуляторов «CalK_Stroy»
        </h1>
        <p style={{ fontSize: '15px', color: '#cbd5e1', maxWidth: '850px', lineHeight: 1.6 }}>
          Единый верифицируемый инструмент инженерных расчетов для проектировщиков, экспертов экспертизы, инженеров ПТО и прорабов на стройплощадке со 100% привязкой к формулам и таблицам СП РФ.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="glass-card" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search Input */}
          <div style={{ flex: 1, minWidth: '280px', position: 'relative' }}>
            <Search
              size={18}
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Поиск по названию, номеру СП (например СП 60), параметрам..."
              style={{ paddingLeft: '42px' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Pills */}
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '4px' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                className={`btn ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '8px 14px', fontSize: '13px' }}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Calculators */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 700 }}>
            Доступные инженерные калькуляторы ({filteredItems.length})
          </h3>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Раздел ОВиК (MVP) активен и проверен
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="glass-card interactive"
              style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => onSelectCalc(item.id)}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div
                    style={{
                      width: '46px',
                      height: '46px',
                      borderRadius: 'var(--radius-md)',
                      background: 'rgba(59, 130, 246, 0.1)',
                      border: '1px solid rgba(59, 130, 246, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {item.icon}
                  </div>
                  <span className="snip-badge">{item.snip}</span>
                </div>

                <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                  {item.title}
                </h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                  {item.description}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)' }}>
                <span style={{ fontSize: '11px', color: 'var(--accent-emerald)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <CheckCircle2 size={13} />
                  Верифицирован по СП
                </span>
                <span className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
                  Рассчитать <ArrowRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
