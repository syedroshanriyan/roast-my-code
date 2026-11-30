import React, { useState } from 'react';
import {
  Flame,
  ArrowRight,
  Code2,
  CheckCircle2,
  Sparkles,
  Shield,
  HelpCircle,
  FileCode2,
  ExternalLink,
  ChevronRight,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

interface LandingPageProps {
  onNavigate: (route: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { user, quickDemoLogin } = useAuth();
  const [demoCode, setDemoCode] = useState(`function findUser(users, id) {
  // O(n^2) search through users
  for (var i = 0; i < users.length; i++) {
    for (var j = 0; j < users.length; j++) {
      if (users[i].id == id && i == j) {
        return eval("users[" + i + "]");
      }
    }
  }
  return null;
}`);

  const handleStartRoast = () => {
    if (user) {
      onNavigate('roast-new');
    } else {
      onNavigate('register');
    }
  };

  const handleDemoAccount = async () => {
    const res = await quickDemoLogin();
    if (res.success) {
      onNavigate('roast-new');
    } else {
      onNavigate('login');
    }
  };

  return (
    <div className="space-y-24 py-8">
      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-4 text-center space-y-8 pt-8">
        {/* Subtle kicker without pill badge */}
        <div className="flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-wider text-orange-500">
          <span>AI-Powered Code Review & Analysis</span>
          <span className="text-neutral-400">·</span>
          <span>Built with Gemini 3.8 Flash</span>
        </div>

        {/* Display Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-neutral-900 dark:text-neutral-100 max-w-4xl mx-auto leading-[1.1] text-balance">
          Your code. Your problems.{' '}
          <span className="text-orange-500">Our roast.</span>
        </h1>

        {/* Subtitle */}
        <p className="text-base sm:text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
          Submit your source code for ruthless technical inspection. We catch quadratic loops,
          leaky abstractions, and cognitive hazards — served with razor-sharp developer humor and complete refactored solutions.
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            onClick={handleStartRoast}
            className="flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer whitespace-nowrap"
          >
            <span>Roast My Code Now</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          {!user && (
            <button
              onClick={handleDemoAccount}
              className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white bg-neutral-100 dark:bg-neutral-800/80 hover:bg-neutral-200 dark:hover:bg-neutral-700 rounded-xl transition-all whitespace-nowrap"
            >
              <span>Instant Demo Account</span>
              <Zap className="w-4 h-4 text-orange-500" />
            </button>
          )}
        </div>

        {/* Hero Code Card Preview */}
        <div className="max-w-3xl mx-auto mt-12 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-[#FFFFFF] dark:bg-[#191919] shadow-xl overflow-hidden text-left">
          <div className="h-10 px-4 bg-neutral-100 dark:bg-[#141414] border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between text-xs font-mono text-neutral-500 dark:text-neutral-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-400/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-amber-400/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-green-400/80 inline-block" />
              <span className="ml-2 text-neutral-600 dark:text-neutral-300 font-medium">cart_processor.js</span>
            </div>
            <span className="text-[11px]">Savage Mode Active</span>
          </div>

          <div className="p-5 font-mono text-xs sm:text-sm text-neutral-800 dark:text-neutral-200 bg-neutral-50/50 dark:bg-[#111111]/90 overflow-x-auto leading-relaxed border-b border-neutral-200 dark:border-neutral-800">
            <pre>
              <code>{demoCode}</code>
            </pre>
          </div>

          {/* Interactive Hero Output Banner */}
          <div className="p-5 bg-orange-500/5 dark:bg-orange-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-600 dark:text-orange-400">
                <Flame className="w-4 h-4" />
                <span>The Verdict: Score 28/100 (Dumpster Fire)</span>
              </div>
              <p className="text-xs text-neutral-600 dark:text-neutral-300 italic">
                &ldquo;You wrapped a linear search in an O(n²) loop and topped it with raw <code className="font-mono text-orange-500">eval()</code>. Are you trying to find a user or burn the server room down for insurance?&rdquo;
              </p>
            </div>

            <button
              onClick={handleStartRoast}
              className="px-4 py-2 text-xs font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-lg shrink-0 whitespace-nowrap shadow-xs transition-colors"
            >
              Analyze Your Code
            </button>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-4 scroll-mt-20 space-y-12">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            How Roast My Code Works
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Three simple steps to transform questionable code into production-grade elegance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center font-mono font-bold text-base">
              01
            </div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Submit Source Code
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Paste your functions in JavaScript, TypeScript, Python, Java, C, C++, Dart, or HTML/CSS. We parse syntax and enforce code-only classification.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center font-mono font-bold text-base">
              02
            </div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Select Tone & Intensity
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Choose <strong>Savage</strong> for hilarious roast comedy, <strong>Balanced</strong> for dry tech-lead wit, or <strong>Mentor</strong> for gentle, educational coaching.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
            <div className="w-10 h-10 rounded-lg bg-orange-500/10 text-orange-500 flex items-center justify-center font-mono font-bold text-base">
              03
            </div>
            <h3 className="text-base font-semibold text-neutral-900 dark:text-neutral-100">
              Score, Findings & Fix
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
              Get an objective 100-point rubric breakdown, line-number verified technical findings, and full idiomatic refactored code with 1-click copy.
            </p>
          </div>
        </div>
      </section>

      {/* 100-Point Rubric Section */}
      <section id="rubric" className="max-w-6xl mx-auto px-4 scroll-mt-20 space-y-12">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-500">
            Evidence-Based Evaluation
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            The 100-Point Quality Rubric
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            No fake cockpit scores. Every report calculates quality deterministically across 5 technical disciplines.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">Correctness</span>
              <span className="font-mono text-orange-500 font-bold">30 pts</span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Runtime safety, handling of null/undefined, race conditions, and boolean logic.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">Readability</span>
              <span className="font-mono text-orange-500 font-bold">20 pts</span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Intent-revealing names, formatting consistency, and low cognitive nesting depth.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">Maintainability</span>
              <span className="font-mono text-orange-500 font-bold">20 pts</span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Single responsibility, decoupling, and resilience against cascading regressions.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">Performance</span>
              <span className="font-mono text-orange-500 font-bold">15 pts</span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Algorithmic time complexity (O(n) vs O(n²)), memory allocations, and leak prevention.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">Best Practices</span>
              <span className="font-mono text-orange-500 font-bold">15 pts</span>
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Idiomatic conventions, immutable variables, type safety, and proper exception handling.
            </p>
          </div>
        </div>
      </section>

      {/* Sample Roasts Showcase */}
      <section id="samples" className="max-w-6xl mx-auto px-4 scroll-mt-20 space-y-8">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
            Real Developer Samples
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400">
            Common antipatterns caught and reformed by Roast My Code.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                The Nested Loop Cart Reducer
              </span>
              <span className="font-mono text-red-500 font-bold">Score 38/100</span>
            </div>
            <p className="text-xs italic text-neutral-600 dark:text-neutral-400 border-l-2 border-orange-500 pl-3">
              &ldquo;You took a routine sum and turned it into an existential crisis for your CPU. That nested loop isn't an algorithm; it's an energy audit violation.&rdquo;
            </p>
            <div className="p-3 rounded-lg bg-neutral-950 text-neutral-200 font-mono text-xs overflow-x-auto">
              <code>{`// Before: O(n²) nested loop
for (var i = 0; i < items.length; i++) {
  for (var j = 0; j < items.length; j++) {
    if (i === j) total += items[i].price;
  }
}

// Fixed: O(n) idiomatic reduce
const total = items.reduce((sum, item) => sum + (item.price || 0), 0);`}</code>
            </div>
          </div>

          <div className="p-6 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                The Async Sleep & Bare Except
              </span>
              <span className="font-mono text-red-500 font-bold">Score 42/100</span>
            </div>
            <p className="text-xs italic text-neutral-600 dark:text-neutral-400 border-l-2 border-orange-500 pl-3">
              &ldquo;Using time.sleep() inside an async coroutine while catching every exception with 'pass' is like disabling all smoke alarms and locking the fire exits.&rdquo;
            </p>
            <div className="p-3 rounded-lg bg-neutral-950 text-neutral-200 font-mono text-xs overflow-x-auto">
              <code>{`# Before: Blocking thread & swallowing bugs
time.sleep(2)
try: ...
except: pass

# Fixed: Non-blocking coroutine & specific logging
await asyncio.sleep(2)
try: ...
except (KeyError, ValueError) as err:
    logger.error("Failed user fetch: %s", err)`}</code>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="max-w-4xl mx-auto px-4 text-center py-12 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-6">
        <h2 className="text-3xl font-extrabold text-neutral-900 dark:text-neutral-100">
          Ready to face the music?
        </h2>
        <p className="text-sm text-neutral-600 dark:text-neutral-400 max-w-xl mx-auto leading-relaxed">
          Create a free account and get 5 daily technical reviews. Zero credit card required. No arbitrary code execution.
        </p>
        <button
          onClick={handleStartRoast}
          className="inline-flex items-center gap-2 px-8 py-3 text-sm font-semibold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <span>Start Your First Roast</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 pt-8 pb-12 text-xs text-neutral-500 dark:text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="font-bold text-neutral-900 dark:text-neutral-100">ROAST MY CODE</span>
            <span>· All analysis performed server-side with Google Gemini 3.8 Flash</span>
          </div>
          <div className="flex items-center gap-6">
            <span>Free Tier (5 analyses/day)</span>
            <span>·</span>
            <span>Zero telemetry tracking</span>
            <span>·</span>
            <span>Untrusted code never executed</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
