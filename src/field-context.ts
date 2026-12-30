import * as React from "react"

type FieldControlProps = {
  id?: string
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

const FieldContext = React.createContext<FieldControlProps | null>(null)

/**
 * Connects a control to the Field around it, and returns the props unchanged
 * outside one. The Field's id wins, because its label points at that id.
 */
function useFieldControl<Props extends object>(props: Props & FieldControlProps): Props {
  const field = React.useContext(FieldContext)
  if (!field) return props

  return {
    ...props,
    id: field.id,
    "aria-describedby":
      [props["aria-describedby"], field["aria-describedby"]].filter(Boolean).join(" ") || undefined,
    "aria-invalid": field["aria-invalid"] ?? props["aria-invalid"],
  }
}

export { FieldContext, useFieldControl }
