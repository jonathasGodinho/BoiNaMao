import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Icon } from '../components/ui/Icon';
import { useAppSettings, type AppSettings } from '../hooks/useAppSettings';
import { useAppToast } from '../hooks/useAppToast';
import { useOfflineSync } from '../hooks/useOfflineSync';

export interface ConfiguracoesPageProps {
  readonly preview?: boolean;
}

const redimensionarFoto = (arquivo: File): Promise<string> => new Promise((resolve, reject) => {
  const leitor = new FileReader();
  leitor.onload = () => {
    const imagem = new Image();
    imagem.onload = () => {
      const canvas = document.createElement('canvas');
      const tamanho = 256;
      canvas.width = tamanho;
      canvas.height = tamanho;
      const contexto = canvas.getContext('2d');
      if (!contexto) {
        resolve(String(leitor.result));
        return;
      }
      const lado = Math.min(imagem.width, imagem.height);
      const origemX = (imagem.width - lado) / 2;
      const origemY = (imagem.height - lado) / 2;
      contexto.drawImage(imagem, origemX, origemY, lado, lado, 0, 0, tamanho, tamanho);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    imagem.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    imagem.src = String(leitor.result);
  };
  leitor.onerror = () => reject(new Error('Não foi possível ler o arquivo.'));
  leitor.readAsDataURL(arquivo);
});

const iniciais = (nome: string): string => nome
  .trim()
  .split(/\s+/)
  .filter(Boolean)
  .slice(0, 2)
  .map((parte) => parte[0]?.toUpperCase() ?? '')
  .join('') || 'US';

export const ConfiguracoesPage = () => {
  const { settings, updateSettings, resetSettings } = useAppSettings();
  const { showToast } = useAppToast();
  const { lastSyncAt, offline, pending, syncPending, toggleOffline } = useOfflineSync();
  const [rascunho, setRascunho] = useState<AppSettings>(settings);
  const [nomeArquivo, setNomeArquivo] = useState('');
  const [fotoFalhou, setFotoFalhou] = useState(false);

  useEffect(() => {
    setRascunho(settings);
  }, [settings]);

  useEffect(() => {
    setFotoFalhou(false);
  }, [rascunho.userPhoto]);

  const alterado = (Object.keys(rascunho) as readonly (keyof AppSettings)[]).some((chave) => rascunho[chave] !== settings[chave]);

  const definirCampo = (chave: keyof AppSettings, valor: string) => {
    setRascunho((current) => ({ ...current, [chave]: valor }));
  };

  const selecionarFoto = async (evento: ChangeEvent<HTMLInputElement>) => {
    const arquivo = evento.target.files?.[0];
    if (!arquivo) return;
    if (!arquivo.type.startsWith('image/')) {
      showToast('Arquivo inválido', 'Selecione uma imagem JPG, PNG ou WEBP para a foto do usuário.', 'error');
      evento.target.value = '';
      return;
    }
    if (arquivo.size > 8 * 1024 * 1024) {
      showToast('Imagem muito grande', 'Escolha uma foto de até 8 MB; ela será reduzida automaticamente.', 'error');
      evento.target.value = '';
      return;
    }
    try {
      const foto = await redimensionarFoto(arquivo);
      definirCampo('userPhoto', foto);
      setNomeArquivo(arquivo.name);
      showToast('Foto selecionada', `${arquivo.name} foi preparada para o perfil.`, 'photo_camera');
    } catch {
      showToast('Falha na leitura', 'Não foi possível processar a imagem selecionada.', 'error');
    }
    evento.target.value = '';
  };

  const salvar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const nome = rascunho.userName.trim();
    const funcao = rascunho.userRole.trim();
    const fazenda = rascunho.farmName.trim();
    const veterinario = rascunho.veterinarianName.trim();
    if (!nome || !funcao || !fazenda || !veterinario) {
      showToast('Campos obrigatórios', 'Preencha usuário, função, fazenda e veterinário responsável.', 'warning');
      return;
    }
    updateSettings({ userName: nome, userRole: funcao, farmName: fazenda, veterinarianName: veterinario, userPhoto: rascunho.userPhoto });
    showToast('Configurações salvas', 'Perfil, fazenda e veterinário responsável foram atualizados no sistema.', 'settings');
  };

  const restaurar = () => {
    resetSettings();
    setNomeArquivo('');
    showToast('Padrões restaurados', 'As informações originais do sistema foram reaplicadas.', 'restart_alt');
  };

  return (
    <div className="flex flex-col w-full gap-space-lg">
      <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-lg flex flex-col xl:flex-row xl:items-end justify-between gap-space-md">
        <div>
          <span className="font-label-sm text-label-sm text-secondary uppercase tracking-wider font-semibold">SISTEMA • PREFERÊNCIAS DA FAZENDA</span>
          <h1 className="font-headline-lg text-headline-lg text-primary font-bold mt-1">Configurações</h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1 max-w-2xl">
            Defina o usuário responsável, a função exercida, a identificação da fazenda e o veterinário vinculado aos registros sanitários.
          </p>
        </div>
        <div className="flex flex-wrap gap-space-sm">
          <button
            type="button"
            onClick={restaurar}
            className="inline-flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-label-md text-label-md"
          >
            <Icon name="restart_alt" size={18} />
            Restaurar padrão
          </button>
          <button
            type="submit"
            form="formulario-configuracoes"
            disabled={!alterado}
            className="inline-flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 font-label-md text-label-md"
          >
            <Icon name="save" size={18} />
            Salvar alterações
          </button>
        </div>
      </section>

      <form id="formulario-configuracoes" onSubmit={salvar} className="grid grid-cols-1 xl:grid-cols-3 gap-space-md">
        <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md xl:col-span-2">
          <div className="flex items-center gap-space-sm mb-space-md">
            <span className="w-9 h-9 rounded-lg bg-secondary-fixed text-on-secondary-fixed-variant flex items-center justify-center">
              <Icon name="badge" size={20} />
            </span>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Identificação do usuário</h2>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Dados exibidos no topo e na navegação do sistema</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-space-md">
            <div className="flex flex-col items-center gap-space-sm shrink-0">
              {fotoFalhou ? (
                <span className="w-24 h-24 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline-md text-headline-md font-bold">
                  {iniciais(rascunho.userName)}
                </span>
              ) : (
                <img
                  src={rascunho.userPhoto}
                  alt={`Foto de ${rascunho.userName || 'usuário'}`}
                  onError={() => setFotoFalhou(true)}
                  className="w-24 h-24 rounded-full object-cover border-4 border-surface-container-low shadow-soft"
                />
              )}
              <input id="foto-usuario" type="file" accept="image/*" onChange={selecionarFoto} className="hidden" />
              <label
                htmlFor="foto-usuario"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-low text-primary hover:bg-surface-container font-label-sm text-label-sm cursor-pointer"
              >
                <Icon name="photo_camera" size={16} />
                Trocar foto
              </label>
              <span className="font-body-sm text-body-sm text-on-surface-variant text-center max-w-32 break-words">
                {nomeArquivo || 'JPG, PNG ou WEBP • até 8 MB'}
              </span>
            </div>

            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
              <label className="flex flex-col gap-1.5">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Nome do usuário *</span>
                <input
                  type="text"
                  value={rascunho.userName}
                  onChange={(event) => definirCampo('userName', event.target.value)}
                  placeholder="Ex.: Rodrigo Silveira"
                  className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Função / Cargo *</span>
                <input
                  type="text"
                  value={rascunho.userRole}
                  onChange={(event) => definirCampo('userRole', event.target.value)}
                  placeholder="Ex.: Gerente de Pecuária"
                  className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
                />
              </label>
              <label className="flex flex-col gap-1.5 sm:col-span-2">
                <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Nome da fazenda *</span>
                <input
                  type="text"
                  value={rascunho.farmName}
                  onChange={(event) => definirCampo('farmName', event.target.value)}
                  placeholder="Ex.: Fazenda Boa Vista"
                  className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
                />
              </label>
            </div>
          </div>
        </section>

        <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
          <div className="flex items-center gap-space-sm mb-space-md">
            <span className="w-9 h-9 rounded-lg bg-error-container text-on-error-container flex items-center justify-center">
              <Icon name="medical_services" size={20} />
            </span>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Responsável sanitário</h2>
              <span className="font-body-sm text-body-sm text-on-surface-variant">Vínculo com baixa / óbito</span>
            </div>
          </div>
          <label className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-on-surface-variant font-semibold">Veterinário responsável *</span>
            <input
              type="text"
              value={rascunho.veterinarianName}
              onChange={(event) => definirCampo('veterinarianName', event.target.value)}
              placeholder="Ex.: Dr. Matheus (CRMV-MS)"
              className="px-3 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md outline-none focus:ring-2 focus:ring-primary placeholder:text-on-surface-variant"
            />
          </label>
          <div className="mt-space-md p-space-sm rounded-lg bg-surface-container-low flex items-start gap-space-sm">
            <Icon name="link" size={18} className="text-secondary shrink-0" />
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              Este nome será preenchido automaticamente no formulário <strong className="text-primary">Registrar Baixa / Óbito</strong> e gravado no prontuário do animal.
            </p>
          </div>
        </section>

        <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md xl:col-span-3">
          <h2 className="font-headline-sm text-headline-sm text-primary mb-space-sm">Prévia no sistema</h2>
          <div className="flex flex-col sm:flex-row sm:items-center gap-space-md p-space-md rounded-xl bg-surface-container-low/70">
            <div className="flex items-center gap-space-sm">
              {fotoFalhou ? (
                <span className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center font-label-md font-bold">
                  {iniciais(rascunho.userName)}
                </span>
              ) : (
                <img src={rascunho.userPhoto} alt="Prévia do usuário" onError={() => setFotoFalhou(true)} className="w-12 h-12 rounded-full object-cover" />
              )}
              <span className="flex flex-col">
                <span className="font-label-md text-label-md text-primary font-semibold">{rascunho.userName || 'Usuário'}</span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">{rascunho.userRole || 'Função'}</span>
              </span>
            </div>
            <span className="hidden sm:block h-8 w-px bg-surface-variant" />
            <span className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant">
              <Icon name="fence" size={16} className="text-secondary" />
              {rascunho.farmName || 'Fazenda'}
            </span>
            <span className="flex items-center gap-1.5 font-body-sm text-body-sm text-on-surface-variant sm:ml-auto">
              <Icon name="medical_services" size={16} className="text-secondary" />
              {rascunho.veterinarianName || 'Veterinário responsável'}
            </span>
          </div>
        </section>
      </form>

      <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-md">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-space-md">
          <div className="flex items-start gap-space-sm">
            <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${offline ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant' : 'bg-secondary-fixed text-on-secondary-fixed-variant'}`}>
              <Icon name={offline ? 'cloud_off' : 'cloud_done'} size={22} />
            </span>
            <div>
              <h2 className="font-headline-sm text-headline-sm text-primary">Modo Curral / Offline</h2>
              <span className="font-body-sm text-body-sm text-on-surface-variant">
                {offline
                  ? 'Lançamentos ficam salvos neste dispositivo até a sincronização.'
                  : 'Lançamentos são registrados diretamente no sistema.'}
              </span>
              <div className="mt-2 flex flex-wrap gap-space-sm font-body-sm text-body-sm text-on-surface-variant">
                <span>Pendências: <strong className="text-primary font-code-tabular">{pending.length}</strong></span>
                <span>Última sincronização: <strong className="text-primary">{lastSyncAt ? new Date(lastSyncAt).toLocaleString('pt-BR') : '—'}</strong></span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-space-sm">
            <button
              type="button"
              onClick={() => {
                const ativar = !offline;
                toggleOffline();
                showToast('Modo Curral', ativar ? 'Modo offline ativado.' : 'Modo online ativado.', ativar ? 'offline_pin' : 'cloud_done');
              }}
              className="px-space-md py-2.5 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container font-label-md text-label-md"
            >
              {offline ? 'Desativar modo curral' : 'Ativar modo curral'}
            </button>
            <button
              type="button"
              disabled={offline || pending.length === 0}
              onClick={() => {
                const total = syncPending();
                if (total > 0) showToast('Sincronização concluída', `${total} lançamento(s) sincronizado(s) neste dispositivo.`, 'cloud_done');
              }}
              className="px-space-md py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container disabled:opacity-50 font-label-md text-label-md"
            >
              Sincronizar agora
            </button>
          </div>
        </div>

        {pending.length > 0 && (
          <div className="mt-space-md border-t border-outline-variant pt-space-md">
            <h3 className="font-label-md text-label-md text-primary font-semibold mb-2">Fila de envio</h3>
            <div className="flex flex-col gap-1.5">
              {pending.slice(0, 5).map((item) => (
                <div key={item.id} className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-space-sm px-3 py-2 rounded-lg bg-surface-container-low/60">
                  <Icon name={item.icone} size={16} className="text-secondary shrink-0" />
                  <span className="font-label-sm text-label-sm text-primary font-semibold">{item.titulo}</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant sm:ml-auto">{item.modulo} • {new Date(item.criadoEm).toLocaleString('pt-BR')}</span>
                </div>
              ))}
              {pending.length > 5 && (
                <span className="font-body-sm text-body-sm text-on-surface-variant">+ {pending.length - 5} lançamento(s) não exibido(s)</span>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

export default ConfiguracoesPage;
