import { Link } from 'react-router-dom';
import { notFound } from '../data/mockData';
import { Icon } from '../components/ui/Icon';

export interface ModulePlaceholderPageProps {
  readonly title?: string;
}

export const ModulePlaceholderPage = ({ title = notFound.title }: ModulePlaceholderPageProps) => (
  <section className="bg-surface-container-lowest rounded-xl shadow-sm p-space-2xl flex flex-col items-center text-center gap-space-md min-h-[420px] justify-center">
    <span className="w-16 h-16 rounded-2xl bg-surface-container-low text-primary flex items-center justify-center">
      <Icon name="construction" size={28} />
    </span>
    <div>
      <h1 className="font-headline-lg text-headline-lg text-primary">{title}</h1>
      <p className="font-body-md text-body-md text-on-surface-variant mt-2 max-w-lg">{notFound.description}</p>
    </div>
    <Link
      to="/"
      className="inline-flex items-center gap-1.5 px-space-md py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md"
    >
      <Icon name="arrow_back" size={18} />
      {notFound.action}
    </Link>
  </section>
);

export default ModulePlaceholderPage;
