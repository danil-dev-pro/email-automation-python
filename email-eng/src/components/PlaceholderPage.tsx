import { Construction } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  description: string;
}

export default function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
          <Construction size={28} className="text-slate-400" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">{title}</h2>
        <p className="mt-2 text-sm text-slate-500">{description}</p>
        <p className="mt-4 rounded-lg bg-amber-50 px-4 py-2 text-xs text-amber-700">
          🔧 Будет реализовано на следующем этапе
        </p>
      </div>
    </div>
  );
}
