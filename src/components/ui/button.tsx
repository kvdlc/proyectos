import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '~/lib/utils'

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-oro focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primario:
          'bg-oro text-verde shadow-lg shadow-oro/20 hover:bg-oro-claro hover:shadow-oro/30 active:translate-y-px',
        outlineOro: 'border border-oro/70 text-oro hover:bg-oro/10',
        outlineBlanco: 'border border-blanco/60 text-blanco hover:bg-blanco/10',
        blanco: 'bg-blanco text-verde hover:bg-arena',
        verde: 'bg-verde text-blanco hover:bg-verde-claro',
        wa: 'bg-wa text-blanco shadow-lg shadow-wa/25 hover:bg-wa/90',
        fantasma: 'text-oro hover:bg-oro/10',
      },
      size: {
        default: 'h-11 px-5',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-12 px-7 text-base',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'primario',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
