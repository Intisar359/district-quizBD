'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getCurrentUser } from '@/helpers/authHelper';
import { LeaderboardServices } from '@/Resources/Leaderboard/Services/LeaderboardServices';
import LeaderboardTable from '../components/LeaderboardTable';

export default function LeaderboardPage() {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);

  useEffect(() => {
    setIsLoggedIn(Boolean(getCurrentUser()));
  }, []);

  const topQuery = useQuery({
    queryKey: ['leaderboard', 10],
    queryFn: () => LeaderboardServices.getTop(10),
  });

  const myRunsQuery = useQuery({
    queryKey: ['leaderboard', 'me'],
    queryFn: () => LeaderboardServices.getMyBestRuns(),
    enabled: isLoggedIn,
  });

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Top 10 Leaderboard
        </h1>
        {topQuery.isLoading ? (
          <div className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow">
            Loading leaderboard...
          </div>
        ) : (
          <LeaderboardTable rows={topQuery.data ?? []} />
        )}
      </section>

      {isLoggedIn && (
        <section className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            My Best Runs
          </h2>
          {myRunsQuery.isLoading ? (
            <div className="rounded-2xl bg-white p-6 text-center text-slate-500 shadow">
              Loading your runs...
            </div>
          ) : (
            <LeaderboardTable
              rows={myRunsQuery.data ?? []}
              emptyText="You haven't finished a run yet. Go play!"
            />
          )}
        </section>
      )}
    </div>
  );
}