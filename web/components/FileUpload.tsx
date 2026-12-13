
import React, { useCallback, useState } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
}

const UploadCloudIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path>
    <path d="M12 12v9"></path><path d="m16 16-4-4-4 4"></path>
  </svg>
);

const SpinnerIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin" {...props}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
);


export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  const handleDragEnter = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);
  
  const acceptedFileTypes = ".txt, .csv, .json";

  return (
    <div className="p-8 md:p-12 text-center">
      <h2 className="text-2xl font-bold mb-2 text-slate-700">Comience la Anonimización Segura</h2>
      <p className="text-slate-500 mb-8 max-w-2xl mx-auto">
        Seleccione o arrastre un archivo de texto plano (.txt, .csv, .json). El procesamiento es 100% local en su navegador, garantizando que sus datos nunca abandonen su equipo.
      </p>
      <div 
        className={`relative border-2 border-dashed rounded-lg p-10 transition-colors duration-300 ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50'}`}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input 
          type="file" 
          id="file-upload" 
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
          onChange={handleFileChange}
          accept={acceptedFileTypes}
          disabled={isLoading}
        />
        <label htmlFor="file-upload" className="flex flex-col items-center justify-center space-y-4 cursor-pointer">
          {isLoading ? (
            <>
              <SpinnerIcon className="h-12 w-12 text-blue-500" />
              <span className="text-lg font-semibold text-slate-600">Procesando...</span>
            </>
          ) : (
            <>
                <div className="bg-blue-100 text-blue-600 rounded-full p-4">
                    <UploadCloudIcon className="h-8 w-8" />
                </div>
                <span className="text-lg font-semibold text-slate-700">Arrastre y suelte un archivo aquí</span>
                <span className="text-slate-500">o haga clic para seleccionar</span>
                <span className="text-xs text-slate-400">Archivos soportados: {acceptedFileTypes}</span>
            </>
          )}
        </label>
      </div>
    </div>
  );
};
