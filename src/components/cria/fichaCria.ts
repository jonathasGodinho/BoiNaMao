import { dataBr, formatar } from '../../utils/numeros';
import { textoPesoCria, type CriaVista } from '../../utils/rebanho';
import type { DetailSection } from '../ui/DetailDrawer';

const TIPOS_DE_PARTO: Readonly<Record<string, string>> = { normal: 'Normal', distocico: 'Com auxílio', cesariana: 'Cesariana' };

export const textoGanho = (gmd: number | null): string => gmd === null ? '—' : `${formatar(gmd, 2)} kg/dia`;

export const fichaCria = (cria: CriaVista): readonly DetailSection[] => [
  {
    title: 'Identificação',
    rows: [
      { label: 'Situação', value: cria.status, icon: 'verified' },
      { label: 'Mãe', value: `${cria.motherTag} • ${cria.motherBreed}`, icon: 'pets' },
      { label: 'Sexo', value: cria.sex === 'F' ? 'Fêmea' : 'Macho', icon: 'wc' },
      { label: 'Pasto', value: cria.local, icon: 'fence' },
      ...(cria.local === cria.destination ? [] : [{ label: 'Depois do tratamento', value: cria.destination, icon: 'fence' }]),
    ],
  },
  {
    title: 'Nascimento e peso',
    rows: [
      { label: 'Nascimento', value: `${dataBr(cria.birth)} • ${cria.idade}`, icon: 'calendar_month' },
      ...(cria.birthType ? [{ label: 'Tipo de parto', value: TIPOS_DE_PARTO[cria.birthType] ?? cria.birthType, icon: 'child_care' }] : []),
      { label: 'Peso ao nascer', value: cria.birthWeight === null ? '—' : `${formatar(cria.birthWeight, 1)} kg`, icon: 'scale' },
      { label: 'Último peso', value: `${textoPesoCria(cria)}${cria.weightDate ? ` • ${dataBr(cria.weightDate)}` : ''}`, icon: 'monitor_weight' },
      { label: 'Ganho por dia', value: textoGanho(cria.gmd), icon: 'trending_up' },
      { label: 'Completa 9 meses', value: dataBr(cria.noveMeses), icon: 'event' },
    ],
  },
  ...(cria.note || cria.protocol ? [{
    title: 'Anotações',
    rows: [
      ...(cria.note ? [{ label: 'Observação', value: cria.note, icon: 'notes' }] : []),
      ...(cria.protocol ? [{ label: 'Cuidados no parto', value: `${cria.protocol.filter(Boolean).length} de ${cria.protocol.length} feitos`, icon: 'fact_check' }] : []),
    ],
  }] : []),
];
