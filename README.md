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

## Photos

`Photo` is for any picture: a card, a course page, a blog post. Its frame holds
the space and pulses until the picture has loaded, then the picture fades in, so
the page never jumps. Give the frame a shape with `ratio`, or size it with
`className`. Use `fit="contain"` when the picture must not be cropped.

```tsx
import { Photo } from "@frontstead/ui/photo";

<Photo src="/courses/birkdale.jpg" alt="The 18th green" ratio="16/9" loading="lazy" />;
```

`PhotoGallery` shows a set of photos one at a time. The photo on screen stays
until the next one has loaded, and the two cross-fade. Give the first image a
`previewUrl`, such as the small copy on the card that links here, and the gallery
opens on it at once. `ListingGallery` is the
same gallery with a label for homes.

```tsx
import { PhotoGallery } from "@frontstead/ui/photo-gallery";

<PhotoGallery label="Course photos" images={[{ url: "/courses/birkdale.jpg", alt: "The 18th green" }]} />;
```

`PhotoSkeleton` is the pulse alone, for other things that load into a box, such
as a map.

## Listing components

| Import | Exports |
| --- | --- |
| `@frontstead/ui/listing-card` | `ListingCard`, `ListingCardSkeleton`, `ListingGrid` |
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
