import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-14 w-full rounded-[22px] border border-neutral-100 bg-white/60 backdrop-blur-md px-5 py-3 text-base font-medium transition-all duration-300 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/5 focus-visible:border-orange-500/50 disabled:cursor-not-allowed disabled:opacity-50 shadow-sm",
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