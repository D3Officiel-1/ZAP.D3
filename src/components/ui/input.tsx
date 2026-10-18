import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-13 w-full rounded-2xl border border-neutral-200/50 bg-white/50 backdrop-blur-md px-5 py-3 text-base font-medium transition-all duration-300 placeholder:text-neutral-400 focus:bg-white/80 outline-none ring-0 focus:ring-0 focus-visible:ring-0 border-none shadow-none disabled:cursor-not-allowed disabled:opacity-50",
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
