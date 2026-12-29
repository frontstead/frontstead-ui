import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "./cn"

const listingBadgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center rounded-sm border px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider",
  {
    variants: {
      variant: {
        primary: "border-primary bg-primary text-primary-foreground",
        soft: "border-primary/40 bg-primary/10 text-primary",
        outline: "border-foreground bg-background text-foreground",
        warning: "border-transparent bg-warning text-warning-foreground",
        neutral: "border-transparent bg-muted-foreground text-background",
      },
    },
    defaultVariants: { variant: "primary" },
  }
)

type ListingBadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof listingBadgeVariants>

/** Every variant but `soft` is filled, so it stays readable on a photo. */
function ListingBadge({ className, variant = "primary", ...props }: ListingBadgeProps) {
  return (
    <span
      data-slot="listing-badge"
      data-variant={variant}
      className={cn(listingBadgeVariants({ variant }), className)}
      {...props}
    />
  )
}

const LISTING_STATUSES = {
  active: { label: "Active", variant: "primary" },
  "coming-soon": { label: "Coming soon", variant: "primary" },
  pending: { label: "Pending", variant: "warning" },
  sold: { label: "Sold", variant: "neutral" },
  withdrawn: { label: "Withdrawn", variant: "neutral" },
  expired: { label: "Expired", variant: "neutral" },
} as const

type ListingStatus = keyof typeof LISTING_STATUSES

type ListingStatusBadgeProps = Omit<ListingBadgeProps, "variant"> & {
  status: ListingStatus
}

/** `children` replaces the default English label. */
function ListingStatusBadge({ status, children, ...props }: ListingStatusBadgeProps) {
  const { label, variant } = LISTING_STATUSES[status]
  return (
    <ListingBadge data-status={status} variant={variant} {...props}>
      {children ?? label}
    </ListingBadge>
  )
}

/** A strip across the bottom of a photo. Its container must be `relative`. */
function ListingPhotoLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      data-slot="listing-photo-label"
      className="pointer-events-none absolute inset-x-0 bottom-0 bg-foreground/75 px-3 py-1 text-center text-xs font-semibold uppercase tracking-widest text-background"
    >
      {children}
    </span>
  )
}

export { ListingBadge, ListingPhotoLabel, ListingStatusBadge, listingBadgeVariants }
export type { ListingBadgeProps, ListingStatus, ListingStatusBadgeProps }
