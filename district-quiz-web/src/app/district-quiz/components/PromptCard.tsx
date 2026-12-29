interface PromptCardProps {
  districtName: string;
  round: number;
  total: number;
}

export default function PromptCard({
  districtName,
  round,
  total,
}: PromptCardProps) {
  return (
    <div className="sticky top-0 z-10 rounded-2xl bg-white p-4 shadow border border-slate-200">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Round {round} / {total} — Find this district
      </p>
      <h2 className="mt-1 text-3xl font-bold text-slate-900">{districtName}</h2>
    </div>
  );
}