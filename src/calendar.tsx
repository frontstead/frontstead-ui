"use client"

import * as React from "react"
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from "lucide-react"
import { DayPicker, type DayButtonProps } from "react-day-picker"

import { cn } from "./cn"
import { buttonVariants } from "./button"

type CalendarProps = React.ComponentProps<typeof DayPicker>

const chevrons = {
  up: ChevronUp,
  down: ChevronDown,
  left: ChevronLeft,
  right: ChevronRight,
}

const navButton = cn(
  buttonVariants({ variant: "ghost" }),
  "size-(--cell-size) p-0 text-foreground select-none"
)

/** Cell size follows `--cell-size`, so callers can set it with a class such as `[--cell-size:2.5rem]`. */
function Calendar({
  className,
  classNames,
  components,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("w-fit p-3 [--cell-size:2rem]", className)}
      classNames={{
        months: "relative flex flex-col gap-4 md:flex-row",
        month: "flex w-full flex-col gap-4",
        nav: "pointer-events-none absolute inset-x-0 top-0 flex w-full items-center justify-between *:pointer-events-auto",
        button_previous: navButton,
        button_next: navButton,
        month_caption:
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
        caption_label: "text-sm font-medium select-none",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday:
          "min-w-(--cell-size) flex-1 text-[0.8rem] font-normal text-muted-foreground select-none",
        week: "mt-2 flex w-full",
        day: "relative flex-1 p-0 text-center select-none",
        range_start: "rounded-l-md bg-accent",
        range_middle: "bg-accent",
        range_end: "rounded-r-md bg-accent",
        today:
          "rounded-md bg-accent [&:not([data-selected])]:text-accent-foreground data-[selected]:rounded-none",
        outside: "text-muted-foreground",
        disabled: "text-muted-foreground opacity-50",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation = "left", className: chevronClassName }) => {
          const Icon = chevrons[orientation]
          return <Icon aria-hidden="true" className={cn("size-4", chevronClassName)} />
        },
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({ className, day: _day, modifiers, ...props }: DayButtonProps) {
  const ref = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const inRangeMiddle = modifiers.range_middle
  const filled = modifiers.selected && !inRangeMiddle

  return (
    <button
      ref={ref}
      className={cn(
        buttonVariants({ variant: "ghost" }),
        "aspect-square h-auto w-full min-w-(--cell-size) rounded-md p-0 text-sm leading-none font-normal text-inherit focus-visible:relative focus-visible:z-10",
        filled &&
          "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground",
        inRangeMiddle && "rounded-none text-accent-foreground",
        className
      )}
      {...props}
    />
  )
}

Calendar.displayName = "Calendar"

export { Calendar }
export type { CalendarProps }
