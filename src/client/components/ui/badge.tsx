import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default:     'bg-gold-100 text-gold-700 border border-gold-300',
        success:     'bg-green-100 text-green-700 border border-green-300',
        destructive: 'bg-red-100 text-red-700 border border-red-300',
        outline:     'border border-slate-300 text-slate-600',
        navy:        'bg-navy-900 text-white',
        blue:        'bg-blue-100 text-blue-700 border border-blue-300',
      },
    },
    defaultVariants: { variant: 'default' },
  }
)

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}
export { Badge, badgeVariants }
