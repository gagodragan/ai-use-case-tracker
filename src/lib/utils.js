import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// shadcn-style helper: join class names and let later Tailwind classes win.
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
