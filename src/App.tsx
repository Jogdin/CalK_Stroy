import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { Sidebar } from './components/common/Sidebar';
import { CalculatorCatalog } from './components/catalog/CalculatorCatalog';

// Calculators
import { ClimateCalculator } from './components/calculators/climate/ClimateCalculator';
import { ThermalCalculator } from './components/calculators/thermal/ThermalCalculator';
import { DuctCalculator } from './components/calculators/ventilation/DuctCalculator';
import { AirExchangeCalculator } from './components/calculators/ventilation/AirExchangeCalculator';
import { HeatersCalculator } from './components/calculators/ventilation/HeatersCalculator';
import { HeatLossCalculator } from './components/calculators/heating/HeatLossCalculator';
import { HydraulicsCalculator } from './components/calculators/heating/HydraulicsCalculator';
import { UnderfloorCalculator } from './components/calculators/heating/UnderfloorCalculator';
import { CoolingVrfCalculator } from './components/calculators/cooling/CoolingVrfCalculator';
import { SmokeCalculator } from './components/calculators/smoke/SmokeCalculator';

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [activeCalcId, setActiveCalcId] = useState<string>('cooling-vrf');
  const [isCatalogOpen, setIsCatalogOpen] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'design' | 'formula'>('design');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const renderCalculator = () => {
    switch (activeCalcId) {
      case 'climate':
        return <ClimateCalculator />;
      case 'thermal':
        return <ThermalCalculator />;
      case 'duct':
        return <DuctCalculator />;
      case 'air-exchange':
        return <AirExchangeCalculator />;
      case 'heaters':
        return <HeatersCalculator />;
      case 'heat-loss':
        return <HeatLossCalculator />;
      case 'hydraulics':
        return <HydraulicsCalculator />;
      case 'underfloor':
        return <UnderfloorCalculator />;
      case 'cooling-vrf':
        return <CoolingVrfCalculator />;
      case 'smoke':
        return <SmokeCalculator />;
      default:
        return <CoolingVrfCalculator />;
    }
  };

  const getCalcTitle = (id: string) => {
    switch (id) {
      case 'climate': return 'Строительная климатология (СП 131.2025)';
      case 'thermal': return 'Теплотехника: R₀ и градиент (СП 50.13330)';
      case 'duct': return 'Вентиляция: Аэродинамика, Акустика (СП 51) и Струи (СП 60)';
      case 'air-exchange': return 'Воздухообмен помещений (4 метода)';
      case 'heaters': return 'Термодинамика: Калориферы, Рекуперация и I-d диаграмма Рамзина';
      case 'heat-loss': return 'Теплопотери по зонам, Инсоляция и Баланс (СП 60.13330)';
      case 'hydraulics': return 'Водяное отопление: Гидравлика, Экспанзомат, Приборы, Kv и Компенсаторы (СП 60 / СП 41-101)';
      case 'underfloor': return 'Водяной теплый пол (СП 60 / EN 1264)';
      case 'cooling-vrf': return 'Холодоснабжение, чиллеры, VRF трассировка и ПДК (СП 60 / ГОСТ EN 378)';
      case 'smoke': return 'Противодымная вентиляция (СП 7.13130)';
      default: return 'Инженерный калькулятор';
    }
  };

  return (
    <div className="app-layout">
      {/* Левая боковая панель с яркими иконками элементов */}
      <Sidebar
        activeCalcId={activeCalcId}
        onSelectCalc={(id) => {
          setActiveCalcId(id);
          setIsCatalogOpen(false);
        }}
        onOpenCatalog={() => setIsCatalogOpen(true)}
      />

      {/* Основная рабочая область */}
      <div className="main-content">
        <Header
          theme={theme}
          setTheme={setTheme}
          activeCalcTitle={getCalcTitle(activeCalcId)}
          onOpenCatalog={() => setIsCatalogOpen(true)}
          activeViewMode={viewMode}
          onSelectViewMode={setViewMode}
        />

        <main className="content-container">
          {renderCalculator()}
        </main>
      </div>

      {/* Модальный каталог */}
      {isCatalogOpen && (
        <CalculatorCatalog
          onSelectCalc={(id) => {
            setActiveCalcId(id);
            setIsCatalogOpen(false);
          }}
          onClose={() => setIsCatalogOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
