import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { haptic } from "@/components/ios-ui"

const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap",
    "rounded-full text-[17px] font-semibold tracking-[-0.01em] touch-manipulation",
    "transition-[transform,background-color,opacity] duration-150 ease-out",
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
    "[&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_0.5px_0_rgba(255,255,255,0.35)] active:opacity-85",
        tinted: "bg-primary/[0.12] text-primary active:bg-primary/20",
        secondary: "bg-[var(--fill)] text-foreground active:opacity-70",
        outline: "border border-border bg-card text-foreground active:bg-secondary",
        ghost: "text-foreground active:bg-[var(--fill)]",
        link: "text-primary active:opacity-50",
        glass: "liquid-glass text-foreground active:opacity-80",
        accent: "bg-accent text-accent-foreground active:opacity-85",
        destructive: "bg-destructive text-destructive-foreground active:opacity-85",
      },
      size: {
        default: "h-[50px] px-6",
        sm: "h-9 px-4 text-[15px]",
        lg: "h-[56px] px-8 text-[18px]",
        icon: "h-11 w-11 p-0",
      },
    },
    compoundVariants: [
      { variant: "link", class: "h-auto px-1 py-1" },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  hapticIntensity?: 'selection' | 'light' | 'medium' | 'heavy'
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      hapticIntensity = 'light',
      loading = false,
      disabled,
      onClick,
      children,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "button"

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (loading) {
        e.preventDefault()
        return
      }
      haptic(hapticIntensity)
      onClick?.(e)
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        onClick={handleClick as React.MouseEventHandler<HTMLElement>}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {loading && (
              <span
                aria-hidden
                className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
            )}
            {children}
          </>
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
