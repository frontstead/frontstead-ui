"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "./cn"
import { ListingPhotoLabel } from "./listing-badge"
import { Photo, PhotoSkeleton } from "./photo"
import { useHydrated } from "./use-hydrated"

type PhotoGalleryImage = {
  url: string
  alt: string
  /** A small copy, shown until the first photo has loaded. Best is one the browser already has, such as a card's. */
  previewUrl?: string
}

/** Something other than a photo to choose in the gallery, such as a map. */
type PhotoGalleryPanel = {
  id: string
  label: string
  icon?: React.ReactNode
  /** Rendered only while the panel is chosen. It keeps its own touches and keys. */
  content: React.ReactNode
}

type PhotoGalleryProps = Omit<React.ComponentProps<"section">, "children"> & {
  images: PhotoGalleryImage[]
  /** Come after the last photo. Their buttons stay in view beside the thumbnails. */
  panels?: PhotoGalleryPanel[]
  label?: string
  /** A strip across each photo, such as "Example photo". */
  photoLabel?: React.ReactNode
}

const SWIPE_PX = 40
const FRAME_RATIO = 4 / 3
const FADE_MS = 200

/**
 * One photo at a time, always shown whole, for any set of photos: a home, a golf
 * course, an article. The photo on screen stays until the next one has loaded,
 * then they cross-fade. Once a photo loads, its box takes the photo's own shape,
 * so `photoLabel` sits on the photo and not on the bands beside it.
 */
