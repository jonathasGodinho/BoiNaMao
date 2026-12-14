import { Icon } from './Icon';

/** O mesmo número do suporte que aparece no PDV da JG Sistemas. */
const NUMERO = '5562982199003';

export const BotaoWhatsApp = ({ mensagem }: { readonly mensagem: string }) => (
  <a
    href={`https://wa.me/${NUMERO}?text=${encodeURIComponent(mensagem)}`}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-3.5 py-2.5 font-label-md text-label-md text-on-primary hover:bg-primary/90"
  >
    <Icon name="chat" size={18} />
    Falar no WhatsApp
  </a>
);

export default BotaoWhatsApp;
