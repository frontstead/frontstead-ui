"use client"

import * as React from "react"

import { cn } from "./cn"
import { useHydrated } from "./use-hydrated"

type PhotoProps = Omit<React.ComponentProps<"img">, "ref" | "children"> & {
  /** The frame's shape, such as "4/3". Leave it out to size the frame with `className`. */
  ratio?: string
  /** "contain" shows the whole photo, for photos that must not be cropped. */
  fit?: "cover" | "contain"
  /** Styles the frame. */
  className?: string
  /** Drawn over the photo, such as a badge or a credit. */
  children?: React.ReactNode
}

/**
 * Any photo: a card, an article, a course page. Its frame holds the space and
 * pulses until the photo has loaded, then the photo fades in whole. A photo that
 * fails ends the pulse. The server's HTML never hides the photo, so it also
 * appears without JavaScript. Built from spans, so it fits in links, buttons and
 * the paragraphs that Markdown wraps around images.
 */
function Photo({
  src,
  ratio,
  fit = "cover",
  className,
  style,
  children,
  onLoad,
  onError,
  alt = "",
  ...props
}: PhotoProps) {
  const [settled, setSettled] = React.useState<PhotoProps["src"]>(undefined)
  const hydrated = useHydrated()
  const loading = Boolean(src) && settled !== src

  const check = React.useCallback(
    (img: HTMLImageElement | null) => {
      if (img?.complete) setSettled(src)
    },
    [src]
  )

  return (
    <span
      data-slot="photo"
      data-photo={loading ? "loading" : undefined}
      className={cn("relative block overflow-hidden bg-secondary/40", className)}
      style={{ aspectRatio: ratio, ...style }}
    >
      {src ? <PhotoSkeleton done={!loading} /> : null}
      {src ? (
        <img
          {...props}
          ref={check}
          src={src}
          alt={alt}
          onLoad={(event) => {
            setSettled(src)
            onLoad?.(event)
          }}
          onError={(event) => {
            setSettled(src)
            onError?.(event)
          }}
          className={cn(
            "relative h-full w-full transition-opacity duration-200 motion-reduce:transition-none",
            fit === "cover" ? "object-cover" : "object-contain",
            loading && hydrated && "opacity-0"
          )}
        />
      ) : null}
      {children}
    </span>
  )
}

/** Fills the nearest positioned box. Once `done`, it stays just long enough for what loaded to fade in over it. */
function PhotoSkeleton({ done = false }: { done?: boolean }) {
  return (
    <span
      aria-hidden="true"
      data-slot="photo-skeleton"
      data-done={done || undefined}
      className={cn("absolute inset-0", done && "opacity-0 transition-opacity delay-200 duration-0")}
    >
      <span
        className={cn(
          "block h-full w-full bg-muted-foreground/20",
          !done && "animate-pulse motion-reduce:animate-none"
        )}
      />
    </span>
  )
}

export { Photo, PhotoSkeleton }
export type { PhotoProps }
