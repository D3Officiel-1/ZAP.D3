import * as React from "react"
import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-13 w-full rounded-[16px] border border-neutral-100 bg-neutral-50 px-4 py-3 text-[17px] font-medium transition-all duration-300 placeholder:text-neutral-300 focus:bg-white focus:border-primary/30 outline-none ring-0 focus:ring-0 focus-visible:ring-0 shadow-none disabled:cursor-not-allowed disabled:opacity-40 appearance-none",
          className
        )}
        ref={ref}
        autoComplete="off"
        autoCorrect="off"
        spellCheck="false"
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
