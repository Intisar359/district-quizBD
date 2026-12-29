import Link from 'next/link';
import { GameResult } from '@/Resources/Game/Services/GameServices';
import { formatMs } from './TimerBadge';

interface ResultCardProps {
  result: GameResult;
  onPlayAgain: () => void;
}

export default function ResultCard({ result, onPlayAgain }: ResultCardProps) {
  return (
    <div className="mx-auto max-w-md rounded-2xl bg-white p-6 shadow-lg border border-slate-200 text-center space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Run Complete
        </p>
        <h2 className="mt-1 text-3xl font-bold text-slate-900">
          {formatMs(result.totalMs)}
        </h2>
        <p className="text-sm text-slate-500">Official server score</p>
      </div>

      <div className="grid grid-cols-2 gap-3 text-left">
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
          <p className="text-xs text-slate-500">Correct Answers</p>
          <p className="text-xl font-bold text-green-600">
            {result.correctCount} / 10
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
          <p className="text-xs text-slate-500">Penalties</p>
          <p className="text-xl font-bold text-red-600">
            +{formatMs(result.penaltyMs)}
          </p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onPlayAgain}
          className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-white font-semibold hover:bg-blue-500 transition-colors cursor-pointer"
        >
          Play Again
        </button>
        <Link
          href="/district-quiz/leaderboard"
          className="flex-1 rounded-xl bg-slate-900 px-4 py-2.5 text-white font-semibold hover:bg-slate-800 transition-colors"
        >
          Leaderboard
        </Link>
      </div>
    </div>
  );
}