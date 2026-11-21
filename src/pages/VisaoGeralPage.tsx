import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OverviewDashboard } from '../components/overview/OverviewDashboard';
import { WelcomeHeader } from '../components/overview/WelcomeHeader';
import { DetailDrawer, type DetailSection } from '../components/ui/DetailDrawer';
import { QuickActions } from '../components/overview/QuickActions';
import { WeaningAlert } from '../components/overview/WeaningAlert';
import { OverviewKpis } from '../components/overview/OverviewKpis';
import { ActivityTable } from '../components/overview/ActivityTable';
import { useAppToast } from '../hooks/useAppToast';
import { useAppFilters } from '../hooks/useAppFilters';
import { activityRecords, locationOptions, toastMessages, type ActivityRecord } from '../data/mockData';
import { printReportPdf, recordsToReport, shareReportText } from '../utils/reports';

export interface VisaoGeralPageProps {
  readonly preview?: boolean;
}

export const VisaoGeralPage = () => {
  const navigate = useNavigate();
  const { showToast } = useAppToast();
  const { location, setLocation, matchesLocation } = useAppFilters();
  const [detalhe, setDetalhe] = useState<ActivityRecord | null>(null);

  const handleAction = useCallback((id: string, message: string) => {
    showToast('Ação Rápida', message, 'bolt');
    if (id === 'parto') {
      navigate('/cria-bezerros?acao=parto');
    } else if (id === 'baixa') {
      navigate('/mortalidade-saude?acao=baixa');
    } else if (id === 'pesagem') {
      navigate('/pesagens-engorda?acao=pesagem');
    } else if (id === 'vaca') {
      navigate('/vaca-leiteira?acao=cadastrar');
    } else if (id === 'ordenha') {
      navigate('/vaca-leiteira?acao=ordenha');
    } else if (id === 'custo') {
      window.dispatchEvent(new CustomEvent('boinamao:quick-action', { detail: 'custo' }));
    }
  }, [navigate, showToast]);

  const atividades = useMemo(
    () => activityRecords.filter((record) => matchesLocation(record.location)),
    [matchesLocation],
  );

  const relatorioAtividades = useMemo(() => {
    const report = recordsToReport(atividades);
    return {
      title: 'Relatório de Atividades do Rebanho',
      eyebrow: 'CENTRAL DE MANEJO • SAFRA 2025/2026',
      subtitle: 'Movimentações recentes de parição, pesagem, sanidade e manejo',
      lines: [`${atividades.length} registros no filtro atual`, 'Origem: Visão Geral'],
      columns: report.columns,
      rows: report.rows,
      filename: 'relatorio-atividades',
    };
  }, [atividades]);

  const exportarAtividades = useCallback(() => {
    printReportPdf(relatorioAtividades);
    showToast(toastMessages.exportTitle, 'Relatório de atividades enviado para impressão/PDF.', 'picture_as_pdf');
  }, [relatorioAtividades, showToast]);

  const compartilharAtividades = useCallback(async () => {
    const enviado = await shareReportText(relatorioAtividades);
    showToast(
      enviado ? 'Relatório compartilhado' : 'Compartilhamento indisponível',
      enviado ? 'Resumo das atividades copiado/enviado.' : 'Use a opção de exportar PDF neste dispositivo.',
      enviado ? 'share' : 'error',
    );
  }, [relatorioAtividades, showToast]);

  const detalheSections = useMemo<readonly DetailSection[]>(() => detalhe ? [
    {
      title: 'Lançamento',
      rows: [
        { label: 'Identificação', value: `${detalhe.code} • ${detalhe.title}`, icon: 'badge' },
        { label: 'Categoria', value: `${detalhe.category} • ${detalhe.breed}`, icon: 'pets' },
        { label: 'Local', value: detalhe.location, icon: 'place' },
        { label: 'Data', value: detalhe.date, icon: 'calendar_month' },
      ],
    },
    {
      title: 'Resultado',
      rows: [
        { label: 'Métrica', value: detalhe.metric, icon: 'monitor_weight' },
        { label: 'Observação', value: detalhe.note, icon: 'notes' },
        { label: 'Status', value: detalhe.status.label, icon: 'verified' },
      ],
    },
  ] : [], [detalhe]);

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <OverviewDashboard />
      <WelcomeHeader
        location={location}
        onFilter={(value) => {
          setLocation(value);
          showToast('Filtro aplicado', `Localização selecionada: ${locationOptions.find((option) => option.value === value)?.label ?? value}`, 'filter_alt');
        }}
      />
      <QuickActions onAction={handleAction} />
      <WeaningAlert
        onViewList={() => navigate('/cria-bezerros?aba=desmama')}
        onSchedule={() => navigate('/alertas-desmama?acao=agendar')}
      />
      <OverviewKpis onCauses={() => navigate('/mortalidade-saude')} />
      <ActivityTable
        records={atividades}
        onExport={exportarAtividades}
        onShare={compartilharAtividades}
        onSelect={(record: ActivityRecord) => setDetalhe(record)}
      />
      <DetailDrawer
        open={Boolean(detalhe)}
        title={detalhe ? `Registro ${detalhe.code}` : 'Registro'}
        subtitle={detalhe?.subtitle}
        icon="badge"
        sections={detalheSections}
        onClose={() => setDetalhe(null)}
      />
    </div>
  );
};

export default VisaoGeralPage;
