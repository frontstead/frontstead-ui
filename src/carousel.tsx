"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { cn } from "./cn"

type CarouselProps = Omit<React.ComponentProps<"div">, "aria-label"> & {
  /** Names the carousel for screen readers. */
  label: string
  previousLabel?: string
  nextLabel?: string
  /** Set the slide width here to change how many show at once. */
  slideClassName?: string
}

/**
 * A row that scrolls sideways, one child per slide. The buttons move by a full
 * view and hide when every slide already fits. Nothing moves on its own.
 */
function Carousel({
  label,
  previousLabel = "Previous",
  nextLabel = "Next",
  className,
  slideClassName,
  children,
  ...props
}: CarouselProps) {
  const track = React.useRef<HTMLUListElement>(null)
  const [atStart, setAtStart] = React.useState(true)
  const [atEnd, setAtEnd] = React.useState(true)
  const slides = React.Children.toArray(children)
  const count = slides.length

  const update = React.useCallback(() => {
    const el = track.current
    if (!el) return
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

  function page(direction: 1 | -1) {
    const el = track.current
    if (!el) return
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ left: direction * el.clientWidth, behavior: reduce ? "auto" : "smooth" })
  }

  return (
    <div
      data-slot="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("flex flex-col gap-3", className)}
      {...props}
    >
      {atStart && atEnd ? null : (
        <div className="flex justify-end gap-2">
          <CarouselButton label={previousLabel} disabled={atStart} onClick={() => page(-1)}>
            <ChevronLeftIcon aria-hidden="true" className="size-4" />
          </CarouselButton>
          <CarouselButton label={nextLabel} disabled={atEnd} onClick={() => page(1)}>
            <ChevronRightIcon aria-hidden="true" className="size-4" />
          </CarouselButton>
        </div>
      )}
      <ul
        ref={track}
        onScroll={update}
        className="-m-1 flex snap-x snap-mandatory scroll-px-1 gap-4 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li
            key={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className={cn(
              "flex w-[92%] shrink-0 snap-start flex-col md:w-[calc((100%-1rem)/2)] xl:w-[calc((100%-2rem)/3)] *:flex-1",
              slideClassName
            )}
          >
            {slide}
          </li>
        ))}
      </ul>
    </div>
  )
}

function CarouselButton({
  label,
  ...props
}: Omit<React.ComponentProps<"button">, "aria-label"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-9 items-center justify-center rounded-md border border-border bg-card text-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:border-border"
      {...props}
    />
  )
}

export { Carousel }
export type { CarouselProps }
