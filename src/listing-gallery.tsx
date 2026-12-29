"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "./cn"
import { ListingPhotoLabel } from "./listing-badge"

type ListingGalleryImage = { url: string; alt: string }

type ListingGalleryProps = Omit<React.ComponentProps<"section">, "children"> & {
  images: ListingGalleryImage[]
  label?: string
  /** A strip across each photo, such as "Example photo". */
  photoLabel?: React.ReactNode
}

const SWIPE_PX = 40
const FRAME_RATIO = 4 / 3

/**
 * One photo at a time, always shown whole: MLS rules forbid cropping out
 * disclosures printed on a photo. Once a photo loads, its box takes the photo's
 * own shape, so `photoLabel` sits on the photo and not on the bands beside it.
 */
function ListingGallery({
  images,
  label = "Listing photos",
  photoLabel,
  className,
  ...props
}: ListingGalleryProps) {
  const [selected, setSelected] = React.useState(0)
  const [ratios, setRatios] = React.useState<Record<string, number>>({})
  const touchStart = React.useRef<number | null>(null)
  const count = images.length
  if (count === 0) return null

  const index = Math.min(selected, count - 1)
  const current = images[index]
  const many = count > 1

  function measure(img: HTMLImageElement | null) {
    if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) return
    const url = img.getAttribute("src")
    if (!url || ratios[url] !== undefined) return
    setRatios((known) => ({ ...known, [url]: img.naturalWidth / img.naturalHeight }))
  }

  function show(next: number) {
    setSelected((next + count) % count)
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    props.onKeyDown?.(event)
    if (!many || event.defaultPrevented) return
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    event.preventDefault()
    show(index + (event.key === "ArrowRight" ? 1 : -1))
  }

  function onTouchEnd(event: React.TouchEvent<HTMLElement>) {
    const start = touchStart.current
    touchStart.current = null
    const end = event.changedTouches[0]?.clientX
    if (!many || start == null || end == null) return
    const distance = end - start
    if (Math.abs(distance) >= SWIPE_PX) show(index + (distance < 0 ? 1 : -1))
  }

  return (
    <section
      data-slot="listing-gallery"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={many ? 0 : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      {...props}
      onKeyDown={onKeyDown}
    >
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-md border border-border bg-secondary/40"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null
        }}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={photoBox(ratios[current.url])}
        >
          <img
            key={current.url}
            src={current.url}
            alt={current.alt}
            className="h-full w-full object-contain"
            aria-roledescription="slide"
            ref={measure}
            onLoad={(event) => measure(event.currentTarget)}
          />
          {photoLabel ? <ListingPhotoLabel>{photoLabel}</ListingPhotoLabel> : null}
          {many ? (
            <span
              aria-live="polite"
              className="absolute right-3 top-3 rounded-sm bg-foreground/75 px-2 py-0.5 font-mono text-xs text-background"
            >
              {index + 1} / {count}
            </span>
          ) : null}
        </div>
        {many ? (
          <>
            <GalleryArrow direction="previous" onClick={() => show(index - 1)} />
            <GalleryArrow direction="next" onClick={() => show(index + 1)} />
          </>
        ) : null}
      </div>
      {many ? (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Choose a photo">
          {images.map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => show(i)}
                aria-label={`Show photo ${i + 1} of ${count}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  "block h-16 w-24 overflow-hidden rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  i === index
                    ? "border-foreground"
                    : "border-border opacity-70 hover:opacity-100"
                )}
              >
                <img src={image.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}

function photoBox(ratio: number | undefined): React.CSSProperties {
  if (!ratio) return { width: "100%", height: "100%" }
  return ratio >= FRAME_RATIO
    ? { width: "100%", height: `${(FRAME_RATIO / ratio) * 100}%` }
    : { width: `${(ratio / FRAME_RATIO) * 100}%`, height: "100%" }
}

function GalleryArrow({
  direction,
  onClick,
}: {
  direction: "previous" | "next"
  onClick: () => void
}) {
  const next = direction === "next"
  const Icon = next ? ChevronRightIcon : ChevronLeftIcon
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={next ? "Next photo" : "Previous photo"}
      className={cn(
        "absolute top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-md border border-border bg-background/90 text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        next ? "right-3" : "left-3"
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  )
}

export { ListingGallery }
export type { ListingGalleryImage, ListingGalleryProps }
