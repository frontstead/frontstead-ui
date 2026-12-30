# @frontstead/ui

Accessible React 19 primitives and listing components for real estate portals,
plus the shared Tailwind 4 token contract and build-time theme compiler.

## Install

```sh
npm install @frontstead/ui react react-dom tailwindcss tw-animate-css
```

Import the structural preset and the default palette once in the application CSS:

```css
@import "@frontstead/ui/preset.css";
@import "@frontstead/ui/palette.css";

@source "../node_modules/@frontstead/ui/dist";
```

Then import components from the root or an explicit subpath:

```tsx
import { Button } from "@frontstead/ui/button";
```

Use `compileThemeCss` from `@frontstead/ui/theme` at build time to replace the
default palette with validated application colors. See [DESIGN.md](docs/DESIGN.md).

## Forms

`Field` puts a label, one control, a hint and an error together, and connects
them for screen readers. `Input`, `Textarea`, `Checkbox` and `SelectTrigger`
connect themselves. Set `id` on the `Field`, not on the control.

```tsx
import { Field } from "@frontstead/ui/field";
import { Input } from "@frontstead/ui/input";

<Field label="Phone" marker="(optional)" hint="For showings only." error={errors.phone}>
  <Input name="phone" type="tel" />
</Field>;
```

Any other control connects by spreading `useFieldControl(props)`, also exported
from `@frontstead/ui/field`.

## Pagination

Pass `getHref` for links, or `onPageChange` for buttons:

```tsx
<Pagination as={Link} page={2} totalPages={9} getHref={(page) => `/homes?page=${page}`} />
<Pagination page={page} totalPages={9} onPageChange={setPage} />
```

## Listing components

| Import | Exports |
| --- | --- |
| `@frontstead/ui/listing-card` | `ListingCard`, `ListingGrid` |
| `@frontstead/ui/listing-badge` | `ListingStatusBadge`, `ListingBadge`, `ListingPhotoLabel` |
| `@frontstead/ui/listing-gallery` | `ListingGallery` |
| `@frontstead/ui/listing-filters` | `ListingFilters`, `FilterSelect`, `FilterRange`, `FilterMultiSelect` |
| `@frontstead/ui/carousel` | `Carousel` |

They take plain values and fetch nothing. Your application owns the data, the
routes, and any notice your MLS requires.

```tsx
import Link from "next/link";
import { ListingStatusBadge } from "@frontstead/ui/listing-badge";
import { ListingCard, ListingGrid } from "@frontstead/ui/listing-card";

<ListingGrid>
  <ListingCard
    as={Link}
    href="/homes/123-main-st"
    address="123 Main St"
    city="Charlotte"
    state="NC"
    price={450000}
    bedrooms={3}
    bathrooms={2}
    squareFeet={1800}
    imageUrl="/photos/123-main-st.jpg"
    status={<ListingStatusBadge status="pending" />}
  />
</ListingGrid>;
```

`ListingFilters` is controlled, so you decide when to search and what the URL
looks like:

```tsx
import { FilterRange, FilterSelect, ListingFilters } from "@frontstead/ui/listing-filters";

<ListingFilters search={search} onSearchChange={setSearch} selectedCount={count} onClear={clear}>
  <FilterSelect label="Property type" options={propertyTypes} value={type} onValueChange={setType} />
  <FilterRange
    minLabel="Min price"
    maxLabel="Max price"
    steps={[250000, 500000, 750000, 1000000]}
    format={(amount) => `$${amount.toLocaleString("en-US")}`}
    value={price}
    onValueChange={setPrice}
  />
</ListingFilters>;
```
