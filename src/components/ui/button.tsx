import React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export function Button({
  className,
  variant = 'primary',
  size = 'md',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        // Base styles with smooth Apple transitions and active scaling
        "inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 active:scale-[0.97] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100 cursor-pointer focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500/50",
        
        // Variants
        {
          // Premium violet-to-indigo gradient with soft shadow
          "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-lg shadow-indigo-500/10 hover:shadow-indigo-500/20 dark:shadow-indigo-900/10 dark:hover:shadow-indigo-900/20 border border-indigo-600/20":
            variant === 'primary',
            
          // Glass secondary button
          "bg-zinc-100 hover:bg-zinc-200/80 dark:bg-zinc-800/80 dark:hover:bg-zinc-700/80 text-zinc-900 dark:text-zinc-50 border border-zinc-200/30 dark:border-zinc-700/30":
            variant === 'secondary',
            
          // Pure outline button
          "bg-transparent border border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/50 text-zinc-700 dark:text-zinc-300":
            variant === 'outline',
            
          // Clean borderless button
          "bg-transparent hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200":
            variant === 'ghost',
            
          // Danger red button
          "bg-red-500 hover:bg-red-600 text-white shadow-lg shadow-red-500/10":
            variant === 'danger',
        },
        
        // Sizes
        {
          "px-3 py-1.5 text-xs font-semibold rounded-lg": size === 'sm',
          "px-4 py-2 text-sm font-semibold": size === 'md',
          "px-5 py-2.5 text-base font-semibold rounded-2xl": size === 'lg',
          "h-9 w-9 rounded-xl": size === 'icon',
        },
        className
      )}
      {...props}
    />
  );
}
