import React from 'react';
import { FileDown, Printer, FileSpreadsheet, Check } from 'lucide-react';
import { FormulaStep } from './FormulaCard';

interface ExportBarProps {
  calculatorTitle: string;
  snipCode: string;
  inputData: Record<string, any>;
  resultsData: Record<string, any>;
  formulas: FormulaStep[];
}

export const ExportBar: React.FC<ExportBarProps> = ({
  calculatorTitle,
  snipCode,
  inputData,
  resultsData,
  formulas
}) => {
  const [copied, setCopied] = React.useState(false);

  const handlePrintPdf = () => {
    window.print();
  };

  const handleExportCsv = () => {
    let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
    csvContent += `ОФИЦИАЛЬНЫЙ ИНЖЕНЕРНЫЙ РАСЧЕТ CalK_Stroy\r\n`;
    csvContent += `Калькулятор: ${calculatorTitle}\r\n`;
    csvContent += `Нормативный документ: ${snipCode}\r\n`;
    csvContent += `Дата расчета: ${new Date().toLocaleDateString('ru-RU')}\r\n\r\n`;

    csvContent += `ИСХОДНЫЕ ДАННЫЕ\r\n`;
    csvContent += `Параметр;Значение\r\n`;
    Object.entries(inputData).forEach(([k, v]) => {
      csvContent += `${k};${v}\r\n`;
    });

    csvContent += `\r\nРЕЗУЛЬТАТЫ РАСЧЕТА\r\n`;
    csvContent += `Параметр;Результат\r\n`;
    Object.entries(resultsData).forEach(([k, v]) => {
      csvContent += `${k};${v}\r\n`;
    });

    csvContent += `\r\nПОШАГОВЫЙ ХОД РАСЧЕТА И ФОРМУЛЫ СП\r\n`;
    csvContent += `№;Наименование;Формула;Подстановка;Результат;Пункт СП\r\n`;
    formulas.forEach((f, idx) => {
      csvContent += `${idx + 1};${f.title};${f.formulaStr};${f.substitutionStr};${f.resultStr};${f.snipRef}\r\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Расчет_${calculatorTitle.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopySummary = () => {
    let summaryText = `📋 РАСЧЕТ CalK_Stroy: ${calculatorTitle} (${snipCode})\n\n`;
    summaryText += `🔹 Исходные данные:\n`;
    Object.entries(inputData).forEach(([k, v]) => {
      summaryText += `  • ${k}: ${v}\n`;
    });
    summaryText += `\n🔹 Результаты расчета:\n`;
    Object.entries(resultsData).forEach(([k, v]) => {
      summaryText += `  • ${k}: ${v}\n`;
    });
    summaryText += `\nВерифицировано по официальным формулам СП РФ.`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="no-print" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      <button
        className="btn btn-secondary"
        onClick={handleCopySummary}
        title="Скопировать сводку расчета в буфер обмена"
        style={{ padding: '8px 12px', fontSize: '12px' }}
      >
        {copied ? <Check size={14} className="text-emerald-400" /> : <FileDown size={14} />}
        <span>{copied ? 'Скопировано!' : 'Копировать сводку'}</span>
      </button>

      <button
        className="btn btn-secondary"
        onClick={handleExportCsv}
        title="Скачать данные в формате Excel / CSV"
        style={{ padding: '8px 12px', fontSize: '12px' }}
      >
        <FileSpreadsheet size={14} className="text-emerald-400" />
        <span>Экспорт в Excel</span>
      </button>

      <button
        className="btn btn-primary"
        onClick={handlePrintPdf}
        title="Открыть официальный лист расчета А4 с формулами для печати в PDF"
        style={{ padding: '8px 14px', fontSize: '12px' }}
      >
        <Printer size={14} />
        <span>Печать / PDF отчет</span>
      </button>
    </div>
  );
};
