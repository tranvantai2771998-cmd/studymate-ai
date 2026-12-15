import React, { useState } from 'react';
import { NotebookPen, Copy, Check, ExternalLink } from 'lucide-react';
import { getNotebookUrl } from '../utils/notebookLM';

export interface NotebookLMHandoff {
  message: string;
  prompt: string;
}

/** Khung báo đã chuyển câu hỏi sang NotebookLM, kèm câu lệnh để chép lại khi cần. */
export const NotebookLMNotice: React.FC<{ handoff: NotebookLMHandoff; notebookUrl?: string }> = ({
  handoff,
  notebookUrl,
}) => {
  const [copied, setCopied] = useState(false);

  const copyAgain = async () => {
    try {
      await navigator.clipboard.writeText(handoff.prompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* người dùng tự bôi đen chép trong khung bên dưới */
    }
  };

  return (
    <div className="rounded-xl border border-teal-300 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 p-3 space-y-2">
      <p className="text-xs font-semibold text-teal-800 dark:text-teal-200 flex items-start gap-2">
        <NotebookPen className="w-4 h-4 shrink-0 mt-0.5" />
        <span>{handoff.message}</span>
      </p>
      <textarea
        readOnly
        rows={4}
        value={handoff.prompt}
        onFocus={(e) => e.currentTarget.select()}
        aria-label="Câu lệnh gửi NotebookLM"
        className="w-full text-[11px] font-mono rounded-lg border border-teal-200 dark:border-teal-900 bg-white dark:bg-slate-900 px-2 py-1.5 text-slate-700 dark:text-slate-200"
      />
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={copyAgain}
          className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-teal-300 dark:border-teal-800 text-teal-800 dark:text-teal-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Đã chép' : 'Chép lại câu lệnh'}
        </button>
        <a
          href={getNotebookUrl(notebookUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Mở NotebookLM
        </a>
      </div>
    </div>
  );
};