function PhotoGallery({
  images,
  panels = [],
  label = "Photos",
  photoLabel,
  className,
  ...props
}: PhotoGalleryProps) {
  const [selected, setSelected] = React.useState(0)
  const [ratios, setRatios] = React.useState<Record<string, number>>({})
  const [ready, setReady] = React.useState<Record<string, true>>({})
  const [leaving, setLeaving] = React.useState<PhotoGalleryImage | null>(() => {
    const preview = images[0]?.previewUrl
    return preview ? { url: preview, alt: "" } : null
  })
  const hydrated = useHydrated()
  const touchStart = React.useRef<number | null>(null)
  const photos = images.length
  const count = photos + panels.length
  const index = Math.max(Math.min(selected, count - 1), 0)
  const photo = index < photos ? images[index] : undefined
  const photoReady = photo !== undefined && ready[photo.url] === true
  const nextUrl = photos > 1 ? images[(index + 1) % photos].url : undefined
  const previousUrl = photos > 1 ? images[(index - 1 + photos) % photos].url : undefined

  React.useEffect(() => {
    if (!photoReady) return
    for (const url of [nextUrl, previousUrl]) if (url) new Image().src = url
  }, [photoReady, nextUrl, previousUrl])

  React.useEffect(() => {
    if (!photoReady || !leaving) return
    const timer = setTimeout(() => setLeaving(null), FADE_MS)
    return () => clearTimeout(timer)
  }, [photoReady, leaving])

  if (count === 0) return null

  const panel = photo ? undefined : panels[index - photos]
  const many = count > 1

  function settle(img: HTMLImageElement | null) {
    const url = img?.getAttribute("src")
    if (!img || !url) return
    if (!ready[url]) setReady((known) => ({ ...known, [url]: true }))
    if (!img.naturalWidth || !img.naturalHeight || ratios[url] !== undefined) return
    setRatios((known) => ({ ...known, [url]: img.naturalWidth / img.naturalHeight }))
  }

  function show(next: number) {
    const target = (next + count) % count
    if (target === index) return
    if (target >= photos) setLeaving(null)
    else if (photo && photoReady) setLeaving(photo)
    setSelected(target)
  }

  function arrowLabel(target: number) {
    const at = (target + count) % count
    if (at >= photos) return panels[at - photos].label
    return target === index + 1 ? "Next photo" : "Previous photo"
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    props.onKeyDown?.(event)
    if (!many || event.defaultPrevented || inPanel(event.target)) return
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
      data-slot="photo-gallery"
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
          touchStart.current = inPanel(event.target) ? null : (event.touches[0]?.clientX ?? null)
        }}
        onTouchEnd={onTouchEnd}
      >
        {photo && !(leaving && ready[leaving.url]) ? <PhotoSkeleton done={photoReady} /> : null}
        {photo
          ? [leaving, photo].map((image) => {
              if (!image || (image === leaving && image.url === photo.url)) return null
              const current = image === photo
              const hidden = current ? hydrated && !photoReady : photoReady
              return (
                <div
                  key={image.url}
                  className={cn(
                    "absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200 motion-reduce:transition-none",
                    current && leaving && "starting:opacity-0",
                    hidden && "opacity-0"
                  )}
                  style={photoBox(ratios[image.url])}
                >
                  <img
                    src={image.url}
                    alt={current ? image.alt : ""}
                    className="h-full w-full object-contain"
                    aria-roledescription={current ? "slide" : undefined}
                    ref={(img) => {
                      if (img?.complete) settle(img)
                    }}
                    onLoad={(event) => settle(event.currentTarget)}
                    onError={(event) => settle(event.currentTarget)}
                  />
                  {photoLabel ? <ListingPhotoLabel>{photoLabel}</ListingPhotoLabel> : null}
                </div>
              )
            })
          : null}
        {photo && photos > 1 ? (
          <span
            aria-live="polite"
            className="absolute right-3 top-3 z-10 rounded-sm bg-foreground/75 px-2 py-0.5 font-mono text-xs text-background"
          >
            {index + 1} / {photos}
          </span>
        ) : null}
        {panel ? (
          <div
            key={panel.id}
            role="group"
            aria-roledescription="slide"
            aria-label={panel.label}
            data-gallery-panel=""
            className="absolute inset-0"
          >
            {panel.content}
          </div>
        ) : null}
        {many ? (
          <>
            <GalleryArrow label={arrowLabel(index - 1)} direction="previous" onClick={() => show(index - 1)} />
            <GalleryArrow label={arrowLabel(index + 1)} direction="next" onClick={() => show(index + 1)} />
          </>
        ) : null}
      </div>
      {many ? (
        <div className="flex items-stretch gap-2">
          {photos > 1 || panels.length === 0 ? (
            <ThumbnailStrip images={images} index={index} onSelect={show} />
          ) : photos === 1 ? (
            <Thumbnail image={images[0]} index={0} count={1} current={index === 0} onSelect={show} />
          ) : null}
          {panels.map((item, i) => (
            <button
              key={item.id}
              type="button"
              onClick={() => show(photos + i)}
              aria-current={item === panel ? "true" : undefined}
              className={cn(
                "flex h-16 w-16 shrink-0 flex-col items-center justify-center gap-1 rounded-sm border bg-card text-xs font-semibold text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4",
                item === panel ? "border-foreground" : "border-border hover:border-foreground/30"
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </section>
  )
}

function inPanel(target: EventTarget) {
  return target instanceof Element && target.closest("[data-gallery-panel]") !== null
}

function ThumbnailStrip({
  images,
  index,
  onSelect,
}: {
  images: PhotoGalleryImage[]
  index: number
  onSelect: (index: number) => void
}) {
  const track = React.useRef<HTMLUListElement>(null)
  // Where a smooth scroll is heading, so quick clicks don't measure from midway.
  const heading = React.useRef<number | null>(null)
  const [atStart, setAtStart] = React.useState(true)
  const [atEnd, setAtEnd] = React.useState(true)
  const count = images.length

  const update = React.useCallback(() => {
    const el = track.current
    if (!el) return
    if (heading.current !== null && Math.abs(el.scrollLeft - heading.current) <= 1) heading.current = null
    setAtStart(el.scrollLeft <= 1)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1)
  }, [])

  React.useEffect(() => {
    update()
    const el = track.current
    if (!el || typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [update, count])

  const slideTo = React.useCallback((el: HTMLElement, left: number) => {
    const target = Math.min(Math.max(left, 0), el.scrollWidth - el.clientWidth)
    if (Math.abs(target - el.scrollLeft) <= 1) return
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    heading.current = target
    el.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" })
  }, [])

  React.useEffect(() => {
    const el = track.current
    const item = el ? thumbnails(el)[index] : undefined
    if (!el || !item) return
    const from = heading.current ?? el.scrollLeft
    if (item.start < from - 1) slideTo(el, item.end - el.clientWidth)
    else if (item.end > from + el.clientWidth + 1) slideTo(el, item.start)
  }, [index, slideTo])

  function page(direction: 1 | -1) {
    const el = track.current
    if (!el) return
    const from = heading.current ?? el.scrollLeft
    if (direction === 1) {
      const cut = thumbnails(el).find((item) => item.end > from + el.clientWidth + 1)
      if (cut) slideTo(el, cut.start)
    } else {
      const cut = thumbnails(el).findLast((item) => item.start < from - 1)
      if (cut) slideTo(el, cut.end - el.clientWidth)
    }
  }

  function forgetHeading() {
    heading.current = null
  }

  const overflows = !(atStart && atEnd)
  return (
    <div className="flex min-w-0 flex-1 items-stretch gap-1">
      {overflows ? <StripButton direction="previous" disabled={atStart} onClick={() => page(-1)} /> : null}
      <ul
        ref={track}
        onScroll={update}
        onWheel={forgetHeading}
        onTouchStart={forgetHeading}
        aria-label="Choose a photo"
        className="flex min-w-0 flex-1 gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <li key={image.url} className="shrink-0">
            <Thumbnail image={image} index={i} count={count} current={i === index} onSelect={onSelect} />
          </li>
        ))}
      </ul>
      {overflows ? <StripButton direction="next" disabled={atEnd} onClick={() => page(1)} /> : null}
    </div>
  )
}

function thumbnails(track: HTMLElement) {
  return Array.from(track.children)
    .filter((item) => item instanceof HTMLElement)
    .map((item) => {
      const start = item.offsetLeft - track.offsetLeft
      return { start, end: start + item.offsetWidth }
    })
}

function Thumbnail({
  image,
  index,
  count,
  current,
  onSelect,
}: {
  image: PhotoGalleryImage
  index: number
  count: number
  current: boolean
  onSelect: (index: number) => void
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      aria-label={`Show photo ${index + 1} of ${count}`}
      aria-current={current ? "true" : undefined}
      className={cn(
        "block h-16 w-24 overflow-hidden rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        current ? "border-foreground" : "border-border opacity-70 hover:opacity-100"
      )}
    >
      <Photo src={image.url} loading="lazy" className="h-full w-full" />
    </button>
  )
}

function StripButton({
  direction,
  ...props
}: { direction: "previous" | "next" } & Pick<React.ComponentProps<"button">, "disabled" | "onClick">) {
  const next = direction === "next"
  const Icon = next ? ChevronRightIcon : ChevronLeftIcon
  return (
    <button
      type="button"
      aria-label={next ? "More photos" : "Earlier photos"}
      className="flex w-7 shrink-0 items-center justify-center rounded-sm border border-border bg-card text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:border-border"
      {...props}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  )
}

function photoBox(ratio: number | undefined): React.CSSProperties {
  if (!ratio) return { width: "100%", height: "100%" }
  return ratio >= FRAME_RATIO
    ? { width: "100%", height: `${(FRAME_RATIO / ratio) * 100}%` }
    : { width: `${(ratio / FRAME_RATIO) * 100}%`, height: "100%" }
}

function GalleryArrow({
  label,
  direction,
  onClick,
}: {
  label: string
  direction: "previous" | "next"
  onClick: () => void
}) {
  const next = direction === "next"
  const Icon = next ? ChevronRightIcon : ChevronLeftIcon
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "absolute top-1/2 z-10 flex size-9 -translate-y-1/2 items-center justify-center rounded-md border border-border bg-background/90 text-foreground transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        next ? "right-3" : "left-3"
      )}
    >
      <Icon aria-hidden="true" className="size-4" />
    </button>
  )
}

export { PhotoGallery }
export type { PhotoGalleryImage, PhotoGalleryPanel, PhotoGalleryProps }
