import { LeaderboardRow } from '@/Resources/Leaderboard/Services/LeaderboardServices';
import { formatMs } from './TimerBadge';

interface LeaderboardTableProps {
  rows: LeaderboardRow[];
  emptyText?: string;
}

export default function LeaderboardTable({
  rows,
  emptyText = 'No finished runs yet.',
}: LeaderboardTableProps) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow">
        {emptyText}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl bg-white shadow border border-slate-200">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-900 text-white">
          <tr>
            <th className="px-4 py-3 font-semibold">Rank</th>
            <th className="px-4 py-3 font-semibold">Player</th>
            <th className="px-4 py-3 font-semibold">Time</th>
            <th className="px-4 py-3 font-semibold">Correct</th>
            <th className="px-4 py-3 font-semibold">Finished</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={`${row.rank}-${row.name}-${row.finishedAt}`}
              className="border-t border-slate-200 even:bg-slate-50"
            >
              <td className="px-4 py-3 font-bold text-slate-900">#{row.rank}</td>
              <td className="px-4 py-3 font-medium text-slate-800">{row.name}</td>
              <td className="px-4 py-3 font-mono font-semibold text-blue-700">
                {formatMs(row.totalMs)}
              </td>
              <td className="px-4 py-3 text-slate-700">{row.correctCount} / 10</td>
              <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                {new Date(row.finishedAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}