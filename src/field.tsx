"use client"

import * as React from "react"

import { cn } from "./cn"
import { FieldContext, useFieldControl } from "./field-context"
import { FormMessage, formMessageVariants } from "./form-message"
import { Label } from "./label"

type FieldProps = Omit<React.ComponentProps<"div">, "id"> & {
  label: React.ReactNode
  /** The control's id. Set it here, not on the control. */
  id?: string
  /** Shown after the label of a field that may be left empty, such as "(optional)". */
  marker?: React.ReactNode
  /** Shown at the end of the label's row, such as a "Forgot password?" link. */
  labelAction?: React.ReactNode
  hint?: React.ReactNode
  /** Marks the control invalid while set. */
  error?: React.ReactNode
  /** `horizontal` puts the control before its label, for a checkbox. */
  orientation?: "vertical" | "horizontal"
}

/**
 * A label, one control, a hint and an error, connected for screen readers.
 * Input, Textarea, Checkbox and SelectTrigger connect themselves. Any other
 * control connects by spreading `useFieldControl(props)`.
 */
function Field({
  label,
  id,
  marker,
  labelAction,
  hint,
  error,
  orientation = "vertical",
  className,
  children,
  ...props
}: FieldProps) {
  const generatedId = React.useId()
  const controlId = id ?? generatedId
  const hintId = hint ? `${controlId}-hint` : undefined
  const errorId = error ? `${controlId}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined
  const invalid = error ? true : undefined
  const control = React.useMemo(
    () => ({ id: controlId, "aria-describedby": describedBy, "aria-invalid": invalid }),
    [controlId, describedBy, invalid]
  )
  const horizontal = orientation === "horizontal"

  const labelRow = (
    <div className="flex min-w-0 items-center justify-between gap-2">
      <Label
        htmlFor={controlId}
        className={cn("gap-1 leading-4", horizontal && "font-normal")}
      >
        {label}
        {marker ? (
          <>
            {" "}
            <span className="font-normal text-muted-foreground">{marker}</span>
          </>
        ) : null}
      </Label>
      {labelAction}
    </div>
  )
  const messages = (
    <>
      {hint ? (
        <p id={hintId} data-slot="field-hint" className={formMessageVariants()}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <FormMessage id={errorId} variant="error">
          {error}
        </FormMessage>
      ) : null}
    </>
  )

  return (
    <div
      data-slot="field"
      data-orientation={orientation}
      data-invalid={invalid}
      className={cn(
        "flex min-w-0",
        horizontal ? "items-start gap-2" : "flex-col gap-1.5",
        className
      )}
      {...props}
    >
      {horizontal ? null : labelRow}
      <FieldContext.Provider value={control}>{children}</FieldContext.Provider>
      {horizontal ? (
        <div className="flex min-w-0 flex-col gap-1">
          {labelRow}
          {messages}
        </div>
      ) : (
        messages
      )}
    </div>
  )
}

export { Field, useFieldControl }
export type { FieldProps }
