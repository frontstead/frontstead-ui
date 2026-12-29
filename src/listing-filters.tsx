"use client"

import * as React from "react"
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import { Button } from "./button"
import { cn } from "./cn"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./command"
import { Input } from "./input"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select"

const labelClass = "text-xs font-semibold uppercase tracking-widest text-muted-foreground"

type ListingFiltersProps = React.ComponentPropsWithoutRef<"form"> & {
  search: string
  onSearchChange: (search: string) => void
  searchName?: string
  searchLabel?: string
  searchPlaceholder?: string
  title?: string
  /** How many filters are set, shown on the button that opens them on a phone. */
  selectedCount?: number
  /** Leave out when nothing is filtered, so there is nothing to clear. */
  onClear?: () => void
  clearLabel?: string
  busy?: boolean
  busyLabel?: string
  resultsLabel?: string
}

/**
 * A search box with a panel of filters: always open from the `lg` breakpoint,
 * folded behind a button below it. The caller owns the values, the URL and when
 * to search. Compose the panel from FilterSelect, FilterRange and
 * FilterMultiSelect.
 */
function ListingFilters({
  search,
  onSearchChange,
  searchName = "q",
  searchLabel = "Search",
  searchPlaceholder,
  title = "Filters",
  selectedCount = 0,
  onClear,
  clearLabel = "Clear all",
  busy = false,
  busyLabel = "Updating…",
  resultsLabel = "Show results",
  className,
  children,
  ...props
}: ListingFiltersProps) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const form = React.useRef<HTMLFormElement>(null)
  const toggle = React.useRef<HTMLButtonElement>(null)

  function showResults() {
    setOpen(false)
    toggle.current?.focus({ preventScroll: true })
    form.current?.scrollIntoView({ block: "start" })
  }

  return (
    <form
      data-slot="listing-filters"
      aria-labelledby={`${id}-title`}
      aria-busy={busy}
      className={cn(
        "relative flex flex-col gap-4 rounded-md border border-border bg-card p-4",
        className
      )}
      {...props}
      ref={form}
    >
      <div className="absolute right-4 top-4 flex items-baseline justify-between gap-2 lg:static">
        <h2 id={`${id}-title`} className="hidden text-sm font-semibold text-foreground lg:block">
          {title}
        </h2>
        <div className="flex items-baseline gap-3">
          <span aria-live="polite" className="text-xs text-muted-foreground">
            {busy ? busyLabel : ""}
          </span>
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-sm text-xs font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {clearLabel}
            </button>
          ) : null}
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-search`} className={labelClass}>
          {searchLabel}
        </label>
        <div className="mt-1.5 flex gap-2">
          <Input
            id={`${id}-search`}
            name={searchName}
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            className="min-w-0 flex-1"
          />
          <Button
            ref={toggle}
            type="button"
            variant="outline"
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            aria-label={selectedCount > 0 ? `${title}, ${selectedCount} selected` : undefined}
            onClick={() => setOpen(!open)}
            className="shrink-0 lg:hidden"
          >
            <SlidersHorizontalIcon aria-hidden="true" />
            {title}
            {selectedCount > 0 ? (
              <span className="font-mono text-xs tabular-nums">{selectedCount}</span>
            ) : null}
          </Button>
        </div>
      </div>

      <div id={`${id}-panel`} className={cn("flex-col gap-4 lg:flex", open ? "flex" : "hidden")}>
        {children}
        <Button type="button" onClick={showResults} className="lg:hidden">
          {resultsLabel}
        </Button>
      </div>
    </form>
  )
}

type FilterOption = { value: string; label: string }

type FilterSelectProps = {
  label: string
  options: FilterOption[]
  /** An empty string means no choice, shown as `anyLabel`. */
  value: string
  onValueChange: (value: string) => void
  anyLabel?: string
  className?: string
}

// Radix Select does not accept an empty string as an item's value.
const ANY = "__any__"

function FilterSelect({
  label,
  options,
  value,
  onValueChange,
  anyLabel = "Any",
  className,
}: FilterSelectProps) {
  const id = React.useId()
  return (
    <div data-slot="filter-select" className={cn("min-w-0", className)}>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <Select
        value={value || ANY}
        onValueChange={(next) => onValueChange(next === ANY ? "" : next)}
      >
        <SelectTrigger id={id} size="sm" className="mt-1.5 w-full bg-card shadow-none">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={ANY}>{anyLabel}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

type FilterRangeValue = { min?: number; max?: number }

type FilterRangeProps = {
  minLabel: string
  maxLabel: string
  /** The amounts to offer, lowest first. A chosen amount is offered too. */
  steps: number[]
  value: FilterRangeValue
  onValueChange: (value: FilterRangeValue) => void
  format?: (amount: number) => string
  noMinLabel?: string
  noMaxLabel?: string
  className?: string
}

/** Each end offers only amounts that leave a range: no min at or above the max. */
function FilterRange({
  minLabel,
  maxLabel,
  steps,
  value,
  onValueChange,
  format = String,
  noMinLabel = "No min",
  noMaxLabel = "No max",
  className,
}: FilterRangeProps) {
  const { min, max } = value
  const chosen = [min, max].filter((amount) => amount !== undefined)
  const amounts = [...new Set([...steps, ...chosen])].sort((a, b) => a - b)
  const option = (amount: number) => ({ value: String(amount), label: format(amount) })
  const parse = (next: string) => (next ? Number(next) : undefined)

  return (
    <div data-slot="filter-range" className={cn("grid grid-cols-2 gap-3", className)}>
      <FilterSelect
        label={minLabel}
        anyLabel={noMinLabel}
        value={min === undefined ? "" : String(min)}
        onValueChange={(next) => onValueChange({ min: parse(next), max })}
        options={amounts.filter((amount) => max === undefined || amount < max).map(option)}
      />
      <FilterSelect
        label={maxLabel}
        anyLabel={noMaxLabel}
        value={max === undefined ? "" : String(max)}
        onValueChange={(next) => onValueChange({ min, max: parse(next) })}
        options={amounts.filter((amount) => min === undefined || amount > min).map(option)}
      />
    </div>
  )
}

type FilterMultiSelectProps = {
  /** A plural name, such as "Neighborhoods". */
  label: string
  options: FilterOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  /** The most that can be chosen at once. */
  max?: number
  className?: string
}

/** Searchable choices, each shown as a removable pill once chosen. */
function FilterMultiSelect({
  label,
  options,
  value,
  onValueChange,
  max = Infinity,
  className,
}: FilterMultiSelectProps) {
  const id = React.useId()
  const [open, setOpen] = React.useState(false)
  const names = new Map(options.map((option) => [option.value, option.label]))
  const available = options.filter((option) => !value.includes(option.value))
  const noun = label.toLowerCase()

  return (
    <div data-slot="filter-multi-select" className={cn("min-w-0", className)}>
      <span id={`${id}-label`} className={labelClass}>
        {label}
      </span>
      {value.length > 0 ? (
        <ul aria-label={`Selected ${noun}`} className="mt-1.5 flex flex-wrap gap-1.5">
          {value.map((item) => {
            const name = names.get(item) ?? item
            return (
              <li
                key={item}
                className="inline-flex max-w-full items-center gap-1 rounded border border-border bg-accent py-0.5 pl-2 pr-1 text-xs font-medium text-accent-foreground"
              >
                <span className="truncate">{name}</span>
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => onValueChange(value.filter((other) => other !== item))}
                  className="rounded-sm p-0.5 transition-colors hover:bg-foreground/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <XIcon aria-hidden="true" className="size-3" />
                </button>
              </li>
            )
          })}
        </ul>
      ) : null}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-labelledby={`${id}-label ${id}-action`}
            disabled={value.length >= max || available.length === 0}
            className="mt-1.5 flex h-8 w-full items-center justify-between gap-2 rounded-md border border-input bg-card px-3 text-left text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span id={`${id}-action`} className="truncate">
              {available.length === 0 ? `All ${noun} added` : `Search ${noun}…`}
            </span>
            <SearchIcon aria-hidden="true" className="size-4 shrink-0 opacity-60" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] min-w-56 p-0"
        >
          <Command label={label}>
            <CommandInput label={`Search ${noun}`} placeholder={`Search ${noun}…`} />
            <CommandList>
              <CommandEmpty>No matches.</CommandEmpty>
              <CommandGroup>
                {available.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.label}
                    onSelect={() => {
                      const next = [...value, option.value]
                      onValueChange(next)
                      if (next.length >= max || available.length === 1) setOpen(false)
                    }}
                  >
                    {option.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export { FilterMultiSelect, FilterRange, FilterSelect, ListingFilters }
export type {
  FilterMultiSelectProps,
  FilterOption,
  FilterRangeProps,
  FilterRangeValue,
  FilterSelectProps,
  ListingFiltersProps,
}
