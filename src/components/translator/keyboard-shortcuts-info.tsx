import React from 'react';
import { Keyboard } from 'lucide-react';

export function KeyboardShortcutsInfo() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-50/50 dark:bg-zinc-900/50 border border-zinc-200/50 dark:border-zinc-800/50 px-4 py-2.5 rounded-2xl w-full justify-between">
      <div className="flex items-center gap-2">
        <Keyboard className="h-4 w-4 text-indigo-500" />
        <span className="font-medium text-zinc-500 dark:text-zinc-400">Keyboard Shortcuts:</span>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md font-mono text-[10px]">Ctrl</kbd>
          <span>+</span>
          <kbd className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md font-mono text-[10px]">Enter</kbd>
          <span className="ml-1 text-zinc-500 dark:text-zinc-400">Translate</span>
        </div>
        <div className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md font-mono text-[10px]">Ctrl</kbd>
          <span>+</span>
          <kbd className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md font-mono text-[10px]">Shift</kbd>
          <span>+</span>
          <kbd className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md font-mono text-[10px]">C</kbd>
          <span className="ml-1 text-zinc-500 dark:text-zinc-400">Copy</span>
        </div>
        <div className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 rounded-md font-mono text-[10px]">Esc</kbd>
          <span className="ml-1 text-zinc-500 dark:text-zinc-400">Clear</span>
        </div>
      </div>
    </div>
  );
}
