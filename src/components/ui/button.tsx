import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[20px] text-sm font-semibold tracking-tight ring-offset-background transition-all duration-300 active:scale-[0.94] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 relative overflow-hidden",
  {
    variants: {
      variant: {
        default: "bg-orange-500 text-white shadow-[0_8px_25px_rgba(255,149,0,0.2)] active:bg-orange-600",
        destructive: "bg-destructive text-destructive-foreground active:bg-destructive/90",
        outline: "border border-neutral-200 bg-white/50 backdrop-blur-md active:bg-neutral-50",
        secondary: "bg-neutral-100 text-neutral-900 active:bg-neutral-200",
        ghost: "active:bg-neutral-100",
        link: "text-orange-500 underline-offset-4 active:underline",
        glass: "bg-white/20 backdrop-blur-2xl border border-white/40 text-neutral-900 shadow-xl active:bg-white/30",
      },
      size: {
        default: "h-13 px-6 py-2",
        sm: "h-10 rounded-[15px] px-3",
        lg: "h-14 rounded-[22px] px-8 text-base",
        icon: "h-12 w-12",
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
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        <span className="relative z-10 flex items-center gap-2">{props.children}</span>
        {variant === "default" && (
          <span className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
