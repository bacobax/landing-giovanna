import * as React from "react"
import { cn } from "@/lib/utils"

const control =
  "w-full rounded-[14px] border border-line-strong bg-paper px-4 text-base text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none disabled:opacity-60 sm:text-[15px] aria-invalid:border-danger"

export function Field({
  label,
  hint,
  className,
  children,
}: {
  label: string
  hint?: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <label className={cn("flex flex-col gap-2 text-sm font-medium text-ink", className)}>
      {label}
      {children}
      {hint && <span className="text-xs font-normal text-ink-muted">{hint}</span>}
    </label>
  )
}

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(control, "h-12", className)} {...props} />
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(control, "resize-y py-3", className)} {...props} />
}
