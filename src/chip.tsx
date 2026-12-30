"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "./cn"

const chipVariants = cva(
  "inline-flex w-fit max-w-full items-center gap-1 rounded border py-0.5 pl-2 pr-1 text-xs font-medium [&>svg]:size-3 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-border bg-accent text-accent-foreground",
        warning: "border-warning bg-warning/15 text-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

type ChipProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof chipVariants> & {
    label: string
    onRemove: () => void
    /** The remove button's accessible name. */
    removeLabel?: string
    /** Decorative, shown before the label. */
    icon?: React.ReactNode
  }

/** A chosen value with a button that removes it. */
function Chip({
  label,
  onRemove,
  removeLabel = `Remove ${label}`,
  icon,
  variant = "default",
  className,
  ...props
}: ChipProps) {
  return (
    <span
      data-slot="chip"
      data-variant={variant}
      className={cn(chipVariants({ variant }), className)}
      {...props}
    >
      {icon}
      <span className="truncate">{label}</span>
      <button
        type="button"
        aria-label={removeLabel}
        onClick={onRemove}
        className="shrink-0 rounded-sm p-0.5 transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <XIcon aria-hidden="true" className="size-3" />
      </button>
    </span>
  )
}

export { Chip, chipVariants }
export type { ChipProps }
