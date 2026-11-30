import React, { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { oneDark } from '@codemirror/theme-one-dark';
import { useTheme } from '../../context/ThemeContext.js';
import { RoastMode } from '../../types/index.js';
import { Sparkles, Trash2, Code2, AlertTriangle, Flame, Shield, HelpCircle } from 'lucide-react';

interface CodeEditorProps {
  code: string;
  onChange: (val: string) => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  roastMode: RoastMode;
  onRoastModeChange: (mode: RoastMode) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onSelectSample?: (sampleKey: string) => void;
}

export const LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', ext: '.js' },
  { id: 'typescript', name: 'TypeScript', ext: '.ts' },
  { id: 'python', name: 'Python', ext: '.py' },
  { id: 'cpp', name: 'C++', ext: '.cpp' },
  { id: 'c', name: 'C', ext: '.c' },
  { id: 'java', name: 'Java', ext: '.java' },
  { id: 'dart', name: 'Dart', ext: '.dart' },
  { id: 'html', name: 'HTML / CSS', ext: '.html' },
];

const ROAST_MODES: Array<{
  id: RoastMode;
  label: string;
  description: string;
  tag: string;
  icon: any;
}> = [
  {
    id: 'savage',
    label: 'Savage',
    tag: 'Unfiltered Witticism',
    description: 'Direct, sarcastic, technically devastating developer humor.',
    icon: Flame,
  },
  {
    id: 'balanced',
    label: 'Balanced',
    tag: 'Tech Lead Review',
    description: 'Dry wit, constructive guidance, and professional delivery.',
    icon: Shield,
  },
  {
    id: 'mentor',
    label: 'Mentor',
    tag: 'Encouraging Guide',
    description: 'Beginner-friendly, polite, explanatory, and supportive.',
    icon: HelpCircle,
  },
];

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  language,
  onLanguageChange,
  roastMode,
  onRoastModeChange,
  onSubmit,
  isLoading,
  onSelectSample,
}) => {
  const { theme } = useTheme();

  const extensions = useMemo(() => {
    switch (language) {
      case 'javascript':
        return [javascript({ jsx: true })];
      case 'typescript':
        return [javascript({ jsx: true, typescript: true })];
      case 'python':
        return [python()];
      case 'cpp':
      case 'c':
        return [cpp()];
      case 'java':
        return [java()];
      default:
        return [javascript()];
    }
  }, [language]);

  const lineCount = useMemo(() => {
    if (!code) return 0;
    return code.split('\n').length;
  }, [code]);

  const charCount = code.length;
  const isOverLimit = charCount > 30000;
  const isEmpty = code.trim().length === 0;

  return (
    <div className="space-y-6">
      {/* Top Configuration Bar: Language & Samples */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919]">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
            Language
          </label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            disabled={isLoading}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#222222] text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.id} value={lang.id}>
                {lang.name} ({lang.ext})
              </option>
            ))}
          </select>

          {/* Quick Sample Selector */}
          {onSelectSample && (
            <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-neutral-200 dark:border-neutral-800">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">Try sample:</span>
              <button
                type="button"
                onClick={() => onSelectSample('js_nested')}
                className="px-2 py-1 text-xs text-neutral-600 dark:text-neutral-300 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
              >
                O(n²) Loop
              </button>
              <span className="text-neutral-400 text-xs">·</span>
              <button
                type="button"
                onClick={() => onSelectSample('py_sleep_sync')}
                className="px-2 py-1 text-xs text-neutral-600 dark:text-neutral-300 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
              >
                Python Eval
              </button>
              <span className="text-neutral-400 text-xs">·</span>
              <button
                type="button"
                onClick={() => onSelectSample('ts_any_hell')}
                className="px-2 py-1 text-xs text-neutral-600 dark:text-neutral-300 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded transition-colors"
              >
                TS Any Hell
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {code && (
            <button
              type="button"
              onClick={() => onChange('')}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-neutral-500 hover:text-red-500 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg transition-colors"
              title="Clear editor"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear</span>
            </button>
          )}

          {/* Tabular counts */}
          <div className="flex items-center gap-2 text-xs font-mono text-neutral-500 dark:text-neutral-400 tabular-nums">
            <span>{lineCount} lines</span>
            <span>·</span>
            <span className={isOverLimit ? 'text-red-500 font-semibold' : ''}>
              {charCount} / 30,000 chars
            </span>
          </div>
        </div>
      </div>

      {/* CodeMirror Editor Surface */}
      <div className="relative rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden shadow-xs bg-white dark:bg-[#191919]">
        <div className="h-10 px-4 flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-[#141414]/90 text-xs font-mono text-neutral-500 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-orange-500" />
            <span>source_input{LANGUAGES.find((l) => l.id === language)?.ext || '.txt'}</span>
          </div>
          <span className="text-[11px] text-neutral-400">
            Paste or type source code (AI verified)
          </span>
        </div>

        <div className="text-sm font-mono min-h-[340px] max-h-[560px] overflow-auto">
          <CodeMirror
            value={code}
            height="360px"
            theme={theme === 'dark' ? oneDark : 'light'}
            extensions={extensions}
            onChange={(value) => onChange(value)}
            placeholder={`// Paste your source code here for review and roasting...\n// Supported: JavaScript, TypeScript, Python, C++, Java, Dart, and HTML/CSS\n\nfunction example() {\n  // What horrors lurk within?\n}`}
            editable={!isLoading}
            basicSetup={{
              lineNumbers: true,
              highlightActiveLineGutter: true,
              highlightSpecialChars: true,
              history: true,
              foldGutter: true,
              drawSelection: true,
              dropCursor: true,
              allowMultipleSelections: true,
              indentOnInput: true,
              syntaxHighlighting: true,
              bracketMatching: true,
              closeBrackets: true,
              autocompletion: true,
              rectangularSelection: true,
              crosshairCursor: true,
              highlightActiveLine: true,
              highlightSelectionMatches: true,
              closeBracketsKeymap: true,
              defaultKeymap: true,
              searchKeymap: true,
              historyKeymap: true,
              foldKeymap: true,
              completionKeymap: true,
              lintKeymap: true,
            }}
          />
        </div>
      </div>

      {/* Roast Personality Intensity Selector */}
      <div className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#191919] space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
            Roast Intensity Mode
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Choose the psychological temperature of the feedback. Technical severity remains constant.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ROAST_MODES.map((mode) => {
            const Icon = mode.icon;
            const isSelected = roastMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => onRoastModeChange(mode.id)}
                disabled={isLoading}
                className={`flex flex-col text-left p-3.5 rounded-lg border transition-all ${
                  isSelected
                    ? 'border-orange-500 bg-orange-500/5 dark:bg-orange-500/10 shadow-xs'
                    : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700 bg-neutral-50/50 dark:bg-[#222222]/40'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-1.5">
                  <span className="text-sm font-semibold text-neutral-900 dark:text-neutral-100 flex items-center gap-1.5">
                    <Icon
                      className={`w-4 h-4 ${
                        isSelected ? 'text-orange-500' : 'text-neutral-500'
                      }`}
                    />
                    {mode.label}
                  </span>
                  <span className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                    {mode.tag}
                  </span>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {mode.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Validation Warnings if any */}
      {isOverLimit && (
        <div className="flex items-center gap-2 p-3 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Code exceeds the 30,000 character maximum. Please trim to submit.</span>
        </div>
      )}

      {/* Submit Button */}
      <div className="flex items-center justify-between gap-4 pt-2">
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          Source code is analyzed server-side with Gemini 3.8 Flash. No code is executed.
        </p>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading || isEmpty || isOverLimit}
          className={`flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white rounded-lg transition-all shadow-sm whitespace-nowrap ${
            isLoading || isEmpty || isOverLimit
              ? 'bg-neutral-400 dark:bg-neutral-700 cursor-not-allowed opacity-60'
              : 'bg-orange-500 hover:bg-orange-600 hover:shadow-md cursor-pointer'
          }`}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              <span>Roasting in Progress...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Roast This Code</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
