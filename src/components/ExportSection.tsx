import { useState } from 'react';
import { Check, Copy, Download, FolderOpen } from 'lucide-react';
import standaloneHtml from '../../standalone-html-css-js/index.html?raw';
import standaloneCss from '../../standalone-html-css-js/styles.css?raw';
import standaloneJs from '../../standalone-html-css-js/app.js?raw';
import { UI_STRINGS } from '../data/translations';
import { Language } from '../types/learning';

interface ExportSectionProps {
  lang: Language;
}

type BundleFileKey = 'html' | 'css' | 'js';

const FILES: Record<
  BundleFileKey,
  { filename: string; mime: string; content: string }
> = {
  html: {
    filename: 'index.html',
    mime: 'text/html',
    content: standaloneHtml,
  },
  css: {
    filename: 'styles.css',
    mime: 'text/css',
    content: standaloneCss,
  },
  js: {
    filename: 'app.js',
    mime: 'text/javascript',
    content: standaloneJs,
  },
};

export function ExportSection({ lang }: ExportSectionProps) {
  const t = UI_STRINGS[lang].exportSection;
  const common = UI_STRINGS[lang].curriculum;
  const [activeFile, setActiveFile] = useState<BundleFileKey>('html');
  const [copied, setCopied] = useState(false);

  const current = FILES[activeFile];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard blocked
    }
  };

  const handleDownload = (file: { filename: string; mime: string; content: string }) => {
    const blob = new Blob([file.content], { type: `${file.mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section aria-labelledby="export-heading" className="space-y-8">
      <div className="space-y-2 max-w-3xl">
        <h2
          id="export-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
        >
          {t.sectionTitle}
        </h2>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionDesc}
        </p>
        <p className="inline-flex items-center gap-2 text-xs font-mono text-sky-700 dark:text-sky-400">
          <FolderOpen className="w-4 h-4" />
          <span>{t.folderNote}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Code Viewer for Standalone Folder */}
        <div className="lg:col-span-8 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-slate-900 border-b border-slate-800">
            <div className="inline-flex items-center gap-1.5">
              {(['html', 'css', 'js'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setActiveFile(key);
                    setCopied(false);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                    activeFile === key
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {FILES[key].filename}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? common.copied : t.copyFile}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownload(current)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{t.downloadFile}</span>
              </button>
            </div>
          </div>

          <pre className="p-4 text-xs font-mono text-slate-200 leading-relaxed overflow-x-auto max-h-[480px]">
            <code>{current.content}</code>
          </pre>
        </div>

        {/* Vercel Deployment Guide & Quick Downloads */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="space-y-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-50">
              {t.vercelTitle}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.vercelDesc}
            </p>
          </div>

          <ol className="space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
            {t.vercelSteps.map((step, i) => (
              <li
                key={i}
                className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 leading-relaxed"
              >
                {step}
              </li>
            ))}
          </ol>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {(['html', 'css', 'js'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => handleDownload(FILES[key])}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-800 dark:text-slate-200 hover:border-sky-500 transition-colors cursor-pointer"
              >
                <span>standalone-html-css-js/{FILES[key].filename}</span>
                <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              </button>
            ))}
          </div>
        </aside>
      </div>
    </section>
  );
}
