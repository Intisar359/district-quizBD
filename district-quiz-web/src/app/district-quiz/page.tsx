'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { LeaderboardServices } from '@/Resources/Leaderboard/Services/LeaderboardServices';
import { DistrictsServices } from '@/Resources/Districts/Services/DistrictsServices';
import LeaderboardTable from './components/LeaderboardTable';
import BangladeshMap from './components/BangladeshMap';

export default function HomePage() {
  const [showStudyMap, setShowStudyMap] = useState<boolean>(false);

  const { data: topThree = [], isLoading } = useQuery({
    queryKey: ['leaderboard', 3],
    queryFn: () => LeaderboardServices.getTop(3),
  });

  const districtsQuery = useQuery({
    queryKey: ['districts'],
    queryFn: () => DistrictsServices.getAll(),
    enabled: showStudyMap,
  });

  const { labels, divisions } = useMemo(() => {
    const labelMap: Record<string, string> = {};
    const divisionMap: Record<string, string> = {};
    for (const d of districtsQuery.data ?? []) {
      labelMap[d.id] = d.name;
      divisionMap[d.id] = d.division;
    }
    return { labels: labelMap, divisions: divisionMap };
  }, [districtsQuery.data]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-white p-6 sm:p-8 shadow-lg border border-slate-200 text-center space-y-4">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
          64-District Speed Quiz
        </h1>
        <p className="mx-auto max-w-2xl text-slate-600 text-base sm:text-lg">
          Locate 10 random districts of Bangladesh on a blank map as fast as you
          can. Every click and millisecond is verified on the server.
        </p>

        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setShowStudyMap((prev) => !prev)}
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-800 shadow-sm hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {showStudyMap ? 'Hide Study Map' : 'Show Map with Names'}
          </button>

          <Link
            href="/district-quiz/play"
            className="inline-block rounded-xl bg-blue-600 px-8 py-3 text-base font-semibold text-white shadow hover:bg-blue-500 transition-colors"
          >
            Play Now
          </Link>
        </div>
      </section>

      {showStudyMap && (
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-900">
            Bangladesh 64-District Study Map
          </h2>
          {districtsQuery.isLoading ? (
            <div className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow">
              Loading district names...
            </div>
          ) : districtsQuery.isError ? (
            <div className="rounded-2xl bg-white p-6 text-center text-red-600 shadow">
              Failed to load district names. Make sure the API is running.
            </div>
          ) : (
            <BangladeshMap
              onPick={() => {}}
              correctId={null}
              wrongId={null}
              disabled={true}
              labels={labels}
              divisions={divisions}
            />
          )}
        </section>
      )}

      <section className="rounded-2xl bg-white p-6 shadow border border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 mb-3">How It Works</h2>
        <ul className="list-disc pl-5 space-y-2 text-slate-700 text-sm sm:text-base">
          <li>Each run consists of 10 rounds with 10 different districts.</li>
          <li>One click per round — no going back.</li>
          <li>Each wrong click adds a 5-second penalty and advances the game.</li>
          <li>Your score is total elapsed time plus penalties (lower is better).</li>
          <li>A run expires automatically after 5 minutes.</li>
        </ul>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Top 3 Players</h2>
          <Link
            href="/district-quiz/leaderboard"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            View full Top 10
          </Link>
        </div>

        {isLoading ? (
          <div className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow">
            Loading top players...
          </div>
        ) : (
          <LeaderboardTable rows={topThree} />
        )}
      </section>


      <footer className="mt-12 py-6 text-center text-sm text-gray-500">
  Created by Intisar
</footer>
    </div>

    
  );

  
}