import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-13 w-full rounded-2xl border border-neutral-100 bg-neutral-50 px-5 py-3 text-base font-medium transition-all duration-300 placeholder:text-neutral-300 focus:bg-white focus:border-primary/20 outline-none ring-0 focus:ring-0 focus-visible:ring-0 shadow-none disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
