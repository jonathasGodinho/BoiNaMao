import { useEffect, useState } from 'react';
import { EVENTO_CONTA, diasSemConferir } from '../utils/nuvem';

/** Há quantos dias este aparelho não fala com o servidor. */
export const useSemConferir = (): number => {
  const [dias, setDias] = useState(diasSemConferir);

  useEffect(() => {
    const atualizar = () => setDias(diasSemConferir());
    atualizar();
    const relogio = window.setInterval(atualizar, 60000);
    window.addEventListener(EVENTO_CONTA, atualizar);
    document.addEventListener('visibilitychange', atualizar);
    return () => {
      window.clearInterval(relogio);
      window.removeEventListener(EVENTO_CONTA, atualizar);
      document.removeEventListener('visibilitychange', atualizar);
    };
  }, []);

  return dias;
};

export default useSemConferir;
