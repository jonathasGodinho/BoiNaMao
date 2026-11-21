import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CriaHeader } from '../components/cria/CriaHeader';
import { CriaKpis } from '../components/cria/CriaKpis';
import { CriaBanner } from '../components/cria/CriaBanner';
import { CriaFilters } from '../components/cria/CriaFilters';
import { CriaTable } from '../components/cria/CriaTable';
import { RegistroDrawer, type RegistroPayload } from '../components/cria/RegistroDrawer';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { useQuickDrawer } from '../hooks/useQuickDrawer';
import { useTableFilters } from '../hooks/useTableFilters';
import { usePagination } from '../hooks/usePagination';
import { useAppFilters } from '../hooks/useAppFilters';
import { usePersistentState } from '../hooks/usePersistentState';
import { useAppToast } from '../hooks/useAppToast';
import { useRegistroOffline } from '../hooks/useOfflineSync';
import {
  criaRecords, toastMessages, type CriaKpi, type CriaRecord,
} from '../data/mockData';
import { printReportPdf, recordsToReport } from '../utils/reports';

export interface CriaBezerrosPageProps {
  readonly preview?: boolean;
}

export const CriaBezerrosPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { open, kind, openDrawer, closeDrawer } = useQuickDrawer();
  const { showToast } = useAppToast();
  const registrar = useRegistroOffline();
  const { harvest, setHarvest, matchesHarvest } = useAppFilters();
  const [activeTab, setActiveTab] = useState('todos');
  const [items, setItems] = usePersistentState<readonly CriaRecord[]>('boinamao-cria-registros', criaRecords);
  const [detalhe, setDetalhe] = useState<CriaRecord | null>(null);

  useEffect(() => {
    const acao = searchParams.get('acao');
    if (acao === 'parto' || acao === 'baixa') openDrawer(acao);
    const aba = searchParams.get('aba');
    if (aba === 'desmama') setActiveTab('desmama');
    if (aba === 'baixas') setActiveTab('baixas');
  }, [searchParams, openDrawer]);

  const predicate = useCallback((record: CriaRecord, query: string, status: string, sex: string, pasture: string) => {
    const term = query.trim().toLowerCase();
    const matchesQuery = !term || [record.motherTag, record.motherBreed, record.calfTag, record.destination]
      .some((value) => value.toLowerCase().includes(term));
    const matchesTab = activeTab === 'todos'
      || (activeTab === 'desmama' && record.filters.includes('desmama'))
      || (activeTab === 'baixas' && record.filters.includes('baixa'));
    return matchesQuery && matchesTab && matchesHarvest(record.filters)
      && (status === 'todos' || record.filters.includes(status))
      && (sex === 'todos' || record.filters.includes(sex))
      && (pasture === 'todos' || record.filters.includes(pasture));
  }, [activeTab, matchesHarvest]);

  const { query, setQuery, status, setStatus, sex, setSex, pasture, setPasture, filteredItems } = useTableFilters({
    items,
    predicate,
  });

  const tabCounts = useMemo(() => ({
    todos: items.length,
    desmama: items.filter((item) => item.filters.includes('desmama')).length,
    baixas: items.filter((item) => item.filters.includes('baixa') || item.filters.includes('baixas')).length,
  }), [items]);

  const contagens = useMemo(() => {
    const base = {
      desmama: criaRecords.filter((record) => record.filters.includes('desmama')).length,
      baixas: criaRecords.filter((record) => record.filters.includes('baixa') || record.filters.includes('baixas')).length,
      machos: criaRecords.filter((record) => record.filters.includes('macho')).length,
      femeas: criaRecords.filter((record) => record.filters.includes('femea')).length,
    };
    const addDesmama = tabCounts.desmama - base.desmama;
    const addBaixas = tabCounts.baixas - base.baixas;
    const addMachos = items.filter((item) => item.filters.includes('macho')).length - base.machos;
    const addFemeas = items.filter((item) => item.filters.includes('femea')).length - base.femeas;
    const addTotal = items.length - criaRecords.length;
    return {
      kpis: {
        nascidos: String(362 + addTotal),
        desmama: String(18 + addDesmama),
      } as Record<string, string>,
      statusChips: [
        `Todos (${482 + addTotal})`,
        `Ativos no Pasto (${468 + addTotal - addBaixas})`,
        `Baixas / Óbitos (${14 + addBaixas})`,
        `Desmamados (${120 + addDesmama})`,
      ],
      sexChips: ['Todos', `Machos (${248 + addMachos})`, `Fêmeas (${234 + addFemeas})`],
    };
  }, [items, tabCounts.desmama, tabCounts.baixas]);

  const totalPaginas = Math.max(1, Math.ceil(filteredItems.length / 5));
  const { page, goTo } = usePagination(totalPaginas);
  const paginaAtual = Math.min(page, totalPaginas);
  const registrosDaPagina = filteredItems.slice((paginaAtual - 1) * 5, paginaAtual * 5);

  const handleRowAction = (record: CriaRecord, action: string) => {
    switch (action) {
      case 'weigh': {
        const weight = window.prompt(`${toastMessages.weighPrompt} ${record.calfTag} (kg):`, toastMessages.weighDefault);
        if (weight && Number.isFinite(Number(weight))) {
          setItems((current) => current.map((item) => item.id === record.id
            ? { ...item, weight: `${weight} kg`, weightNote: 'Pesagem registrada agora' }
            : item));
          const pendente = registrar({
            modulo: 'Cria & Bezerros',
            titulo: 'Pesagem de cria no curral',
            detalhe: `${record.calfTag} • ${weight} kg`,
            icone: 'scale',
            payload: { tag: record.calfTag, weight },
          });
          showToast(toastMessages.weighTitle, `${record.calfTag} ${toastMessages.weighSuffix} ${weight} kg.${pendente ? ' Pendente de sincronização.' : ''}`, 'scale');
        }
        break;
      }
      case 'schedule':
        navigate(`/desmama?acao=agendar&brinco=${encodeURIComponent(record.calfTag)}`);
        break;
      case 'laudo':
        setDetalhe(record);
        break;
      default:
        setDetalhe(record);
    }
  };

  const exportarRelatorio = useCallback(() => {
    const report = recordsToReport(filteredItems);
    printReportPdf({
      title: 'Relatório de Cria & Bezerros',
      eyebrow: 'CRIA • NASCIMENTOS E BAIXAS • SAFRA 2025/2026',
      subtitle: `${filteredItems.length} animais no filtro atual`,
      lines: [`${items.length} registros no módulo`, `Safra: ${harvest}`, `Aba: ${activeTab}`],
      columns: report.columns,
      rows: report.rows,
      filename: 'relatorio-cria-bezerros',
    });
    showToast(toastMessages.exportTitle, 'Relatório de cria enviado para impressão/PDF.', 'picture_as_pdf');
  }, [activeTab, filteredItems, harvest, items.length, showToast]);

  const handleSaveRegistro = useCallback((payload: RegistroPayload) => {
    const isBaixa = payload.kind === 'baixa';
    const registro: CriaRecord = {
      id: payload.calf || `novo-${Date.now()}`,
      motherTag: payload.mother,
      motherBreed: 'Rebanho geral',
      calfTag: payload.calf || 'Sem identificação',
      sex: payload.sex.toUpperCase().startsWith('F') ? 'F' : 'M',
      birth: payload.date,
      birthNote: payload.birthType,
      weight: `${payload.weight} kg`,
      weightNote: payload.notes || 'Peso informado no cadastro',
      weaning: 'A definir',
      weaningNote: 'Pendente de manejo',
      destination: payload.destination,
      destinationNote: 'Identificação informada no cadastro',
      status: isBaixa ? 'Baixa registrada' : 'Parto registrado',
      statusNote: payload.notes,
      statusTone: isBaixa ? 'error' : 'success',
      protocol: payload.protocol,
      actions: [
        { label: 'Ficha', icon: 'badge', kind: 'sheet' },
        { label: 'Pesar', icon: 'scale', kind: 'weigh' },
      ],
      filters: ['todos', isBaixa ? 'baixa' : 'parto', payload.sex.toUpperCase().startsWith('F') ? 'femea' : 'macho', payload.destination, harvest],
    };
    setItems((current) => [registro, ...current]);
    closeDrawer();
    const pendente = registrar({
      modulo: 'Cria & Bezerros',
      titulo: isBaixa ? 'Baixa registrada no curral' : 'Parto registrado no curral',
      detalhe: `${registro.calfTag} • ${registro.motherTag} • ${registro.weight}`,
      icone: isBaixa ? 'report' : 'verified',
      payload,
    });
    showToast(
      toastMessages.savedTitle,
      `${registro.calfTag} • ${registro.motherTag} • ${registro.weight} salvos no módulo Cria.${pendente ? ' Pendente de sincronização.' : ''}`,
      isBaixa ? 'report' : 'verified',
    );
  }, [closeDrawer, harvest, registrar, showToast]);

  const detalheSections = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Identificação',
      rows: [
        { label: 'Cria', value: detalhe.calfTag, icon: 'badge' },
        { label: 'Matriz', value: `${detalhe.motherTag} · ${detalhe.motherBreed}`, icon: 'pets' },
        { label: 'Sexo', value: detalhe.sex === 'F' ? 'Fêmea' : 'Macho', icon: 'wc' },
      ],
    },
    {
      title: 'Zootecnia',
      rows: [
        { label: 'Nascimento', value: `${detalhe.birth} · ${detalhe.birthNote}`, icon: 'calendar_month' },
        { label: 'Peso', value: `${detalhe.weight} · ${detalhe.weightNote}`, icon: 'scale' },
        { label: 'Desmama', value: `${detalhe.weaning} · ${detalhe.weaningNote}`, icon: 'event' },
        { label: 'Destino', value: `${detalhe.destination} · ${detalhe.destinationNote}`, icon: 'fence' },
      ],
    },
    {
      title: 'Situação',
      rows: [
        { label: 'Status', value: detalhe.status, icon: 'verified' },
        { label: 'Observação', value: detalhe.statusNote ?? detalhe.calfFlag ?? '—', icon: 'notes' },
        { label: 'Safra', value: harvest, icon: 'calendar_month' },
        ...(detalhe.protocol ? [{ label: 'Protocolo', value: `${detalhe.protocol.filter(Boolean).length}/${detalhe.protocol.length} itens confirmados`, icon: 'fact_check' }] : []),
      ],
    },
  ] : [], [detalhe, harvest]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <CriaHeader
        onAction={(action) => {
          if (action === 'parto' || action === 'baixa') openDrawer(action);
          if (action === 'export') exportarRelatorio();
        }}
      />
      <CriaKpis
        valueOverrides={contagens.kpis}
        onSelect={(kpi: CriaKpi) => showToast(kpi.label, `${contagens.kpis[kpi.id] ?? kpi.value} — ${kpi.context} · ${kpi.details.join(' · ')}`, kpi.icon)}
      />
      <CriaBanner
        onViewLitter={() => setActiveTab('desmama')}
        onOpenCurral={() => openDrawer('parto')}
      />
      <CriaFilters
        query={query}
        onQuery={setQuery}
        pasture={pasture}
        onPasture={setPasture}
        status={status}
        onStatus={setStatus}
        sex={sex}
        onSex={setSex}
        visibleCount={filteredItems.length}
        statusChips={contagens.statusChips}
        sexChips={contagens.sexChips}
        harvest={harvest}
        onHarvest={(value) => {
          setHarvest(value);
          showToast('Safra selecionada', `Contexto alterado para ${value}. Novos registros usarão esta safra.`, 'calendar_month');
        }}
      />
      <CriaTable
        activeTab={activeTab}
        onTab={setActiveTab}
        records={registrosDaPagina}
        onAction={handleRowAction}
        page={paginaAtual}
        totalPages={totalPaginas}
        totalCount={filteredItems.length}
        tabCounts={tabCounts}
        onPage={goTo}
      />
      <RegistroDrawer
        open={open}
        kind={kind}
        onClose={closeDrawer}
        onSave={handleSaveRegistro}
      />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Ficha ${detalhe.calfTag}` : 'Ficha do Animal'}
        subtitle={detalhe?.motherBreed}
        icon={detalhe?.highlight === 'death' ? 'medical_services' : 'badge'}
        sections={detalheSections}
        onClose={() => setDetalhe(null)}
      />
    </div>
  );
};

export default CriaBezerrosPage;
