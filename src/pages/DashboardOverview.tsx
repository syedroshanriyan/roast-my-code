import React, { useEffect, useState } from 'react';
import {
  Flame,
  PlusCircle,
  Clock,
  ArrowRight,
  TrendingUp,
  Award,
  Trash2,
  FileCode,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { AnalysisReport } from '../types/index.js';
import { apiFetch } from '../lib/api.js';

interface DashboardOverviewProps {
  onNavigate: (route: string, analysisId?: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({ onNavigate }) => {
  const { user, stats, refreshUser } = useAuth();
  const [recentAnalyses, setRecentAnalyses] = useState<AnalysisReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalyses() {
      try {
        const res = await apiFetch<{ analyses: AnalysisReport[] }>('/api/analysis');
        if (res.ok && res.data?.analyses) {
          setRecentAnalyses(res.data.analyses);
        }
      } catch (err) {
        console.error('Failed to load analyses:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAnalyses();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this analysis report?')) return;

    try {
      const res = await apiFetch(`/api/analysis/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setRecentAnalyses((prev) => prev.filter((a) => a.id !== id));
        refreshUser();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const remaining = stats?.usage?.remainingToday ?? 5;
  const used = stats?.usage?.usedToday ?? 0;
  const total = stats?.totalAnalyses ?? recentAnalyses.length;
  const avgScore = stats?.averageScore ?? 0;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
            <span>Welcome back</span>
            <span>·</span>
            <span>Developer Workspace</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Hello, {user?.displayName || 'Developer'}
          </h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Review your code quality index, investigate findings, and start new roasts.
          </p>
        </div>

        <button
          onClick={() => onNavigate('roast-new')}
          className="flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-sm hover:shadow-md transition-all whitespace-nowrap self-start sm:self-auto cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Roast</span>
        </button>
      </div>

      {/* High-Level Metric Tiles (Tabular figures, zero pill clutter) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Analyses */}
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span>Total Analyses</span>
            <FileCode className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-3xl font-extrabold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
            {total}
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Completed technical reviews
          </p>
        </div>

        {/* Average Score */}
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span>Average Quality Score</span>
            <Award className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={`text-3xl font-extrabold font-mono tabular-nums ${
                avgScore >= 80
                  ? 'text-emerald-500'
                  : avgScore >= 60
                  ? 'text-amber-500'
                  : avgScore > 0
                  ? 'text-red-500'
                  : 'text-neutral-400'
              }`}
            >
              {avgScore}
            </span>
            <span className="text-xs font-mono text-neutral-400">/ 100</span>
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Across 100-point rubric
          </p>
        </div>

        {/* Daily Quota */}
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
          <div className="flex items-center justify-between text-xs font-medium text-neutral-500 dark:text-neutral-400">
            <span>Daily Quota</span>
            <Zap className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-extrabold font-mono tabular-nums text-neutral-900 dark:text-neutral-100">
              {remaining}
            </span>
            <span className="text-xs font-mono text-neutral-400">/ 5 left</span>
          </div>
          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            {used} used today · Resets daily at 00:00 UTC
          </p>
        </div>
      </div>

      {/* Recent Analyses Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
            Recent Code Analyses
          </h2>
          {recentAnalyses.length > 0 && (
            <button
              onClick={() => onNavigate('history')}
              className="text-xs text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1"
            >
              <span>View all ({recentAnalyses.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-neutral-500 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919]">
            Loading recent analyses...
          </div>
        ) : recentAnalyses.length === 0 ? (
          <div className="p-12 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] text-center space-y-4">
            <div className="w-12 h-12 mx-auto rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
              <Flame className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
                No Code Reviews Yet
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
                Paste your first code snippet into the editor to receive your technical quality score,
                roast, and refactoring recommendations.
              </p>
            </div>
            <button
              onClick={() => onNavigate('roast-new')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Start Your First Roast</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] divide-y divide-neutral-100 dark:divide-neutral-800/80 overflow-hidden">
            {recentAnalyses.slice(0, 5).map((item) => (
              <div
                key={item.id}
                onClick={() => onNavigate('roast-detail', item.id)}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/70 dark:hover:bg-[#202020] transition-colors cursor-pointer group"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                    <span className="font-semibold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                      {item.language}
                    </span>
                    <span>·</span>
                    <span className="capitalize">{item.roastMode} mode</span>
                    <span>·</span>
                    <span className="font-mono text-[11px]">
                      {new Date(item.createdAt).toLocaleDateString()} at{' '}
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span>·</span>
                    <span>{item.findings?.length || 0} findings</span>
                  </div>

                  <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 line-clamp-1 group-hover:text-orange-500 transition-colors">
                    {item.summary}
                  </p>

                  <p className="text-[11px] italic text-neutral-500 dark:text-neutral-400 line-clamp-1">
                    &ldquo;{item.roast}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {/* Score badge */}
                  <div className="text-right">
                    <div
                      className={`text-lg font-bold font-mono tabular-nums ${
                        item.qualityScore >= 80
                          ? 'text-emerald-500'
                          : item.qualityScore >= 60
                          ? 'text-amber-500'
                          : 'text-red-500'
                      }`}
                    >
                      {item.qualityScore}
                      <span className="text-xs text-neutral-400 font-normal">/100</span>
                    </div>
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, item.id)}
                    title="Delete report"
                    className="p-1.5 rounded-md text-neutral-400 hover:text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-orange-500 group-hover:translate-x-0.5 transition-all" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
