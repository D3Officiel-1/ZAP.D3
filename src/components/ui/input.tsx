import * as React from "react"
import { cn } from "@/lib/utils"

/* =========================================================
   INPUT — iOS 27
   Fond teinté, halo bleu au focus, état d'erreur discret.
   ========================================================= */

export interface InputProps extends React.ComponentProps<"input"> {
  /** Met le champ en erreur (bord et halo rouges). */
  invalid?: boolean
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, invalid, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={invalid || undefined}
        className={cn(
          "flex h-[50px] w-full appearance-none rounded-[14px] border-[1.5px] border-transparent",
          "bg-[var(--fill-secondary)] px-4 text-[17px] tracking-[-0.01em] text-foreground caret-primary",
          "outline-none transition-[background-color,border-color,box-shadow] duration-200",
          "placeholder:text-muted-foreground/60",
          "focus:border-primary focus:bg-card focus:shadow-[0_0_0_4px_hsl(var(--primary)/0.15)]",
          "aria-[invalid=true]:border-destructive aria-[invalid=true]:focus:shadow-[0_0_0_4px_hsl(var(--destructive)/0.15)]",
          "disabled:cursor-not-allowed disabled:opacity-40",
          className
        )}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
