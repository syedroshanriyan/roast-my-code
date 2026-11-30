import React, { useState } from 'react';
import { AnalysisFinding } from '../../types/index.js';
import {
  AlertCircle,
  AlertTriangle,
  Info,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  Cpu,
  Layers,
} from 'lucide-react';

interface FindingCardProps {
  finding: AnalysisFinding;
}

export const FindingCard: React.FC<FindingCardProps> = ({ finding }) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const getSeverityStyle = (sev: string) => {
    switch (sev) {
      case 'Critical':
        return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'High':
        return 'text-orange-500 bg-orange-500/10 border-orange-500/20';
      case 'Medium':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'Low':
        return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      default:
        return 'text-neutral-500 bg-neutral-500/10 border-neutral-500/20';
    }
  };

  const copyFix = () => {
    if (!finding.suggestedFix) return;
    navigator.clipboard.writeText(finding.suggestedFix);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lineString =
    finding.lineStart && finding.lineEnd && finding.lineStart !== finding.lineEnd
      ? `Lines ${finding.lineStart}–${finding.lineEnd}`
      : finding.lineStart
      ? `Line ${finding.lineStart}`
      : 'General Scope';

  return (
    <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] overflow-hidden transition-all">
      {/* Header Bar */}
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-neutral-50/50 dark:hover:bg-[#202020] transition-colors"
      >
        <div className="space-y-1.5 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Severity */}
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${getSeverityStyle(
                finding.severity
              )}`}
            >
              {finding.severity}
            </span>

            {/* Unboxed Metadata separator */}
            <span className="text-neutral-400">·</span>

            {/* Category */}
            <span className="font-medium text-neutral-600 dark:text-neutral-300">
              {finding.category}
            </span>

            <span className="text-neutral-400">·</span>

            {/* Line Number */}
            <span className="font-mono text-neutral-500 dark:text-neutral-400">
              {lineString}
            </span>

            {finding.isConfirmedStatic && (
              <>
                <span className="text-neutral-400">·</span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                  Confirmed Static Issue
                </span>
              </>
            )}
          </div>

          <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            {finding.title}
          </h4>
        </div>

        <button
          type="button"
          className="p-1 rounded text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
        >
          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-1 space-y-3.5 border-t border-neutral-100 dark:border-neutral-800/80 text-xs">
          {/* Explanation */}
          <div>
            <p className="font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Analysis & Cause
            </p>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {finding.explanation}
            </p>
          </div>

          {/* Impact */}
          <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-[#202020] border border-neutral-200/60 dark:border-neutral-800">
            <span className="font-semibold text-neutral-900 dark:text-neutral-100">
              Technical Impact:{' '}
            </span>
            <span className="text-neutral-600 dark:text-neutral-400">{finding.impact}</span>
          </div>

          {/* Recommendation */}
          <div>
            <p className="font-semibold text-neutral-700 dark:text-neutral-300 mb-1">
              Recommendation
            </p>
            <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
              {finding.recommendation}
            </p>
          </div>

          {/* Suggested Fix Code */}
          {finding.suggestedFix && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                <span className="font-semibold text-[11px] uppercase tracking-wider">
                  Suggested Patch
                </span>
                <button
                  type="button"
                  onClick={copyFix}
                  className="flex items-center gap-1 text-[11px] text-neutral-500 hover:text-orange-500 transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-500 font-medium">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Fix</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-3 rounded-lg bg-neutral-950 text-neutral-200 font-mono text-xs overflow-x-auto border border-neutral-800">
                <code>{finding.suggestedFix}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
