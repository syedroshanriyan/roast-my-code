import React from 'react';
import { CategoryScores } from '../../types/index.js';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, ShieldCheck } from 'lucide-react';

interface ScoreGaugeProps {
  score: number;
  categoryScores: CategoryScores;
}

export const ScoreGauge: React.FC<ScoreGaugeProps> = ({ score, categoryScores }) => {
  const getScoreMeta = (val: number) => {
    if (val >= 80) {
      return {
        label: 'Production Ready',
        color: 'text-emerald-500',
        bg: 'bg-emerald-500/10 border-emerald-500/30',
        bar: 'bg-emerald-500',
        description: 'Clean, idiomatic, and robust with minimal technical debt.',
      };
    }
    if (val >= 60) {
      return {
        label: 'Passable with Scratches',
        color: 'text-amber-500',
        bg: 'bg-amber-500/10 border-amber-500/30',
        bar: 'bg-amber-500',
        description: 'Functional but has noticeable maintainability and performance gaps.',
      };
    }
    if (val >= 40) {
      return {
        label: 'Code Smells Detected',
        color: 'text-orange-500',
        bg: 'bg-orange-500/10 border-orange-500/30',
        bar: 'bg-orange-500',
        description: 'Accumulating technical debt, questionable algorithmic complexity, and missing edge checks.',
      };
    }
    return {
      label: 'Dumpster Fire Alert',
      color: 'text-red-500',
      bg: 'bg-red-500/10 border-red-500/30',
      bar: 'bg-red-500',
      description: 'Severe architectural, quadratic loop, or runtime safety violations.',
    };
  };

  const meta = getScoreMeta(score);

  const categories = [
    {
      name: 'Correctness',
      score: categoryScores?.correctness ?? 0,
      max: 30,
      desc: 'Runtime safety, edge cases & boolean logic',
    },
    {
      name: 'Readability',
      score: categoryScores?.readability ?? 0,
      max: 20,
      desc: 'Naming conventions, clarity & cognitive load',
    },
    {
      name: 'Maintainability',
      score: categoryScores?.maintainability ?? 0,
      max: 20,
      desc: 'Modularity, decoupling & single responsibility',
    },
    {
      name: 'Performance',
      score: categoryScores?.performance ?? 0,
      max: 15,
      desc: 'Algorithmic time complexity & memory leaks',
    },
    {
      name: 'Best Practices',
      score: categoryScores?.bestPractices ?? 0,
      max: 15,
      desc: 'Language idioms, modern syntax & typing',
    },
  ];

  return (
    <div className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-6">
      {/* Overall Score Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Code Quality Index
            </span>
            <span className="text-xs text-neutral-400">· 100-Point Rubric</span>
          </div>
          <h3 className="text-xl font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
            <span>{meta.label}</span>
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">{meta.description}</p>
        </div>

        {/* Big Score Dial */}
        <div className="flex items-baseline gap-2 shrink-0">
          <div className={`px-5 py-3 rounded-xl border ${meta.bg} flex items-baseline gap-1.5`}>
            <span className={`text-4xl sm:text-5xl font-extrabold font-mono tabular-nums ${meta.color}`}>
              {score}
            </span>
            <span className="text-sm font-mono text-neutral-400 font-normal">/ 100</span>
          </div>
        </div>
      </div>

      {/* Category Breakdown Grids */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-neutral-500 dark:text-neutral-400">
          <span>Category Breakdown</span>
          <span>Score / Max Weight</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {categories.map((cat) => {
            const pct = Math.round((cat.score / cat.max) * 100);
            return (
              <div
                key={cat.name}
                className="p-3 rounded-lg border border-neutral-100 dark:border-neutral-800/80 bg-neutral-50/60 dark:bg-[#222222]/40 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                    {cat.name}
                  </span>
                  <span className="font-mono tabular-nums text-neutral-900 dark:text-neutral-100 font-medium">
                    {cat.score} <span className="text-neutral-400">/ {cat.max}</span>
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                  {cat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
