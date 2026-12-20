import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { haptic } from "@/components/ios-ui"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[20px] text-[17px] font-semibold tracking-[-0.01em] ring-offset-background transition-all duration-300 active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:size-5 [&_svg]:shrink-0 relative overflow-hidden touch-manipulation",
  {
    variants: {
      variant: {
        default: "bg-primary text-white shadow-[0_10px_25px_-5px_rgba(22,143,255,0.4)] active:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground active:bg-destructive/90 shadow-lg shadow-destructive/20",
        outline: "border border-neutral-100 bg-white shadow-sm active:bg-neutral-50",
        secondary: "bg-neutral-100 text-neutral-900 active:bg-neutral-200",
        ghost: "active:bg-neutral-100",
        link: "text-primary underline-offset-4 active:underline",
        glass: "bg-white/70 backdrop-blur-xl border border-white/20 text-neutral-900 shadow-apple active:bg-white/90",
      },
      size: {
        default: "h-13 px-6 py-2.5",
        sm: "h-10 rounded-[15px] px-4 text-[15px]",
        lg: "h-14 rounded-[22px] px-10 text-[18px]",
        icon: "h-11 w-11 p-0 rounded-[16px]",
      },
    },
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
  hapticIntensity?: 'light' | 'medium' | 'heavy'
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, hapticIntensity = 'light', onClick, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      haptic(hapticIntensity);
      onClick?.(e);
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        onClick={handleClick}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2 w-full">{props.children}</span>
        {variant === "default" && (
          <span className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
