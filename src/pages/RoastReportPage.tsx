import React, { useState, useEffect } from 'react';
import { ScoreGauge } from '../components/analysis/ScoreGauge.js';
import { FindingCard } from '../components/analysis/FindingCard.js';
import { AnalysisReport, FindingCategory, FindingSeverity } from '../types/index.js';
import { apiFetch } from '../lib/api.js';
import {
  Flame,
  ArrowLeft,
  Copy,
  Check,
  Code2,
  FileText,
  Trash2,
  Share2,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

interface RoastReportPageProps {
  analysisId: string;
  onNavigate: (route: string) => void;
}

export const RoastReportPage: React.FC<RoastReportPageProps> = ({ analysisId, onNavigate }) => {
  const { refreshUser } = useAuth();
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [activeCodeTab, setActiveCodeTab] = useState<'refactored' | 'original'>('refactored');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  useEffect(() => {
    async function fetchReport() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{ report: AnalysisReport }>(`/api/analysis/${analysisId}`);
        if (!res.ok || !res.data?.report) {
          setError(res.error || 'Analysis report not found or access denied.');
          setLoading(false);
          return;
        }
        setReport(res.data.report);
      } catch (err: any) {
        setError(err.message || 'Failed to load report.');
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, [analysisId]);

  const handleDelete = async () => {
    if (!report) return;
    if (!confirm('Are you sure you want to permanently delete this analysis?')) return;

    try {
      const res = await apiFetch(`/api/analysis/${report.id}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshUser();
        onNavigate('dashboard');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleCopyCode = () => {
    if (!report) return;
    const targetCode = activeCodeTab === 'refactored' ? report.refactoredCode : report.sourceCode;
    navigator.clipboard.writeText(targetCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleShareSummary = () => {
    if (!report) return;
    const text = `🔥 ROAST MY CODE VERDICT (${report.qualityScore}/100):\n"${report.roast}"\n\nLanguage: ${report.language}\nKey findings: ${report.findings.length} issues identified.`;
    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  if (loading) {
    return (
      <div className="p-16 text-center space-y-3">
        <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-neutral-500">Loading analysis report #{analysisId}...</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-lg mx-auto p-8 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-red-500/10 text-red-500 flex items-center justify-center">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
          Report Unavailable
        </h3>
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          {error || 'The requested analysis report could not be found.'}
        </p>
        <button
          onClick={() => onNavigate('dashboard')}
          className="px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg transition-colors cursor-pointer"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const filteredFindings = report.findings.filter((f) => {
    if (filterSeverity === 'all') return true;
    return f.severity === filterSeverity;
  });

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('dashboard')}
            className="p-2 rounded-lg text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
            title="Back to Dashboard"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold uppercase tracking-wider text-neutral-800 dark:text-neutral-200">
                {report.language}
              </span>
              <span>·</span>
              <span className="capitalize">{report.roastMode} mode</span>
              <span>·</span>
              <span className="font-mono text-[11px]">
                {new Date(report.createdAt).toLocaleDateString()} at{' '}
                {new Date(report.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <h1 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              Code Review & Roast Report
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleShareSummary}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-[#202020] text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-500 font-medium">Copied Verdict</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" />
                <span>Share Verdict</span>
              </>
            )}
          </button>

          <button
            onClick={handleDelete}
            title="Delete this analysis"
            className="p-2 text-neutral-400 hover:text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            onClick={() => onNavigate('roast-new')}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Roast Another</span>
          </button>
        </div>
      </div>

      {/* 1. Roast Commentary Box */}
      <div className="p-6 rounded-2xl border border-orange-500/30 bg-orange-500/5 dark:bg-orange-500/10 space-y-3">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold text-orange-600 dark:text-orange-400">
            <Flame className="w-4 h-4 fill-current" />
            <span className="uppercase tracking-wider">The Official Roast ({report.roastMode})</span>
          </div>
          <span className="text-neutral-500 dark:text-neutral-400 font-mono text-[11px]">
            Unfiltered Technical Critique
          </span>
        </div>

        <blockquote className="text-base sm:text-lg font-medium text-neutral-900 dark:text-neutral-100 italic leading-relaxed">
          &ldquo;{report.roast}&rdquo;
        </blockquote>

        <p className="text-xs text-neutral-600 dark:text-neutral-400 pt-2 border-t border-orange-500/20">
          <strong className="text-neutral-800 dark:text-neutral-200">Technical Summary: </strong>
          {report.summary}
        </p>
      </div>

      {/* 2. 100-Point Score Gauge */}
      <ScoreGauge score={report.qualityScore} categoryScores={report.categoryScores} />

      {/* 3. Actionable Improvements Summary */}
      {report.improvements && report.improvements.length > 0 && (
        <div className="p-5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            <Sparkles className="w-4 h-4 text-orange-500" />
            <span>High-Priority Action Items</span>
          </div>
          <ul className="space-y-2">
            {report.improvements.map((imp, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300"
              >
                <span className="w-4 h-4 rounded-full bg-orange-500/10 text-orange-500 font-mono font-bold flex items-center justify-center shrink-0 text-[10px] mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{imp}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 4. Technical Findings with Line Numbers & Filter Tabs */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              Technical Findings ({report.findings.length})
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Specific code smells, algorithmic complexities, and runtime hazards with exact source
              line ranges.
            </p>
          </div>

          {/* Severity Filter Controls (functional buttons, not static pills) */}
          <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg text-xs">
            {['all', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setFilterSeverity(sev)}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                  filterSeverity === sev
                    ? 'bg-white dark:bg-[#191919] text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                {sev === 'all' ? 'All Findings' : sev}
              </button>
            ))}
          </div>
        </div>

        {filteredFindings.length === 0 ? (
          <div className="p-8 text-center text-xs text-neutral-500 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919]">
            No findings matching selected filter severity.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFindings.map((finding) => (
              <FindingCard key={finding.id} finding={finding} />
            ))}
          </div>
        )}
      </div>

      {/* 5. Complete Refactored Code with Side-by-Side / Tabbed Comparison */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] overflow-hidden space-y-0">
        <div className="p-4 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
              Suggested Code Refactoring
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              {report.refactoringExplanation}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* View Switcher Tabs */}
            <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setActiveCodeTab('refactored')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  activeCodeTab === 'refactored'
                    ? 'bg-white dark:bg-[#191919] text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Refactored Solution
              </button>
              <button
                type="button"
                onClick={() => setActiveCodeTab('original')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  activeCodeTab === 'original'
                    ? 'bg-white dark:bg-[#191919] text-neutral-900 dark:text-neutral-100 shadow-xs'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Original Source
              </button>
            </div>

            {/* Copy Button */}
            <button
              type="button"
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:text-orange-500 bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-lg transition-colors cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-500">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="px-4 py-2 bg-neutral-50 dark:bg-[#141414] border-b border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center justify-between">
          <span>
            ⚠️ <strong>Disclaimer:</strong> AI-generated refactoring is unverified until tested in your runtime environment.
          </span>
          <span className="font-mono text-[10px] uppercase">{report.language}</span>
        </div>

        {/* Code block */}
        <div className="p-4 bg-neutral-950 font-mono text-xs text-neutral-200 overflow-x-auto max-h-[500px]">
          <pre>
            <code>
              {activeCodeTab === 'refactored' ? report.refactoredCode : report.sourceCode}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
};
