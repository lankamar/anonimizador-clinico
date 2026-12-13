
import type { AnonymizationRule, Intervention, RiskAssessment, AnonymizationResult } from '../types';
import { TransformationType, RiskLevel } from '../types';

async function sha256(message: string): Promise<string> {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

export const anonymizeText = async (text: string, rules: AnonymizationRule[], fileName: string): Promise<AnonymizationResult> => {
    let anonymizedText = text;
    const interventions: Intervention[] = [];

    const enabledRules = rules.filter(rule => rule.enabled);

    for (const rule of enabledRules) {
        const matches = [...anonymizedText.matchAll(rule.pattern)];
        
        for (const match of matches) {
            const originalValue = match[0];
            let anonymizedValue = '';

            switch (rule.transformation) {
                case TransformationType.SUPPRESS:
                    anonymizedValue = `[${rule.name.toUpperCase()}_ELIMINADO]`;
                    break;
                case TransformationType.GENERALIZE_DATE:
                    // Assumes pattern has a capturing group for the year
                    const year = match[3]; 
                    anonymizedValue = `[AÑO:${year}]`;
                    break;
                case TransformationType.GENERALIZE_AGE:
                    // Assumes pattern has a capturing group for the age
                    const age = parseInt(match[1], 10);
                    if (!isNaN(age)) {
                        const lowerBound = Math.floor(age / 5) * 5;
                        const upperBound = lowerBound + 4;
                        anonymizedValue = `[EDAD:${lowerBound}-${upperBound} años]`;
                    } else {
                         anonymizedValue = `[EDAD_GENERALIZADA]`;
                    }
                    break;
                default:
                    anonymizedValue = '[DATO_ANONIMIZADO]';
            }

            // Replace only the first occurrence to avoid issues with subsequent matches in the same loop
            anonymizedText = anonymizedText.replace(originalValue, anonymizedValue);

            interventions.push({
                ruleName: rule.name,
                originalValue,
                anonymizedValue,
                transformation: rule.transformation,
            });
        }
    }
    
    // Add a unique, irreversible patient ID
    const uniqueId = `ID_ANONIMO_${await sha256(fileName + text.substring(0, 100))}`;
    anonymizedText = `${uniqueId}\n\n` + anonymizedText;
     interventions.unshift({
        ruleName: 'ID de Paciente',
        originalValue: 'N/A',
        anonymizedValue: uniqueId,
        transformation: TransformationType.HASH,
    });


    const riskAssessment = assessRisk(interventions, enabledRules);

    return {
        anonymizedText,
        interventions,
        riskAssessment,
        processingTimestamp: new Date().toISOString(),
    };
};

const assessRisk = (interventions: Intervention[], rules: AnonymizationRule[]): RiskAssessment => {
    const qiRulesApplied = rules.filter(r => r.type === 'Cuasi-Identificador (QI)').length;
    const iddRulesApplied = rules.filter(r => r.type === 'Identificador Directo (IDD)').length;
    
    let score = 0;
    score += interventions.length * 2; // Each intervention reduces risk
    score += qiRulesApplied * 5;
    score += iddRulesApplied * 10;
    
    if (score > 50) {
        return {
            level: RiskLevel.LOW,
            details: `Riesgo residual estimado BAJO. Se aplicaron ${interventions.length} transformaciones, cubriendo ${iddRulesApplied} tipos de IDD y ${qiRulesApplied} tipos de QI. La disociación se considera robusta.`
        };
    } else if (score > 20) {
        return {
            level: RiskLevel.MEDIUM,
            details: `Riesgo residual estimado MEDIO. Se aplicaron ${interventions.length} transformaciones. Se recomienda revisar si se pueden aplicar reglas adicionales o si el texto contiene QIs no detectados.`
        };
    } else {
        return {
            level: RiskLevel.HIGH,
            details: `Riesgo residual estimado ALTO. Se aplicaron pocas transformaciones (${interventions.length}). Es muy probable que el documento aún contenga datos identificatorios. NO UTILIZAR para fines de investigación sin una revisión manual exhaustiva.`
        };
    }
};

export const generateMarkdownReport = (result: AnonymizationResult, fileName: string): string => {
    let report = `# Reporte de Anonimización\n\n`;
    report += `**Archivo Original:** ${fileName}\n`;
    report += `**Fecha de Procesamiento:** ${new Date(result.processingTimestamp).toLocaleString()}\n`;
    report += `**Estimación de Riesgo Residual:** ${result.riskAssessment.level}\n`;
    report += `> ${result.riskAssessment.details}\n\n`;
    
    report += `## Detalle de Anonimización Aplicada\n\n`;
    report += `| Regla Aplicada | Transformación | Valor Original | Valor Anonimizado |\n`;
    report += `|---|---|---|---|\n`;
    result.interventions.forEach(i => {
        report += `| ${i.ruleName} | ${i.transformation} | \`${i.originalValue.replace(/\|/g, '\\|')}\` | \`${i.anonymizedValue}\` |\n`;
    });

    report += `\n---\n\n`;
    report += `## Texto Anonimizado\n\n`;
    report += `\`\`\`\n${result.anonymizedText}\n\`\`\`\n`;
    
    return report;
};
