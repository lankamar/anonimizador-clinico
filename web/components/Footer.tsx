
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-200 text-slate-600 text-center p-4">
      <div className="container mx-auto text-xs">
        <p>
          <strong>Descargo de Responsabilidad:</strong> Esta herramienta es una prueba de concepto y no debe ser utilizada con datos reales sin la validación de un comité de ética y un experto en protección de datos. 
          El usuario es el único responsable del cumplimiento de la Ley 25.326 y normativas aplicables.
        </p>
      </div>
    </footer>
  );
};
