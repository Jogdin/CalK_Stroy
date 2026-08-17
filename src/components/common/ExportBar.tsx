import React from 'react';
import { Printer, Download, Copy, Check } from 'lucide-react';

export interface ExportBarProps {
  calculatorTitle: string;
  snipCode?: string;
  inputs?: Record<string, any>;
  inputData?: Record<string, any>;
  results?: Record<string, any>;
  resultData?: Record<string, any>;
  resultsData?: Record<string, any>;
  formulas?: {
    title: string;
    formulaStr: string;
    substitutionStr: string;
    resultStr: string;
    snipRef?: string;
  }[];
  onExportCsv?: () => void;
  onPrintPdf?: () => void;
}

export const ExportBar: React.FC<ExportBarProps> = ({
  calculatorTitle,
  inputs,
  inputData,
  results,
  resultData,
  resultsData,
  formulas = [],
  onExportCsv,
  onPrintPdf
}) => {
  const [isCopied, setIsCopied] = React.useState(false);

  const finalInputs = inputs || inputData || {};
  const finalResults = results || resultsData || resultData || {};

  const handleCopyText = () => {
    let report = `=== ${calculatorTitle} ===\n\n`;
    report += `ИСХОДНЫЕ ПАРАМЕТРЫ:\n`;
    Object.entries(finalInputs).forEach(([k, v]) => {
      report += `• ${k}: ${v}\n`;
    });
    report += `\nРЕЗУЛЬТАТЫ РАСЧЕТА:\n`;
    Object.entries(finalResults).forEach(([k, v]) => {
      report += `• ${k}: ${v}\n`;
    });
    if (formulas.length > 0) {
      report += `\nХОД РАСЧЕТА:\n`;
      formulas.forEach((f) => {
        report += `[${f.title}]: ${f.formulaStr} = ${f.substitutionStr} = ${f.resultStr} (${f.snipRef || ''})\n`;
      });
    }

    navigator.clipboard.writeText(report);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleExportCsv = () => {
    if (onExportCsv) {
      onExportCsv();
      return;
    }
    let csv = '\uFEFFПараметр;Значение\n';
    Object.entries(finalInputs).forEach(([k, v]) => {
      csv += `"${k}";"${v}"\n`;
    });
    csv += '\nРезультат;Значение\n';
    Object.entries(finalResults).forEach(([k, v]) => {
      csv += `"${k}";"${v}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${calculatorTitle.replace(/[\s/\\:]/g, '_')}_отчет.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (onPrintPdf) {
      onPrintPdf();
    } else {
      window.print();
    }
  };

  return (
    <div className="no-print" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      <button
        className="btn btn-secondary"
        onClick={handleCopyText}
        style={{ padding: '8px 14px', fontSize: '13px' }}
        title="Скопировать текстовую сводку в буфер обмена"
      >
        {isCopied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
        <span>{isCopied ? 'Скопировано!' : 'Копировать'}</span>
      </button>

      <button
        className="btn btn-secondary"
        onClick={handleExportCsv}
        style={{ padding: '8px 14px', fontSize: '13px' }}
        title="Экспорт таблицы в Excel / CSV"
      >
        <Download size={14} className="text-blue-500" />
        <span>Excel / CSV</span>
      </button>

      <button
        className="btn btn-primary"
        onClick={handlePrint}
        style={{ padding: '8px 18px', fontSize: '13px' }}
        title="Распечатать или сохранить официальный отчет в PDF"
      >
        <Printer size={14} />
        <span>Печать / PDF</span>
      </button>
    </div>
  );
};
