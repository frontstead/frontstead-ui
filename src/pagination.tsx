import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "./button"
import { cn } from "./cn"

type PaginationProps = Omit<React.ComponentProps<"nav">, "children"> & {
  /** Counted from 1. */
  page: number
  totalPages: number
  /** Names the navigation for screen readers. */
  label?: string
  previousLabel?: React.ReactNode
  nextLabel?: React.ReactNode
  /** Replaces "Page 2 of 9". */
  children?: React.ReactNode
} & (
    | {
        /** Renders links, so pages can be shared, crawled and opened in a tab. */
        getHref: (page: number) => string
        /** The link component, such as Next.js `Link`. Defaults to a plain `a`. */
        as?: React.ElementType
        onPageChange?: never
      }
    | { onPageChange: (page: number) => void; getHref?: never; as?: never }
  )

/** Previous, the current page, and Next. Renders nothing for a single page. */
function Pagination({
  page,
  totalPages,
  getHref,
  as: Link = "a",
  onPageChange,
  label = "Pagination",
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
  children,
  ...props
}: PaginationProps) {
  if (totalPages <= 1) return null

  function step(target: number, rel: "prev" | "next", content: React.ReactNode) {
    const available = target >= 1 && target <= totalPages

    if (getHref && available) {
      return (
        <Button asChild variant="outline" size="sm">
          <Link href={getHref(target)} rel={rel}>
            {content}
          </Link>
        </Button>
      )
    }

    // A disabled button drops keyboard focus, so a button that reaches the last
    // page stays focusable and does nothing.
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={!onPageChange}
        aria-disabled={!available || undefined}
        onClick={available ? () => onPageChange?.(target) : undefined}
      >
        {content}
      </Button>
    )
  }

  return (
    <nav
      data-slot="pagination"
      aria-label={label}
      className={cn("flex items-center justify-between gap-3", className)}
      {...props}
    >
      {step(
        Math.min(page - 1, totalPages),
        "prev",
        <>
          <ChevronLeftIcon aria-hidden="true" />
          {previousLabel}
        </>
      )}
      <span aria-live="polite" className="text-center text-sm tabular-nums text-muted-foreground">
        {children ?? `Page ${page} of ${totalPages}`}
      </span>
      {step(
        page + 1,
        "next",
        <>
          {nextLabel}
          <ChevronRightIcon aria-hidden="true" />
        </>
      )}
    </nav>
  )
}

export { Pagination }
export type { PaginationProps }
