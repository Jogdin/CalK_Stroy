import React, { useState } from 'react';
import {
  calcSmokeExhaust,
  calcPressurization,
  calculateAtriumSmokeExhaust,
  calculateSmokeCompensation,
  calculateAirlockPressurization,
  calculateElevatorShaftPressurization
} from '../../../core/calculations';
import {
  LargeVolumeRoomType,
  CompensationAirSupplyType,
  AirlockCategory
} from '../../../core/types';
import { SnipTooltip } from '../../common/SnipTooltip';
import { FormulaCard } from '../../common/FormulaCard';
import { ExportBar } from '../../common/ExportBar';
import { DoorForceDiagramSvg } from '../../visualizations/DoorForceDiagramSvg';
import { SmokeAtriumVisualSvg } from '../../visualizations/SmokeAtriumVisualSvg';
import { AirlockPressurizationSvg } from '../../visualizations/AirlockPressurizationSvg';
import {
  ShieldAlert,
  Wind,
  Flame,
  AlertTriangle,
  CheckCircle,
  Building2,
  Maximize2,
  ArrowDownToLine,
  Layers,
  DoorClosed
} from 'lucide-react';

export const SmokeCalculator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'atrium' | 'compensation' | 'airlock' | 'corridor_stair'>('atrium');

  // ==========================================
  // 1. Параметры: Помещения большого объема (Атриумы / Залы / Склады)
  // ==========================================
  const [atriumRoomType, setAtriumRoomType] = useState<LargeVolumeRoomType>('atrium');
  const [atriumAreaM2, setAtriumAreaM2] = useState<number>(450);
  const [atriumHeightM, setAtriumHeightM] = useState<number>(12.0);
  const [smokeFreeHeightM, setSmokeFreeHeightM] = useState<number>(7.5);
  const [fireAreaM2, setFireAreaM2] = useState<number>(9.0);
  const [firePerimeterM, setFirePerimeterM] = useState<number>(12.0);
  const [firePowerKW, setFirePowerKW] = useState<number>(3000);
  const [hasSprinklers, setHasSprinklers] = useState<boolean>(true);
  const [dampersCount, setDampersCount] = useState<number>(4);

  // ==========================================
  // 2. Параметры: Приточная компенсация дымоудаления (СП 7 п. 8.8)
  // ==========================================
  const [compSmokeFlowM3h, setCompSmokeFlowM3h] = useState<number>(45000);
  const [compSmokeTempC, setCompSmokeTempC] = useState<number>(280);
  const [compOutsideTempC, setCompOutsideTempC] = useState<number>(-25);
  const [compSupplyType, setCompSupplyType] = useState<CompensationAirSupplyType>('mechanical');
  const [compImbalanceFactor, setCompImbalanceFactor] = useState<number>(0.80);
  const [compMaxVelocityMs, setCompMaxVelocityMs] = useState<number>(1.0);
  const [compOpeningsCount, setCompOpeningsCount] = useState<number>(2);

  // ==========================================
  // 3. Параметры: Тамбур-шлюзы и шахты лифтов
  // ==========================================
  const [airlockCategory, setAirlockCategory] = useState<AirlockCategory>('residential_public');
  const [airlockDoorWidthM, setAirlockDoorWidthM] = useState<number>(1.0);
  const [airlockDoorHeightM, setAirlockDoorHeightM] = useState<number>(2.1);
  const [airlockTargetDeltaPPa, setAirlockTargetDeltaPPa] = useState<number>(35);
  const [airlockFloorCount, setAirlockFloorCount] = useState<number>(16);
  const [isFirefightersLift, setIsFirefightersLift] = useState<boolean>(true);

  // ==========================================
  // 4. Параметры: Коридоры и лестничные клетки
  // ==========================================
  const [corridorAreaM2, setCorridorAreaM2] = useState<number>(65);
  const [corridorLengthM, setCorridorLengthM] = useState<number>(32);
  const [doorWidthM, setDoorWidthM] = useState<number>(0.9);
  const [doorHeightM, setDoorHeightM] = useState<number>(2.1);
  const [smokeTempC, setSmokeTempC] = useState<number>(300);

  const [staircaseType, setStaircaseType] = useState<'H2' | 'H3' | 'lift_shaft'>('H2');
  const [floorCount, setFloorCount] = useState<number>(12);
  const [doorsOpenCount, setDoorsOpenCount] = useState<number>(1);
  const [windSpeedMs, setWindSpeedMs] = useState<number>(4.4);
  const [outsideTempC, setOutsideTempC] = useState<number>(-25);
  const [insideTempC, setInsideTempC] = useState<number>(20);

  // ==========================================
  // Выполнение расчетов
  // ==========================================
  const atriumResult = calculateAtriumSmokeExhaust({
    roomType: atriumRoomType,
    roomAreaM2: atriumAreaM2,
    roomHeightM: atriumHeightM,
    smokeFreeHeightM,
    fireAreaM2,
    firePerimeterM,
    fireHeatPowerKW: firePowerKW,
    hasSprinklers,
    dampersCount
  });

  const compResult = calculateSmokeCompensation({
    smokeExhaustVolumeM3h: activeTab === 'atrium' ? atriumResult.smokeVolumeFlowM3h : compSmokeFlowM3h,
    smokeTempC: activeTab === 'atrium' ? atriumResult.smokeTempC : compSmokeTempC,
    outsideTempC: compOutsideTempC,
    compensationSupplyType: compSupplyType,
    imbalanceFactor: compImbalanceFactor,
    maxAirVelocityMs: compMaxVelocityMs,
    openingsCount: compOpeningsCount
  });

  const airlockResult = calculateAirlockPressurization({
    airlockCategory,
    doorWidthM: airlockDoorWidthM,
    doorHeightM: airlockDoorHeightM,
    targetClosedDeltaPPa: airlockTargetDeltaPPa
  });

  const elevatorResult = calculateElevatorShaftPressurization({
    floorCount: airlockFloorCount,
    isFirefightersLift,
    liftDoorWidthM: airlockDoorWidthM,
    liftDoorHeightM: airlockDoorHeightM,
    outsideTempC: compOutsideTempC
  });

  const corridorResult = calcSmokeExhaust({
    corridorAreaM2,
    corridorLengthM,
    doorWidthM,
    doorHeightM,
    smokeTempC
  });

  const stairPressResult = calcPressurization({
    staircaseType,
    floorCount,
    doorWidthM,
    doorHeightM,
    doorsOpenCount,
    windSpeedMs,
    outsideTempC,
    insideTempC
  });

  // Пресеты для помещений большого объема
  const applyAtriumPreset = (preset: 'atrium_12' | 'hall_8' | 'parking_3' | 'warehouse_14') => {
    switch (preset) {
      case 'atrium_12':
        setAtriumRoomType('atrium');
        setAtriumAreaM2(500);
        setAtriumHeightM(12.0);
        setSmokeFreeHeightM(7.5);
        setFireAreaM2(9.0);
        setFirePerimeterM(12.0);
        setFirePowerKW(2500);
        setHasSprinklers(true);
        setDampersCount(4);
        break;
      case 'hall_8':
        setAtriumRoomType('shopping_hall');
        setAtriumAreaM2(1200);
        setAtriumHeightM(8.0);
        setSmokeFreeHeightM(4.5);
        setFireAreaM2(12.0);
        setFirePerimeterM(14.0);
        setFirePowerKW(3500);
        setHasSprinklers(true);
        setDampersCount(4);
        break;
      case 'parking_3':
        setAtriumRoomType('parking_underground');
        setAtriumAreaM2(800);
        setAtriumHeightM(3.6);
        setSmokeFreeHeightM(2.0);
        setFireAreaM2(18.0);
        setFirePerimeterM(17.0);
        setFirePowerKW(3000);
        setHasSprinklers(true);
        setDampersCount(3);
        break;
      case 'warehouse_14':
        setAtriumRoomType('warehouse_rack');
        setAtriumAreaM2(2500);
        setAtriumHeightM(14.0);
        setSmokeFreeHeightM(8.0);
        setFireAreaM2(25.0);
        setFirePerimeterM(20.0);
        setFirePowerKW(6000);
        setHasSprinklers(true);
        setDampersCount(6);
        break;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div className="glass-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <span className="snip-badge">СП 7.13130.2013 Изм. 4</span>
              <span className="snip-badge" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', borderColor: '#ef4444' }}>
                МР ВНИИПО МЧС РФ
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Противодымная защита зданий и сооружений
              </span>
            </div>
            <h2 style={{ fontSize: '22px', fontWeight: 800 }}>
              Расширенная противодымная вентиляция и безопасность (ЭТАП 6)
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Полный спектр расчетов: Дымоудаление из атриумов и залов (plugholing), приточная компенсация (v ≤ 1.0 м/с), тамбур-шлюзы и шахты лифтов, коридоры и лестничные клетки (F ≤ 150 Н).
            </p>
          </div>

          <ExportBar
            calculatorTitle={
              activeTab === 'atrium'
                ? 'Дымоудаление из помещений большого объема (Атриум/Зал)'
                : activeTab === 'compensation'
                ? 'Приточная компенсация дымоудаления'
                : activeTab === 'airlock'
                ? 'Подпор в тамбур-шлюзы и шахты лифтов'
                : 'Дымоудаление из коридоров и подпор в ЛК'
            }
            snipCode="СП 7.13130.2013 Изм. 4 / МР ВНИИПО"
            inputData={
              activeTab === 'atrium'
                ? {
                    'Тип помещения': atriumRoomType,
                    'Высота помещения, м': atriumHeightM,
                    'Высота незадымляемой зоны y, м': smokeFreeHeightM,
                    'Мощность очага Qk, кВт': firePowerKW,
                    'Спринклерное тушение': hasSprinklers ? 'Да' : 'Нет',
                    'Клапанов ДУ, шт': dampersCount
                  }
                : activeTab === 'compensation'
                ? {
                    'Расход дымоудаления, м³/ч': compSmokeFlowM3h,
                    'Температура дыма, °C': compSmokeTempC,
                    'Наружная температура, °C': compOutsideTempC,
                    'Коэффициент компенсации': compImbalanceFactor,
                    'Лимит скорости, м/с': compMaxVelocityMs
                  }
                : activeTab === 'airlock'
                ? {
                    'Категория тамбур-шлюза': airlockCategory,
                    'Дверь, м': `${airlockDoorWidthM} × ${airlockDoorHeightM}`,
                    'Перепад закрытых дверей, Па': airlockTargetDeltaPPa,
                    'Этажность здания': airlockFloorCount
                  }
                : {
                    'Площадь коридора, м²': corridorAreaM2,
                    'Длина коридора, м': corridorLengthM,
                    'Тип ЛК': staircaseType,
                    'Этажность': floorCount
                  }
            }
            resultsData={
              activeTab === 'atrium'
                ? {
                    'Массовый расход дыма, кг/с': atriumResult.smokeMassFlowKgS,
                    'Объемный расход дымоудаления, м³/ч': atriumResult.smokeVolumeFlowM3h,
                    'Температура дымового слоя, °C': atriumResult.smokeTempC,
                    'Толщина дымового слоя, м': atriumResult.smokeLayerThicknessM,
                    'Критический расход на клапан, м³/ч': atriumResult.criticalMaxFlowPerDamperM3h,
                    'Мин. число клапанов (Plugholing)': atriumResult.minDampersCount,
                    'Защита от срыва слоя': atriumResult.isPlugholingPrevented ? 'ОБЕСПЕЧЕНА' : 'ТРЕБУЕТСЯ БОЛЬШЕ КЛАПАНОВ'
                  }
                : activeTab === 'compensation'
                ? {
                    'Расход приточной компенсации, м³/ч': compResult.compensationVolumeFlowM3h,
                    'Массовый расход компенсации, кг/с': compResult.compensationMassFlowKgS,
                    'Скорость в нижней зоне, м/с': compResult.designVelocityMs,
                    'Свободная площадь проемов, м²': compResult.totalRequiredFreeAreaM2,
                    'Габаритная площадь решеток, м²': compResult.totalRequiredGrossAreaM2,
                    'Безопасность скорости (≤ 1.0 м/с)': compResult.isVelocitySafe ? 'В НОРМЕ' : 'ПРЕВЫШЕНИЕ'
                  }
                : activeTab === 'airlock'
                ? {
                    'Расход при открытой двери, м³/ч': airlockResult.volumeFlowOpenDoorM3h,
                    'Расход при закрытых дверях, м³/ч': airlockResult.volumeFlowClosedDoorsM3h,
                    'Расход вентилятора подпора (k=1.15), м³/ч': airlockResult.fanVolumeFlowM3h,
                    'Усилие открывания двери, Н': airlockResult.doorOpeningForceClosedN,
                    'Расход подпора шахты лифта, м³/ч': elevatorResult.totalFanVolumeFlowM3h
                  }
                : {
                    'Расход ДУ коридора, м³/ч': corridorResult.volumeFlowM3h,
                    'Расход подпора в ЛК, м³/ч': stairPressResult.fanVolumeFlowM3h,
                    'Усилие на ручке двери ЛК, Н': stairPressResult.doorOpeningForceN,
                    'Соответствие норме (≤ 150 Н)': stairPressResult.isDoorForcePassed ? 'СООТВЕТСТВУЕТ' : 'ПРЕВЫШЕНИЕ'
                  }
            }
            formulas={
              activeTab === 'atrium'
                ? atriumResult.formulas
                : activeTab === 'compensation'
                ? compResult.formulas
                : activeTab === 'airlock'
                ? airlockResult.formulas
                : stairPressResult.formulas
            }
          />
        </div>

        {/* Навигационные табы 4 модулей */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '20px', flexWrap: 'wrap' }}>
          <button
            className={`btn ${activeTab === 'atrium' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('atrium')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Building2 size={16} />
            Атриумы и залы (Большой объем)
          </button>
          <button
            className={`btn ${activeTab === 'compensation' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('compensation')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <ArrowDownToLine size={16} />
            Приточная компенсация (СП 7 п. 8.8)
          </button>
          <button
            className={`btn ${activeTab === 'airlock' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('airlock')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <DoorClosed size={16} />
            Тамбур-шлюзы и шахты лифтов
          </button>
          <button
            className={`btn ${activeTab === 'corridor_stair' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveTab('corridor_stair')}
            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Flame size={16} />
            Коридоры и лестничные клетки (150 Н)
          </button>
        </div>

        {/* ---------------------------------------------------- */}
        {/* Вкладка 1: Помещения большого объема (Атриумы / Залы) */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'atrium' && (
          <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Пресеты */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Типовые объекты:</span>
              <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }} onClick={() => applyAtriumPreset('atrium_12')}>
                Атриум Пассаж H=12м
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }} onClick={() => applyAtriumPreset('hall_8')}>
                Торговый зал H=8м
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }} onClick={() => applyAtriumPreset('parking_3')}>
                Подземный паркинг H=3.6м
              </button>
              <button className="btn btn-secondary" style={{ fontSize: '11px', padding: '4px 10px' }} onClick={() => applyAtriumPreset('warehouse_14')}>
                Склад стеллажный H=14м
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Назначение помещения</span>
                </label>
                <select
                  className="form-select font-mono"
                  value={atriumRoomType}
                  onChange={(e) => setAtriumRoomType(e.target.value as any)}
                >
                  <option value="atrium">Атриум / Пассаж</option>
                  <option value="shopping_hall">Торговый зал / Супермаркет</option>
                  <option value="warehouse_rack">Склад со стеллажным хранением</option>
                  <option value="parking_underground">Подземная автостоянка</option>
                  <option value="industrial_hall">Производственный цех</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Высота помещения (H), м</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={atriumHeightM}
                  onChange={(e) => setAtriumHeightM(parseFloat(e.target.value) || 6)}
                  step={0.5}
                  min={3}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Незадымляемая зона (y), м</span>
                  <SnipTooltip refId="smoke_exhaust_vniipo" />
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={smokeFreeHeightM}
                  onChange={(e) => setSmokeFreeHeightM(parseFloat(e.target.value) || 2.5)}
                  step={0.5}
                  min={1.8}
                  max={atriumHeightM - 0.5}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Мощность очага (Q_k), кВт</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={firePowerKW}
                  onChange={(e) => setFirePowerKW(parseFloat(e.target.value) || 1000)}
                  step={250}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  <span>Дымоприемных клапанов, шт.</span>
                </label>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={dampersCount}
                  onChange={(e) => setDampersCount(parseInt(e.target.value) || 1)}
                  min={1}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', paddingTop: '24px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                  <input
                    type="checkbox"
                    checked={hasSprinklers}
                    onChange={(e) => setHasSprinklers(e.target.checked)}
                  />
                  <span>Спринклерное пожаротушение</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* Вкладка 2: Приточная компенсация дымоудаления */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'compensation' && (
          <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Расход дымоудаления (L_sm), м³/ч</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={compSmokeFlowM3h}
                onChange={(e) => setCompSmokeFlowM3h(parseFloat(e.target.value) || 10000)}
                step={5000}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Способ компенсации</span>
              </label>
              <select
                className="form-select font-mono"
                value={compSupplyType}
                onChange={(e) => setCompSupplyType(e.target.value as any)}
              >
                <option value="mechanical">Механический приток</option>
                <option value="natural_openings">Естественный (автопроемы/ворота)</option>
                <option value="combined">Комбинированный</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Коэффициент дисбаланса (G_комп/G_дым)</span>
              </label>
              <select
                className="form-select font-mono"
                value={compImbalanceFactor}
                onChange={(e) => setCompImbalanceFactor(parseFloat(e.target.value))}
              >
                <option value={0.70}>0.70 (30% естественный подсос)</option>
                <option value={0.75}>0.75 (25% подсос)</option>
                <option value={0.80}>0.80 (20% подсос — норма)</option>
                <option value={0.85}>0.85 (15% подсос)</option>
                <option value={1.00}>1.00 (100% полная компенсация)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Лимит скорости в нижней зоне, м/с</span>
                <SnipTooltip refId="smoke_exhaust_vniipo" />
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={compMaxVelocityMs}
                onChange={(e) => setCompMaxVelocityMs(parseFloat(e.target.value) || 1.0)}
                step={0.1}
                max={1.5}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>По СП 7 п. 8.8: норма ≤ 1.0 м/с</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Число приточных решеток/проемов, шт.</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={compOpeningsCount}
                onChange={(e) => setCompOpeningsCount(parseInt(e.target.value) || 1)}
                min={1}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Температура наружного воздуха (t_н), °C</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={compOutsideTempC}
                onChange={(e) => setCompOutsideTempC(parseFloat(e.target.value) || -25)}
              />
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* Вкладка 3: Тамбур-шлюзы и шахты лифтов */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'airlock' && (
          <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Назначение тамбур-шлюза</span>
              </label>
              <select
                className="form-select font-mono"
                value={airlockCategory}
                onChange={(e) => setAirlockCategory(e.target.value as any)}
              >
                <option value="residential_public">Жилые и общественные (v ≥ 1.3 м/с)</option>
                <option value="industrial_cat_a_b">Производственные Кат. А/Б (v ≥ 1.5 м/с)</option>
                <option value="basement_to_first">Выход из подвала на 1 этаж (v ≥ 1.3 м/с)</option>
                <option value="parking_airlock">Вход в подземный паркинг (v ≥ 1.3 м/с)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Габариты двери (Ш × В), м</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={airlockDoorWidthM}
                  onChange={(e) => setAirlockDoorWidthM(parseFloat(e.target.value) || 0.9)}
                  step={0.05}
                  placeholder="Ш, м"
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  value={airlockDoorHeightM}
                  onChange={(e) => setAirlockDoorHeightM(parseFloat(e.target.value) || 2.1)}
                  step={0.1}
                  placeholder="В, м"
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Давление при закрытых дверях, Па</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={airlockTargetDeltaPPa}
                onChange={(e) => setAirlockTargetDeltaPPa(parseFloat(e.target.value) || 35)}
                min={20}
                max={50}
              />
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Норма СП 7: 20 – 50 Па</span>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Этажность для шахты лифта</span>
              </label>
              <input
                type="number"
                className="form-input font-mono"
                value={airlockFloorCount}
                onChange={(e) => setAirlockFloorCount(parseInt(e.target.value) || 1)}
                min={1}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', paddingTop: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }}>
                <input
                  type="checkbox"
                  checked={isFirefightersLift}
                  onChange={(e) => setIsFirefightersLift(e.target.checked)}
                />
                <span>Лифт для пожарных подразделений</span>
              </label>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------- */}
        {/* Вкладка 4: Коридоры и лестничные клетки */}
        {/* ---------------------------------------------------- */}
        {activeTab === 'corridor_stair' && (
          <div style={{ marginTop: '20px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Тип лестничной клетки / шахты</span>
              </label>
              <select
                className="form-select font-mono"
                value={staircaseType}
                onChange={(e) => setStaircaseType(e.target.value as any)}
              >
                <option value="H2">Лестничная клетка Н2 (незадымляемая)</option>
                <option value="H3">Тамбур-шлюз при ЛК типа Н3</option>
                <option value="lift_shaft">Шахта лифта</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Площадь и длина коридора (м² / м)</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  placeholder="м²"
                  value={corridorAreaM2}
                  onChange={(e) => setCorridorAreaM2(parseFloat(e.target.value) || 20)}
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  placeholder="м"
                  value={corridorLengthM}
                  onChange={(e) => setCorridorLengthM(parseFloat(e.target.value) || 15)}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Этажность / Открытых дверей</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={floorCount}
                  onChange={(e) => setFloorCount(parseInt(e.target.value) || 1)}
                  min={1}
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  value={doorsOpenCount}
                  onChange={(e) => setDoorsOpenCount(parseInt(e.target.value) || 1)}
                  min={1}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                <span>Наружная t, °C / Ветер, м/с</span>
              </label>
              <div style={{ display: 'flex', gap: '6px' }}>
                <input
                  type="number"
                  className="form-input font-mono"
                  value={outsideTempC}
                  onChange={(e) => setOutsideTempC(parseFloat(e.target.value) || -25)}
                />
                <input
                  type="number"
                  className="form-input font-mono"
                  value={windSpeedMs}
                  onChange={(e) => setWindSpeedMs(parseFloat(e.target.value) || 4.4)}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* Отображение результатов и визуализаций */}
      {/* ========================================== */}

      {/* 1. Результаты Атриумов */}
      {activeTab === 'atrium' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <SmokeAtriumVisualSvg atriumResult={atriumResult} compResult={compResult} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid #ef4444' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Объемный расход дымоудаления (L_sm):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: '#ef4444' }}>
                {atriumResult.smokeVolumeFlowM3h.toLocaleString('ru-RU')} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Массовый расход: {atriumResult.smokeMassFlowKgS} кг/с ({atriumResult.smokeMassFlowKgH} кг/ч)
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Температура дымового слоя (T_sm):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-amber)' }}>
                {atriumResult.smokeTempC} °C
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Плотность дыма: {atriumResult.smokeDensityKgM3} кг/м³
              </div>
            </div>

            <div className={`glass-card ${atriumResult.isPlugholingPrevented ? 'border-emerald-500' : 'border-rose-500'}`}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Число клапанов ДУ (Plugholing):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: atriumResult.isPlugholingPrevented ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                {atriumResult.actualDampersCount} шт.
              </div>
              <div style={{ fontSize: '11px', color: atriumResult.isPlugholingPrevented ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                {atriumResult.isPlugholingPrevented
                  ? `✓ Норма (мин. ${atriumResult.minDampersCount} шт. по ${atriumResult.criticalMaxFlowPerDamperM3h} м³/ч)`
                  : `⚠ Риск срыва слоя! Требуется не менее ${atriumResult.minDampersCount} клапанов`}
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Приточная компенсация (L_комп):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {compResult.compensationVolumeFlowM3h.toLocaleString('ru-RU')} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Скорость: {compResult.designVelocityMs} м/с (Свободное сечение: {compResult.totalRequiredFreeAreaM2} м²)
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={atriumResult.formulas}
            isPassed={atriumResult.isPlugholingPrevented}
            passMessage="Расчет дымоудаления из помещения большого объема полностью верифицирован по СП 7.13130 и ВНИИПО"
            failMessage="Внимание: Число дымоприемных отверстий недостаточно для исключения подсоса чистого воздуха (Plugholing)"
          />
        </div>
      )}

      {/* 2. Результаты Приточной компенсации */}
      {activeTab === 'compensation' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '14px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Расход приточной компенсации:
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {compResult.compensationVolumeFlowM3h.toLocaleString('ru-RU')} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Массовый расход: {compResult.compensationMassFlowKgS} кг/с ({100 - compResult.imbalancePercent}% от дыма)
              </div>
            </div>

            <div className={`glass-card ${compResult.isVelocitySafe ? 'border-emerald-500' : 'border-rose-500'}`}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Скорость воздуха в нижней зоне (v):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: compResult.isVelocitySafe ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                {compResult.designVelocityMs} м/с
              </div>
              <div style={{ fontSize: '11px', color: compResult.isVelocitySafe ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                {compResult.isVelocitySafe ? '✓ Норма СП 7 выполнена (≤ 1.0 м/с)' : '⚠ Превышение нормы 1.0 м/с: риск срыва дыма!'}
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Требуемая площадь проемов:
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-blue)' }}>
                {compResult.totalRequiredGrossAreaM2} м²
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Живое сечение: {compResult.totalRequiredFreeAreaM2} м² ({compResult.openingsCount} решеток по {compResult.areaPerOpeningM2} м²)
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-amber)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Разрежение в помещении:
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: compResult.isPressureDeficitSafe ? 'var(--text-primary)' : 'var(--accent-rose)' }}>
                {compResult.pressureDeficitPa} Па
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                {compResult.isPressureDeficitSafe ? '✓ Эвакуационные двери не блокируются (≤ 50 Па)' : '⚠ Опасность заклинивания дверей!'}
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={compResult.formulas}
            isPassed={compResult.isVelocitySafe && compResult.isPressureDeficitSafe}
            passMessage="Система приточной компенсации дымоудаления соответствует нормам СП 7.13130 п. 8.8"
            failMessage="Внимание: Требуется увеличить площадь приточных проемов для снижения скорости истечения ≤ 1.0 м/с"
          />
        </div>
      )}

      {/* 3. Результаты Тамбур-шлюзов и шахт лифтов */}
      {activeTab === 'airlock' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <AirlockPressurizationSvg airlockResult={airlockResult} elevatorResult={elevatorResult} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Расход при открытой двери (v ≥ 1.3 м/с):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                {airlockResult.volumeFlowOpenDoorM3h.toLocaleString('ru-RU')} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Массовый расход: {airlockResult.massFlowOpenDoorKgS} кг/с
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Расход вентилятора тамбура (k=1.15):
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-blue)' }}>
                {airlockResult.fanVolumeFlowM3h.toLocaleString('ru-RU')} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                Закрытые двери: {airlockResult.volumeFlowClosedDoorsM3h} м³/ч (ΔP = {airlockResult.targetClosedDeltaPPa} Па)
              </div>
            </div>

            <div className="glass-card" style={{ borderTop: '3px solid #8b5cf6' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Расход подпора шахты лифта:
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: '#8b5cf6' }}>
                {elevatorResult.totalFanVolumeFlowM3h.toLocaleString('ru-RU')} м³/ч
              </div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                {isFirefightersLift ? 'Лифт для пожарных' : 'Пассажирский лифт'} ({airlockFloorCount} этажей)
              </div>
            </div>

            <div className={`glass-card ${airlockResult.isDoorForceCompliant ? 'border-emerald-500' : 'border-rose-500'}`}>
              <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                Усилие на закрытой двери:
              </div>
              <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: airlockResult.isDoorForceCompliant ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                {airlockResult.doorOpeningForceClosedN} Н
              </div>
              <div style={{ fontSize: '11px', color: airlockResult.isDoorForceCompliant ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                {airlockResult.isDoorForceCompliant ? '✓ Норма выполнена (≤ 150 Н)' : '⚠ Превышение: требуется КСИД'}
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={[...airlockResult.formulas, ...elevatorResult.formulas]}
            isPassed={airlockResult.isDoorForceCompliant}
            passMessage="Параметры подпора в тамбур-шлюз и шахту лифта соответствуют СП 7.13130 и ВНИИПО"
            failMessage="Внимание: Усилие на дверь превышает 150 Н"
          />
        </div>
      )}

      {/* 4. Результаты Коридоров и лестничных клеток */}
      {activeTab === 'corridor_stair' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(280px, 340px) 1fr', gap: '20px' }}>
            <DoorForceDiagramSvg pressResult={stairPressResult} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
              <div className="glass-card" style={{ borderTop: '3px solid #ef4444' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  ДУ из коридора (L_sm):
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: '#ef4444' }}>
                  {corridorResult.volumeFlowM3h.toLocaleString('ru-RU')} м³/ч
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Массовый расход: {corridorResult.massFlowKgS} кг/с ({corridorResult.massFlowKgH} кг/ч)
                </div>
              </div>

              <div className="glass-card" style={{ borderTop: '3px solid var(--accent-cyan)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Подпор в лестничную клетку:
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-cyan)' }}>
                  {stairPressResult.fanVolumeFlowM3h.toLocaleString('ru-RU')} м³/ч
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Массовый расход: {stairPressResult.fanMassFlowKgS} кг/с
                </div>
              </div>

              <div className="glass-card" style={{ borderTop: '3px solid var(--accent-blue)' }}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Перепад давления на двери (ΔP):
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent-blue)' }}>
                  {stairPressResult.deltaPDoorPa} Па
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Диапазон нормы: 20 – 150 Па
                </div>
              </div>

              <div className={`glass-card ${stairPressResult.isDoorForcePassed ? 'border-emerald-500' : 'border-rose-500'}`}>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
                  Усилие на ручке двери (F):
                </div>
                <div className="font-mono" style={{ fontSize: '26px', fontWeight: 800, color: stairPressResult.isDoorForcePassed ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                  {stairPressResult.doorOpeningForceN} Н
                </div>
                <div style={{ fontSize: '11px', color: stairPressResult.isDoorForcePassed ? 'var(--accent-emerald)' : 'var(--accent-rose)', marginTop: '4px' }}>
                  {stairPressResult.isDoorForcePassed ? '✓ Норма выполнена (≤ 150 Н)' : '⚠ Превышение 150 Н!'}
                </div>
              </div>
            </div>
          </div>

          <FormulaCard
            formulas={[...corridorResult.formulas, ...stairPressResult.formulas]}
            isPassed={stairPressResult.isDoorForcePassed}
            passMessage="Расчет противодымной защиты верифицирован по методике СП 7.13130 и ВНИИПО"
            failMessage="Внимание: Усилие на дверь превышает 150 Н — требуется установка клапана сброса избыточного давления (КСИД)"
          />
        </div>
      )}
    </div>
  );
};
