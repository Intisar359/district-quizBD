'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { DecodedToken, getCurrentUser, logout } from '@/helpers/authHelper';

interface DistrictQuizLayoutProps {
  children: ReactNode;
}

export default function DistrictQuizLayout({
  children,
}: DistrictQuizLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<DecodedToken | null>(null);

  useEffect(() => {
    const syncUser = () => setUser(getCurrentUser());
    syncUser();
    window.addEventListener('auth-change', syncUser);
    window.addEventListener('storage', syncUser);
    return () => {
      window.removeEventListener('auth-change', syncUser);
      window.removeEventListener('storage', syncUser);
    };
  }, [pathname]);

  const handleLogout = () => {
    logout();
    setUser(null);
    router.push('/district-quiz/login');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="flex flex-wrap justify-between items-center gap-3 bg-slate-900 text-white px-4 sm:px-6 py-4 shadow">
        <Link
          href="/district-quiz"
          className="text-lg sm:text-xl font-bold tracking-tight hover:text-sky-300 transition-colors"
        >
          64-District Speed Quiz
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm sm:text-base">
          <Link
            href="/district-quiz/play"
            className="hover:text-sky-300 transition-colors"
          >
            Play
          </Link>
          <Link
            href="/district-quiz/leaderboard"
            className="hover:text-sky-300 transition-colors"
          >
            Leaderboard
          </Link>

          {user ? (
            <div className="flex items-center gap-3 pl-2 border-l border-slate-700">
              <span className="text-sky-300 font-medium">{user.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs sm:text-sm font-medium hover:bg-slate-600 transition-colors cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/district-quiz/login"
                className="hover:text-sky-300 transition-colors"
              >
                Login
              </Link>
              <Link
                href="/district-quiz/register"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs sm:text-sm font-medium hover:bg-blue-500 transition-colors"
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}