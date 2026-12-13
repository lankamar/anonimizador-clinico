
import React, { useState, useCallback, useMemo } from 'react';
import type { AnonymizationRule, AnonymizationResult } from '../types';
import { INITIAL_RULES } from '../constants';
import { anonymizeText, generateMarkdownReport } from '../services/anonymizationService';

interface AnonymizationWorkspaceProps {
  fileName: string;
  originalText: string;
  onAnonymizationComplete: (result: AnonymizationResult) => void;
  onReset: () => void;
}

const PlayIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
);
const RefreshCwIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M3 21a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 16"></path><path d="M3 16v5h5"></path></svg>
);
const DownloadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
);
const SpinnerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin" {...props}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
);


export const AnonymizationWorkspace: React.FC<AnonymizationWorkspaceProps> = ({
  fileName,
  originalText,
  onAnonymizationComplete,
  onReset,
}) => {
  const [rules, setRules] = useState<AnonymizationRule[]>(INITIAL_RULES);
  const [result, setResult] = useState<AnonymizationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'anonymized' | 'report'>('anonymized');

  const handleRuleToggle = (id: string) => {
    setRules(prevRules =>
      prevRules.map(rule =>
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
      )
    );
  };
  
  const handleProcess = useCallback(async () => {
    setIsLoading(true);
    const anonymizationResult = await anonymizeText(originalText, rules, fileName);
    setResult(anonymizationResult);
    onAnonymizationComplete(anonymizationResult);
    setIsLoading(false);
    setActiveTab('anonymized');
  }, [originalText, rules, fileName, onAnonymizationComplete]);

  const enabledRulesCount = useMemo(() => rules.filter(r => r.enabled).length, [rules]);

  const downloadReport = () => {
    if (!result) return;
    const markdownContent = generateMarkdownReport(result, fileName);
    const blob = new Blob([markdownContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Reporte_Anonimizado_${fileName}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col md:flex-row h-full min-h-[80vh]">
      {/* Configuration Panel */}
      <div className="w-full md:w-1/3 border-b md:border-b-0 md:border-r border-slate-200 p-6 flex flex-col bg-slate-50">
        <div className="flex-grow">
            <h3 className="text-lg font-bold mb-1">Configuración de Anonimización</h3>
            <p className="text-sm text-slate-500 mb-4">Active o desactive las reglas a aplicar.</p>
            <div className="space-y-3 overflow-y-auto max-h-[50vh] pr-2">
            {rules.map(rule => (
                <div key={rule.id} className="p-3 bg-white border rounded-lg shadow-sm">
                <label className="flex items-center cursor-pointer">
                    <input
                    type="checkbox"
                    checked={rule.enabled}
                    onChange={() => handleRuleToggle(rule.id)}
                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="ml-3 text-sm font-medium text-slate-800">{rule.name}</span>
                </label>
                <p className="text-xs text-slate-500 mt-1 ml-7">{rule.description}</p>
                </div>
            ))}
            </div>
        </div>
        <div className="mt-6 border-t pt-6">
            <button
                onClick={handleProcess}
                disabled={isLoading}
                className="w-full flex items-center justify-center bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-blue-300 transition-colors"
            >
                {isLoading ? <SpinnerIcon className="h-5 w-5 mr-2"/> : <PlayIcon className="h-5 w-5 mr-2" />}
                {isLoading ? 'Procesando...' : `Aplicar ${enabledRulesCount} Reglas`}
            </button>
            <button
                onClick={onReset}
                className="w-full flex items-center justify-center mt-3 bg-slate-200 text-slate-700 font-bold py-3 px-4 rounded-lg hover:bg-slate-300 transition-colors"
            >
                <RefreshCwIcon className="h-5 w-5 mr-2"/>
                Cargar otro archivo
            </button>
        </div>
      </div>

      {/* Results Panel */}
      <div className="w-full md:w-2/3 p-6 flex flex-col">
        {!result ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center">
                <div className="bg-slate-100 rounded-full p-4 mb-4">
                    <PlayIcon className="h-10 w-10 text-slate-500"/>
                </div>
                <h3 className="text-xl font-bold text-slate-700">Listo para Anonimizar</h3>
                <p className="text-slate-500 mt-2 max-w-sm">
                    Ajuste las reglas en el panel de configuración y presione "Aplicar Reglas" para ver el resultado.
                </p>
            </div>
        ) : (
            <div className="flex flex-col h-full">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex border-b border-gray-200">
                        <button onClick={() => setActiveTab('anonymized')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'anonymized' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                            Texto Anonimizado
                        </button>
                        <button onClick={() => setActiveTab('report')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'report' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}>
                            Reporte de Intervenciones
                        </button>
                    </div>
                     <button
                        onClick={downloadReport}
                        className="flex items-center bg-green-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
                        <DownloadIcon className="h-4 w-4 mr-2"/>
                        Descargar Reporte (.md)
                    </button>
                </div>
                
                <div className="flex-grow bg-slate-100 rounded-lg p-4 overflow-auto border border-slate-200">
                    {activeTab === 'anonymized' ? (
                        <pre className="whitespace-pre-wrap text-sm font-mono">{result.anonymizedText}</pre>
                    ) : (
                        <div>
                             <h4 className="font-bold text-md mb-2">Estimación de Riesgo: <span className={`font-extrabold ${result.riskAssessment.level === 'BAJO' ? 'text-green-600' : result.riskAssessment.level === 'MEDIO' ? 'text-yellow-600' : 'text-red-600'}`}>{result.riskAssessment.level}</span></h4>
                             <p className="text-xs text-slate-600 bg-slate-200 p-2 rounded-md mb-4">{result.riskAssessment.details}</p>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm text-left">
                                    <thead className="bg-slate-200">
                                        <tr>
                                            <th className="p-2">Regla Aplicada</th>
                                            <th className="p-2">Valor Original</th>
                                            <th className="p-2">Valor Anonimizado</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white">
                                    {result.interventions.map((i, index) => (
                                        <tr key={index} className="border-b">
                                            <td className="p-2 font-medium">{i.ruleName}</td>
                                            <td className="p-2 font-mono bg-red-50 text-red-700 rounded my-1 inline-block">`{i.originalValue}`</td>
                                            <td className="p-2 font-mono bg-green-50 text-green-700 rounded my-1 inline-block">`{i.anonymizedValue}`</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};
