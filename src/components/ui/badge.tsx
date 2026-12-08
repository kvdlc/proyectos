import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '~/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        oro: 'border-oro/50 bg-oro/10 text-oro',
        verde: 'border-verde/20 bg-verde text-blanco',
        arena: 'border-arena/50 bg-arena text-verde',
        outline: 'border-verde/30 text-verde',
        blanco: 'border-blanco/40 bg-blanco/10 text-blanco',
        vendido: 'border-vendido-oscuro/40 bg-vendido text-blanco',
        reservado: 'border-reservado/40 bg-reservado text-verde',
      },
    },
    defaultVariants: {
      variant: 'oro',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
