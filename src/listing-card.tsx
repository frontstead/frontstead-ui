import * as React from "react"

import { cn } from "./cn"
import { ListingPhotoLabel } from "./listing-badge"

type ListingCardProps = Omit<React.ComponentProps<"a">, "href" | "children"> & {
  href: string
  /** The link component, such as Next.js `Link`. Defaults to a plain `a`. */
  as?: React.ElementType
  address: string
  city?: string | null
  state?: string | null
  price?: number | null
  bedrooms?: number | null
  bathrooms?: number | null
  squareFeet?: number | null
  imageUrl?: string | null
  /** Defaults to the address. */
  imageAlt?: string
  /** A strip across the photo, such as "Example photo". */
  photoLabel?: React.ReactNode
  /** Badges at the top left of the photo. */
  badges?: React.ReactNode
  /** The status badge at the top right of the photo. */
  status?: React.ReactNode
  /** One line at the foot of the card, such as the neighborhood. */
  place?: React.ReactNode
  currency?: string
  locale?: string
}

/** The whole card is one link, so its slots must not hold links or buttons. */
function ListingCard({
  as: Comp = "a",
  className,
  address,
  city,
  state,
  price,
  bedrooms,
  bathrooms,
  squareFeet,
  imageUrl,
  imageAlt = address,
  photoLabel,
  badges,
  status,
  place,
  currency = "USD",
  locale = "en-US",
  ...props
}: ListingCardProps) {
  const facts = [
    bedrooms != null ? `${bedrooms} bd` : null,
    bathrooms != null ? `${bathrooms} ba` : null,
    squareFeet != null ? `${squareFeet.toLocaleString(locale)} sqft` : null,
  ].filter(Boolean)
  const region = [city, state].filter(Boolean).join(", ")

  return (
    <Comp
      data-slot="listing-card"
      className={cn(
        "flex flex-col overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-border bg-secondary/40">
        {imageUrl ? (
          <img src={imageUrl} alt={imageAlt} className="h-full w-full object-cover" />
        ) : null}
        {imageUrl && photoLabel ? <ListingPhotoLabel>{photoLabel}</ListingPhotoLabel> : null}
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="flex flex-wrap gap-1">{badges}</span>
          {status}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
          {price != null ? (
            <h3 className="text-xl font-black tracking-tight text-foreground xl:text-2xl">
              {new Intl.NumberFormat(locale, {
                style: "currency",
                currency,
                maximumFractionDigits: 0,
              }).format(price)}
            </h3>
          ) : null}
          {facts.length ? (
            <p className="whitespace-nowrap text-sm font-medium text-foreground">
              {facts.join(" · ")}
            </p>
          ) : null}
        </div>
        <p className="mt-1 text-[13px] leading-5 text-foreground xl:text-sm">
          {address}
          {region ? <span className="text-muted-foreground">, {region}</span> : null}
        </p>
        {place ? (
          <p className="mt-auto pt-3 text-xs text-muted-foreground">{place}</p>
        ) : null}
      </div>
    </Comp>
  )
}

/** Columns that fill the width available, never narrower than a readable card. */
function ListingGrid({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="listing-grid"
      className={cn(
        "grid gap-4 grid-cols-[repeat(auto-fill,minmax(min(100%,21rem),1fr))] xl:grid-cols-[repeat(auto-fill,minmax(22rem,1fr))]",
        className
      )}
      {...props}
    />
  )
}

export { ListingCard, ListingGrid }
export type { ListingCardProps }
