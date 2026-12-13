
import type { AnonymizationRule } from './types';
import { IdentifierType, TransformationType } from './types';

export const INITIAL_RULES: AnonymizationRule[] = [
  {
    id: 'dni',
    name: 'DNI / Cédula de Identidad',
    description: 'Detecta y elimina números de DNI/CI de 7 u 8 dígitos.',
    type: IdentifierType.IDD,
    transformation: TransformationType.SUPPRESS,
    pattern: /\b\d{7,8}\b/g,
    enabled: true,
  },
  {
    id: 'name_surname',
    name: 'Nombres y Apellidos',
    description: 'Detecta nombres y apellidos comunes (simplificado). Se recomienda revisión manual.',
    type: IdentifierType.IDD,
    transformation: TransformationType.SUPPRESS,
    // This is a very basic regex and should be more complex in a real-world scenario
    pattern: /\b[A-Z][a-z]{2,}(?:\s[A-Z][a-z]{2,})+\b/g,
    enabled: true,
  },
  {
    id: 'phone',
    name: 'Número de Teléfono',
    description: 'Detecta y elimina números de teléfono.',
    type: IdentifierType.IDD,
    transformation: TransformationType.SUPPRESS,
    pattern: /(\+\d{1,3}[\s-]?)?\(?\d{2,4}\)?[\s-]?\d{3,4}[\s-]?\d{3,4}/g,
    enabled: true,
  },
  {
    id: 'email',
    name: 'Correo Electrónico',
    description: 'Detecta y elimina direcciones de correo electrónico.',
    type: IdentifierType.IDD,
    transformation: TransformationType.SUPPRESS,
    pattern: /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    enabled: true,
  },
  {
    id: 'address',
    name: 'Dirección Postal',
    description: 'Detecta y elimina direcciones (simplificado).',
    type: IdentifierType.IDD,
    transformation: TransformationType.SUPPRESS,
    pattern: /(calle|av(\.|enida)?|pje(\.|asaje)?)\s[A-Za-z0-9\s]+,?\s?\d+/gi,
    enabled: true,
  },
  {
    id: 'birth_date',
    name: 'Fecha de Nacimiento/Exacta',
    description: 'Generaliza fechas exactas (DD/MM/AAAA) al año (AAAA).',
    type: IdentifierType.QI,
    transformation: TransformationType.GENERALIZE_DATE,
    pattern: /\b(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(\d{4})\b/g,
    enabled: true,
  },
  {
    id: 'age',
    name: 'Edad Específica',
    description: 'Generaliza edades específicas (ej. 42 años) a rangos de 5 años (ej. 40-44 años).',
    type: IdentifierType.QI,
    transformation: TransformationType.GENERALIZE_AGE,
    pattern: /\b(\d{1,2})\s(años?)\b/g,
    enabled: true,
  },
];
