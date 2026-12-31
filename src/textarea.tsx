"use client"

import * as React from "react"

import { cn } from "./cn"
import { useFieldControl } from "./field-context"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  const control = useFieldControl(props)
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "border-input placeholder:text-muted-foreground aria-invalid:ring-destructive/20 aria-invalid:border-destructive flex field-sizing-content min-h-16 w-full rounded-sm border bg-card px-2.5 py-2 text-base shadow-none transition-[color,box-shadow] outline-none focus-visible:ring-2 focus-visible:ring-ring/80 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      {...control}
    />
  )
}

export { Textarea }
