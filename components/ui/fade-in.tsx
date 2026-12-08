import { cn } from '@/lib/utils/cn'

// Content used to slide and fade in on scroll. The site now shows everything
// straight away (calmer, and nothing is hidden on slow phones). These wrappers
// stay so existing pages keep working; the animation props are ignored.

interface FadeInProps {
  children: React.ReactNode
  delay?: number
  duration?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  className?: string
}

export function FadeIn({ children, className }: FadeInProps) {
  return <div className={cn(className)}>{children}</div>
}

interface StaggerProps {
  children: React.ReactNode
  staggerDelay?: number
  className?: string
}

export function Stagger({ children, className }: StaggerProps) {
  return <div className={className}>{children}</div>
}
