import React, { useState, useEffect } from 'react';
import { AnalysisReport, RoastMode } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { apiFetch } from '../lib/api.js';
import {
  History,
  Search,
  Filter,
  Trash2,
  ArrowRight,
  PlusCircle,
  FileCode,
  Calendar,
} from 'lucide-react';

interface HistoryPageProps {
  onNavigate: (route: string, analysisId?: string) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ onNavigate }) => {
  const { refreshUser } = useAuth();
  const [analyses, setAnalyses] = useState<AnalysisReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');
  const [selectedMode, setSelectedMode] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'score-low' | 'score-high'>('newest');

  useEffect(() => {
    async function loadHistory() {
      try {
        const res = await apiFetch<{ analyses: AnalysisReport[] }>('/api/analysis');
        if (res.ok && res.data?.analyses) {
          setAnalyses(res.data.analyses);
        }
      } catch (err) {
        console.error('Failed to load history:', err);
      } finally {
        setLoading(false);
      }
    }
    loadHistory();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this analysis report?')) return;

    try {
      const res = await apiFetch(`/api/analysis/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setAnalyses((prev) => prev.filter((a) => a.id !== id));
        refreshUser();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = analyses
    .filter((a) => {
      if (selectedLanguage !== 'all' && a.language.toLowerCase() !== selectedLanguage.toLowerCase()) {
        return false;
      }
      if (selectedMode !== 'all' && a.roastMode !== selectedMode) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        const inSummary = a.summary.toLowerCase().includes(q);
        const inRoast = a.roast.toLowerCase().includes(q);
        const inCode = a.sourceCode.toLowerCase().includes(q);
        return inSummary || inRoast || inCode;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'oldest') return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      if (sortBy === 'score-low') return a.qualityScore - b.qualityScore;
      if (sortBy === 'score-high') return b.qualityScore - a.qualityScore;
      return 0;
    });

  const uniqueLanguages = Array.from(new Set(analyses.map((a) => a.language)));

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Analysis History
          </h1>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Search and review all your previously submitted code reviews, roasts, and scores.
          </p>
        </div>

        <button
          onClick={() => onNavigate('roast-new')}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-sm transition-colors cursor-pointer self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Roast</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by summary, code, or roast..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
        </div>

        {/* Language Filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-neutral-500 dark:text-neutral-400">Language:</label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100"
          >
            <option value="all">All Languages</option>
            {uniqueLanguages.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>
        </div>

        {/* Mode Filter */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-neutral-500 dark:text-neutral-400">Tone:</label>
          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100"
          >
            <option value="all">All Tones</option>
            <option value="savage">Savage</option>
            <option value="balanced">Balanced</option>
            <option value="mentor">Mentor</option>
          </select>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-neutral-500 dark:text-neutral-400">Sort:</label>
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="score-low">Lowest Score (Worst Code)</option>
            <option value="score-high">Highest Score (Best Code)</option>
          </select>
        </div>
      </div>

      {/* History List */}
      {loading ? (
        <div className="p-12 text-center text-xs text-neutral-500 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919]">
          Loading history...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
          <FileCode className="w-8 h-8 text-neutral-400 mx-auto" />
          <p className="text-xs text-neutral-500">No analyses found matching your query.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] divide-y divide-neutral-100 dark:divide-neutral-800 overflow-hidden">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => onNavigate('roast-detail', item.id)}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-neutral-50/70 dark:hover:bg-[#202020] transition-colors cursor-pointer group"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <span className="font-semibold uppercase tracking-wider text-neutral-800 dark:text-neutral-200">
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

                <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 line-clamp-1 group-hover:text-orange-500 transition-colors">
                  {item.summary}
                </p>

                <p className="text-[11px] italic text-neutral-500 dark:text-neutral-400 line-clamp-1">
                  &ldquo;{item.roast}&rdquo;
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-right">
                  <span
                    className={`text-lg font-bold font-mono tabular-nums ${
                      item.qualityScore >= 80
                        ? 'text-emerald-500'
                        : item.qualityScore >= 60
                        ? 'text-amber-500'
                        : 'text-red-500'
                    }`}
                  >
                    {item.qualityScore}
                  </span>
                  <span className="text-xs font-mono text-neutral-400">/100</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleDelete(e, item.id)}
                  title="Delete analysis"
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
  );
};
