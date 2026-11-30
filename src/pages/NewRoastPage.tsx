import React, { useState, useEffect } from 'react';
import { CodeEditor } from '../components/editor/CodeEditor.js';
import { RoastMode, AnalysisReport } from '../types/index.js';
import { useAuth } from '../context/AuthContext.js';
import { apiFetch } from '../lib/api.js';
import confetti from 'canvas-confetti';
import { AlertTriangle, AlertCircle, Info, Sparkles, RefreshCw } from 'lucide-react';

interface NewRoastPageProps {
  onNavigate: (route: string, analysisId?: string) => void;
}

const LOADING_STEPS = [
  'Inspecting source syntax and structural semantics...',
  'Checking for nested O(n²) loop atrocities...',
  'Auditing variable naming choices and cognitive load...',
  'Evaluating 100-point rubric breakdown...',
  'Cooking up the roast commentary...',
  'Drafting complete idiomatic refactored solution...',
];

export const NewRoastPage: React.FC<NewRoastPageProps> = ({ onNavigate }) => {
  const { stats, refreshUser } = useAuth();
  const [code, setCode] = useState<string>(`function processCheckout(cart, user) {
  var total = 0;
  // Deep quadratic loops are my specialty
  for (var i = 0; i < cart.items.length; i++) {
    for (var j = 0; j < cart.items.length; j++) {
      if (i === j) {
        total = total + cart.items[i].price;
      }
    }
  }

  try {
    if (user != null) {
      if (user.wallet != null) {
        return eval("user.wallet.charge(" + total + ")");
      }
    }
  } catch (e) {
    // Silence is golden
  }

  return total;
}`);
  const [language, setLanguage] = useState<string>('javascript');
  const [roastMode, setRoastMode] = useState<RoastMode>('savage');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingStepIndex, setLoadingStepIndex] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [rejectionMsg, setRejectionMsg] = useState<string | null>(null);
  const [samples, setSamples] = useState<any>({});

  useEffect(() => {
    async function loadSamples() {
      const res = await apiFetch<{ samples: any }>('/api/samples');
      if (res.ok && res.data?.samples) {
        setSamples(res.data.samples);
      }
    }
    loadSamples();
  }, []);

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      interval = setInterval(() => {
        setLoadingStepIndex((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 2200);
    } else {
      setLoadingStepIndex(0);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSelectSample = (sampleKey: string) => {
    const sample = samples[sampleKey];
    if (sample) {
      setCode(sample.code);
      setLanguage(sample.language);
      setErrorMsg(null);
      setRejectionMsg(null);
    }
  };

  const handleSubmit = async () => {
    if (!code || code.trim().length === 0) {
      setErrorMsg('Please paste some code before submitting.');
      return;
    }

    if (code.length > 30000) {
      setErrorMsg('Source code exceeds the 30,000 character maximum limit.');
      return;
    }

    setErrorMsg(null);
    setRejectionMsg(null);
    setIsLoading(true);

    try {
      const res = await apiFetch<{
        report: AnalysisReport;
        usage: any;
        rejectionReason?: string;
        message?: string;
      }>('/api/analysis', {
        method: 'POST',
        body: JSON.stringify({
          sourceCode: code,
          language,
          roastMode,
        }),
      });

      setIsLoading(false);

      if (res.status === 422) {
        setRejectionMsg(
          res.data?.rejectionReason || 'Submitted text was rejected as non-code.'
        );
        return;
      }

      if (res.status === 429) {
        setErrorMsg(
          res.data?.message || 'Daily free limit reached (5 analyses per day).'
        );
        return;
      }

      if (!res.ok) {
        setErrorMsg(res.error || 'Failed to analyze code. Please check your inputs.');
        return;
      }

      await refreshUser();

      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#F97316', '#EA580C', '#22C55E'],
        });
      } catch (e) {
        // Safe confetti fallback
      }

      if (res.data?.report?.id) {
        onNavigate('roast-detail', res.data.report.id);
      }
    } catch (err: any) {
      setIsLoading(false);
      setErrorMsg(err.message || 'Network error occurred while calling the review engine.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
          The Roasting Studio
        </h1>
        <p className="text-xs text-neutral-600 dark:text-neutral-400">
          Paste your functions, methods, or algorithms below. Our AI engine examines algorithmic
          efficiency, naming, edge-cases, and language idioms.
        </p>
      </div>

      {/* Rejection / Non-Code Notice */}
      {rejectionMsg && (
        <div className="p-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-xs">
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Submission Rejected (Code-Only Policy)</span>
          </div>
          <p className="text-xs leading-relaxed pl-6">{rejectionMsg}</p>
        </div>
      )}

      {/* Error Notice */}
      {errorMsg && (
        <div className="p-4 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-900 dark:text-red-200 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-xs">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>Analysis Request Failed</span>
          </div>
          <p className="text-xs leading-relaxed pl-6">{errorMsg}</p>
        </div>
      )}

      {/* Loading Overlay State if in progress */}
      {isLoading && (
        <div className="p-8 rounded-2xl border border-orange-500/30 bg-orange-500/5 dark:bg-orange-500/10 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-orange-500 text-white flex items-center justify-center animate-pulse">
            <Sparkles className="w-6 h-6 animate-spin" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
              Generating Roast & Technical Audit...
            </h3>
            <p className="text-xs font-mono text-orange-600 dark:text-orange-400">
              {LOADING_STEPS[loadingStepIndex]}
            </p>
          </div>
          <div className="max-w-xs mx-auto w-full h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div className="h-full bg-orange-500 animate-pulse w-3/4 rounded-full" />
          </div>
        </div>
      )}

      {/* Code Editor */}
      <CodeEditor
        code={code}
        onChange={setCode}
        language={language}
        onLanguageChange={setLanguage}
        roastMode={roastMode}
        onRoastModeChange={setRoastMode}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        onSelectSample={handleSelectSample}
      />
    </div>
  );
};
