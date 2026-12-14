import { useCallback } from 'react';
import { PODE_TUDO, type Permissoes } from '../utils/nuvem';
import { useAuth } from './useAuth';

/**
 * O que a ação pede da pessoa. Sem dizer nada, a ação é de lançar.
 * "consulta" todos podem; "vender" é lançar vendas e custos; "verDinheiro" é só olhar.
 */
export type Exige = 'consulta' | 'lancar' | 'apagar' | 'vender' | 'verDinheiro';

const REGRAS: Readonly<Record<Exige, (pode: Permissoes) => boolean>> = {
  consulta: () => true,
  lancar: (pode) => pode.lancar,
  apagar: (pode) => pode.apagar,
  vender: (pode) => pode.lancar && pode.dinheiro,
  verDinheiro: (pode) => pode.dinheiro,
};

/** Esconde o que a pessoa não pode fazer. Quem garante é o banco. */
export const usePermissoes = (): ((exige?: Exige) => boolean) => {
  const permissoes = useAuth().conta?.permissoes ?? PODE_TUDO;
  const { apagar, dinheiro, lancar } = permissoes;
  return useCallback((exige: Exige = 'lancar') => REGRAS[exige]({ apagar, dinheiro, lancar }), [apagar, dinheiro, lancar]);
};

export default usePermissoes;
