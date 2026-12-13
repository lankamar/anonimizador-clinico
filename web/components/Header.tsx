
import React from 'react';

const ShieldCheckIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
    <path d="m9 12 2 2 4-4"></path>
  </svg>
);

export const Header: React.FC = () => {
  return (
    <header className="bg-white shadow-md sticky top-0 z-10 border-b border-slate-200">
      <div className="container mx-auto px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <ShieldCheckIcon className="h-8 w-8 text-blue-600" />
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">
            Anonimizador Clínico Local
          </h1>
        </div>
        <div className="text-xs text-slate-500 hidden md:block">
            Procesamiento 100% en su navegador
        </div>
      </div>
    </header>
  );
};
