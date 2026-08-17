import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { Sidebar, CalculatorId } from './components/common/Sidebar';
import { CalculatorCatalog } from './components/catalog/CalculatorCatalog';
import { ClimateCalculator } from './components/calculators/climate/ClimateCalculator';
import { ThermalCalculator } from './components/calculators/thermal/ThermalCalculator';
import { DuctCalculator } from './components/calculators/ventilation/DuctCalculator';
import { AirExchangeCalculator } from './components/calculators/ventilation/AirExchangeCalculator';
import { HeatersCalculator } from './components/calculators/ventilation/HeatersCalculator';
import { HeatLossCalculator } from './components/calculators/heating/HeatLossCalculator';
import { HydraulicsCalculator } from './components/calculators/heating/HydraulicsCalculator';
import { UnderfloorCalculator } from './components/calculators/heating/UnderfloorCalculator';
import { SmokeCalculator } from './components/calculators/smoke/SmokeCalculator';

export const App: React.FC = () => {
  const [activeCalc, setActiveCalc] = useState<CalculatorId>('catalog');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const getCalcTitle = (id: CalculatorId): string => {
    switch (id) {
      case 'catalog':
        return 'Каталог калькуляторов';
      case 'climate':
        return 'Строительная климатология (СП 131.2025)';
      case 'thermal':
        return 'Теплотехника: R₀ и точка росы (СП 50.13330)';
      case 'duct':
        return 'Аэродинамика воздуховодов (СП 60.13330)';
      case 'air_exchange':
        return 'Воздухообмен помещений (СП 60 / СанПиН)';
      case 'heaters':
        return 'Калориферы и рекуператоры (СП 60.13330)';
      case 'heat_loss':
        return 'Теплопотери и инфильтрация (СП 60.13330)';
      case 'hydraulics':
        return 'Гидравлика отопления (СП 60.13330)';
      case 'underfloor':
        return 'Водяной теплый пол (СП 60.13330)';
      case 'smoke':
        return 'Противодымная защита (СП 7.13130)';
      default:
        return '';
    }
  };

  const renderActiveCalculator = () => {
    switch (activeCalc) {
      case 'catalog':
        return <CalculatorCatalog onSelectCalc={(id) => setActiveCalc(id)} />;
      case 'climate':
        return <ClimateCalculator onNavigateToThermal={() => setActiveCalc('thermal')} />;
      case 'thermal':
        return <ThermalCalculator />;
      case 'duct':
        return <DuctCalculator />;
      case 'air_exchange':
        return <AirExchangeCalculator />;
      case 'heaters':
        return <HeatersCalculator />;
      case 'heat_loss':
        return <HeatLossCalculator />;
      case 'hydraulics':
        return <HydraulicsCalculator />;
      case 'underfloor':
        return <UnderfloorCalculator />;
      case 'smoke':
        return <SmokeCalculator />;
      default:
        return <CalculatorCatalog onSelectCalc={(id) => setActiveCalc(id)} />;
    }
  };

  return (
    <div className="app-layout">
      {/* Боковая навигация */}
      <Sidebar activeCalc={activeCalc} onSelectCalc={(id) => setActiveCalc(id)} />

      {/* Основной контент */}
      <main className="main-content">
        <Header
          theme={theme}
          setTheme={setTheme}
          activeCalcTitle={getCalcTitle(activeCalc)}
          onOpenCatalog={() => setActiveCalc('catalog')}
        />

        <div className="content-container">
          {renderActiveCalculator()}
        </div>
      </main>
    </div>
  );
};

export default App;
