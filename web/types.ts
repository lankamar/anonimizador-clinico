
export enum IdentifierType {
  IDD = 'Identificador Directo (IDD)',
  QI = 'Cuasi-Identificador (QI)',
  AS = 'Atributo Sensible (AS)',
}

export enum TransformationType {
  SUPPRESS = 'Supresión',
  GENERALIZE_DATE = 'Generalización de Fecha',
  GENERALIZE_AGE = 'Generalización de Edad',
  HASH = 'Hash (ID Irreversible)',
}

export interface AnonymizationRule {
  id: string;
  name: string;
  description: string;
  type: IdentifierType;
  transformation: TransformationType;
  pattern: RegExp;
  enabled: boolean;
}

export interface Intervention {
  ruleName: string;
  originalValue: string;
  anonymizedValue: string;
  transformation: TransformationType;
}

export enum RiskLevel {
  LOW = 'BAJO',
  MEDIUM = 'MEDIO',
  HIGH = 'ALTO',
}

export interface RiskAssessment {
  level: RiskLevel;
  details: string;
}

export interface AnonymizationResult {
  anonymizedText: string;
  interventions: Intervention[];
  riskAssessment: RiskAssessment;
  processingTimestamp: string;
}
