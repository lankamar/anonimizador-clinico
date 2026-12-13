
import React, { useState, useCallback } from 'react';
import { FileUpload } from './components/FileUpload';
import { AnonymizationWorkspace } from './components/AnonymizationWorkspace';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import type { AnonymizationResult } from './types';

const App: React.FC = () => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalText, setOriginalText] = useState<string>('');
  const [anonymizationResult, setAnonymizationResult] = useState<AnonymizationResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFileSelect = useCallback((file: File) => {
    setIsLoading(true);
    setError('');
    setAnonymizationResult(null);
    setOriginalFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setOriginalText(text);
      setIsLoading(false);
    };
    reader.onerror = () => {
      setError('Error al leer el archivo. Por favor, intente de nuevo.');
      setIsLoading(false);
    };
    reader.readAsText(file);
  }, []);

  const handleReset = useCallback(() => {
    setOriginalFile(null);
    setOriginalText('');
    setAnonymizationResult(null);
    setError('');
    setIsLoading(false);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-slate-100 font-sans">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-8 w-full">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          {error && (
            <div className="p-4 bg-red-100 text-red-700 border-b border-red-200">
              <p>{error}</p>
            </div>
          )}
          {!originalFile ? (
            <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />
          ) : (
            <AnonymizationWorkspace
              fileName={originalFile.name}
              originalText={originalText}
              onAnonymizationComplete={setAnonymizationResult}
              onReset={handleReset}
            />
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default App;
