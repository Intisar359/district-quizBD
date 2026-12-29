'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { getCurrentUser } from '@/helpers/authHelper';
import {
  AnswerRequest,
  GameResult,
  GameServices,
} from '@/Resources/Game/Services/GameServices';
import { extractErrorMessage } from '@/config/axios-config';
import BangladeshMap from '../components/BangladeshMap';
import PromptCard from '../components/PromptCard';
import TimerBadge from '../components/TimerBadge';
import ResultCard from '../components/ResultCard';

interface ActiveGame {
  sessionId: string;
  round: number;
  totalRounds: number;
  districtName: string;
}

export default function PlayPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [authorized, setAuthorized] = useState<boolean>(false);
  const [game, setGame] = useState<ActiveGame | null>(null);
  const [result, setResult] = useState<GameResult | null>(null);
  const [correctId, setCorrectId] = useState<string | null>(null);
  const [wrongId, setWrongId] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const flashTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace('/district-quiz/login');
      return;
    }
    setAuthorized(true);

    return () => {
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current);
      }
    };
  }, [router]);

  const startMutation = useMutation({
    mutationFn: () => GameServices.startSession(),
    onSuccess: (data) => {
      setResult(null);
      setCorrectId(null);
      setWrongId(null);
      setGame({
        sessionId: data.sessionId,
        round: data.round,
        totalRounds: data.totalRounds,
        districtName: data.districtName,
      });
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err));
    },
  });

  const answerMutation = useMutation({
    mutationFn: (input: AnswerRequest) => GameServices.submitAnswer(input),
    onSuccess: (data) => {
      if (flashTimeoutRef.current !== null) {
        window.clearTimeout(flashTimeoutRef.current);
      }

      if (data.correct) {
        toast.success('Correct!');
        setCorrectId(data.correctDistrictId);
        setWrongId(null);
      } else {
        toast.error('Wrong! +5s penalty');
        setCorrectId(data.correctDistrictId);
        setWrongId(pickedId);
      }

      flashTimeoutRef.current = window.setTimeout(() => {
        setCorrectId(null);
        setWrongId(null);
      }, 700);

      if (data.result) {
        setResult(data.result);
        setGame(null);
        void queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      } else if (data.next && game) {
        setGame({
          ...game,
          round: data.next.round,
          districtName: data.next.districtName,
        });
      }
    },
    onError: (err: unknown) => {
      toast.error(extractErrorMessage(err));
    },
  });

  const handlePick = (districtId: string) => {
    if (!game || answerMutation.isPending) return;
    setPickedId(districtId);
    answerMutation.mutate({
      sessionId: game.sessionId,
      round: game.round,
      districtId,
    });
  };

  if (!authorized) {
    return null;
  }

  if (result) {
    return (
      <ResultCard
        result={result}
        onPlayAgain={() => startMutation.mutate()}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <div className="space-y-4">
        {game ? (
          <>
            <PromptCard
              districtName={game.districtName}
              round={game.round}
              total={game.totalRounds}
            />
            <TimerBadge running={Boolean(game)} sessionKey={game.sessionId} />
          </>
        ) : (
          <div className="rounded-2xl bg-white p-6 shadow border border-slate-200 space-y-4">
            <h1 className="text-2xl font-bold text-slate-900">Ready to Play?</h1>
            <p className="text-sm text-slate-600">
              Click Start to begin a 10-round timed run. Each wrong click adds a
              5-second penalty.
            </p>
            <button
              type="button"
              onClick={() => startMutation.mutate()}
              disabled={startMutation.isPending}
              className="w-full rounded-xl bg-blue-600 py-3 text-white font-semibold hover:bg-blue-500 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {startMutation.isPending ? 'Starting...' : 'Start Game'}
            </button>
          </div>
        )}
      </div>

      <div className="lg:col-span-2">
        <BangladeshMap
          onPick={handlePick}
          correctId={correctId}
          wrongId={wrongId}
          disabled={!game || answerMutation.isPending}
        />
      </div>
    </div>
  );
}