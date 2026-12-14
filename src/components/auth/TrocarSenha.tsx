import { useState, type FormEvent } from 'react';
import { useAppToast } from '../../hooks/useAppToast';
import { nuvem, textoDoErro } from '../../utils/nuvem';

const MINIMO = 8;
const CAMPO = 'h-12 w-full rounded-lg bg-surface-container-low px-3 font-body-md text-body-md text-on-surface outline-none focus:ring-2 focus:ring-primary';
const ROTULO = 'flex min-w-0 flex-1 flex-col gap-1 font-label-sm text-label-sm text-on-surface-variant';

export const TrocarSenha = () => {
  const { showToast } = useAppToast();
  const [senha, setSenha] = useState('');
  const [repetida, setRepetida] = useState('');
  const [salvando, setSalvando] = useState(false);
  const erro = senha && senha.length < MINIMO ? `Use pelo menos ${MINIMO} letras ou números.` : repetida && repetida !== senha ? 'As duas senhas estão diferentes.' : '';

  const salvar = async (event: FormEvent) => {
    event.preventDefault();
    if (erro || !senha || repetida !== senha) return;
    setSalvando(true);
    try {
      const { error } = await nuvem.auth.updateUser({ password: senha });
      if (error) throw error;
      setSenha('');
      setRepetida('');
      showToast('Senha trocada', 'Use a senha nova na próxima vez que entrar.', 'lock');
    } catch (falha) {
      showToast('Senha não trocada', textoDoErro(falha), 'error');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={(event) => void salvar(event)} className="rounded-xl bg-surface-container-lowest p-space-md shadow-sm">
      <h2 className="font-headline-sm text-headline-sm text-primary">Trocar a senha</h2>
      <div className="mt-space-sm flex flex-col gap-space-sm sm:flex-row sm:items-end">
        <label className={ROTULO}>
          Senha nova
          <input type="password" autoComplete="new-password" value={senha} onChange={(event) => setSenha(event.target.value)} className={CAMPO} />
        </label>
        <label className={ROTULO}>
          Repita a senha nova
          <input type="password" autoComplete="new-password" value={repetida} onChange={(event) => setRepetida(event.target.value)} className={CAMPO} />
        </label>
        <button type="submit" disabled={salvando || Boolean(erro) || !senha || repetida !== senha} className="min-h-12 rounded-lg bg-primary px-space-md font-label-md text-label-md text-on-primary hover:bg-primary/90 disabled:opacity-50">
          {salvando ? 'Salvando...' : 'Trocar senha'}
        </button>
      </div>
      {erro && <p role="alert" className="mt-space-sm font-body-md text-body-md text-error">{erro}</p>}
    </form>
  );
};

export default TrocarSenha;
