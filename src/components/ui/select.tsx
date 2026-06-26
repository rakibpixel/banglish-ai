import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export function Select({ className, children, ...props }: SelectProps) {
  return (
    <div className="relative inline-flex items-center w-full">
      <select
        className={cn(
          "w-full appearance-none rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white/50 dark:bg-zinc-900/50 backdrop-blur-md px-3.5 py-2 pr-10 text-sm font-semibold text-zinc-950 dark:text-zinc-50 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 hover:bg-white dark:hover:bg-zinc-900 cursor-pointer disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="absolute right-3.5 h-4 w-4 text-zinc-400 dark:text-zinc-500 pointer-events-none" />
    </div>
  );
}
