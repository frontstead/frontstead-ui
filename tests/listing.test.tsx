import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import "./dom";
import React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";

import { Carousel } from "../src/carousel";
import { ListingBadge, ListingStatusBadge } from "../src/listing-badge";
import { ListingCard, ListingGrid } from "../src/listing-card";
import {
  FilterMultiSelect,
  FilterRange,
  FilterSelect,
  ListingFilters,
} from "../src/listing-filters";
import { ListingGallery } from "../src/listing-gallery";

afterEach(cleanup);

const home = {
  href: "/homes/1",
  address: "123 Main St",
  city: "Charlotte",
  state: "NC",
  price: 450000,
  bedrooms: 3,
  bathrooms: 2,
  squareFeet: 1800,
  imageUrl: "/photo.jpg",
};

test("ListingCard is one link with the price, facts, address and photo", () => {
  render(<ListingCard {...home} place="Birkdale" />);
  const card = screen.getByRole("link");
  assert.equal(card.getAttribute("href"), "/homes/1");
  assert.equal(card.querySelectorAll("a, button").length, 0);
  assert.equal(screen.getByRole("heading").textContent, "$450,000");
  assert.ok(screen.getByText("3 bd · 2 ba · 1,800 sqft"));
  assert.equal(screen.getByText("123 Main St").textContent, "123 Main St, Charlotte, NC");
  assert.equal(screen.getByRole("img", { name: "123 Main St" }).getAttribute("src"), "/photo.jpg");
  assert.ok(screen.getByText("Birkdale"));
});

test("ListingCard leaves out what a listing does not have", () => {
  render(<ListingCard href="/homes/2" address="9 Oak Ave" bedrooms={2} photoLabel="Example photo" />);
  assert.equal(screen.getByRole("link").textContent, "2 bd9 Oak Ave");
  assert.equal(screen.queryByRole("img"), null);
});

test("ListingCard takes a link component, badges and a currency", () => {
  const RouterLink = (props: React.ComponentProps<"a">) => <a data-router {...props} />;
  render(
    <ListingGrid>
      <ListingCard
        {...home}
        as={RouterLink}
        currency="CAD"
        locale="en-CA"
        photoLabel="Example photo"
        badges={<ListingBadge>New</ListingBadge>}
        status={<ListingStatusBadge status="pending" />}
      />
    </ListingGrid>,
  );
  assert.ok(screen.getByRole("link").hasAttribute("data-router"));
  for (const text of ["Example photo", "New", "Pending", "$450,000"]) assert.ok(screen.getByText(text));
});

test("ListingStatusBadge has a default label that can be replaced", () => {
  render(<><ListingStatusBadge status="coming-soon" /><ListingStatusBadge status="sold">Vendu</ListingStatusBadge></>);
  assert.equal(screen.getByText("Coming soon").dataset.status, "coming-soon");
  assert.equal(screen.getByText("Vendu").dataset.status, "sold");
  assert.equal(screen.queryByText("Sold"), null);
});

const photos = [1, 2, 3].map((n) => ({ url: `/${n}.jpg`, alt: `Photo ${n}` }));
const shown = () => document.querySelector('[aria-roledescription="slide"]')?.getAttribute("alt");

test("ListingGallery moves by button, arrow key, swipe and thumbnail, and wraps", () => {
  render(<ListingGallery images={photos} />);
  const gallery = screen.getByRole("region", { name: "Listing photos" });

  fireEvent.click(screen.getByRole("button", { name: "Previous photo" }));
  assert.equal(shown(), "Photo 3");
  fireEvent.keyDown(gallery, { key: "ArrowRight" });
  assert.equal(shown(), "Photo 1");

  const frame = gallery.firstElementChild!;
  fireEvent.touchStart(frame, { touches: [{ clientX: 200 }] });
  fireEvent.touchEnd(frame, { changedTouches: [{ clientX: 100 }] });
  assert.equal(shown(), "Photo 2");
  fireEvent.touchStart(frame, { touches: [{ clientX: 200 }] });
  fireEvent.touchEnd(frame, { changedTouches: [{ clientX: 190 }] });
  assert.equal(shown(), "Photo 2");

  const thumbnail = screen.getByRole("button", { name: "Show photo 3 of 3" });
  fireEvent.click(thumbnail);
  assert.equal(shown(), "Photo 3");
  assert.equal(thumbnail.getAttribute("aria-current"), "true");
});

test("ListingGallery sizes the photo's box to the photo, so a label sits on it", () => {
  render(<ListingGallery images={photos.slice(0, 1)} photoLabel="Example photo" />);
  const img = screen.getByRole("img");
  Object.defineProperties(img, {
    complete: { value: true },
    naturalWidth: { value: 300 },
    naturalHeight: { value: 450 },
  });
  fireEvent.load(img);
  assert.equal(img.parentElement!.style.width, "50%");
  assert.equal(img.parentElement!.style.height, "100%");
  assert.ok(within(img.parentElement!).getByText("Example photo"));
  assert.equal(screen.queryByRole("button"), null);
});

const layers = () =>
  [...document.querySelectorAll<HTMLImageElement>('[data-slot="listing-gallery"] > :first-child img')].map(
    (img) => `${img.getAttribute("src")}${img.parentElement!.className.split(" ").includes("opacity-0") ? " hidden" : ""}`,
  );

test("ListingGallery keeps the photo on screen until the next has loaded, then lets it go", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  render(<ListingGallery images={photos} />);
  const load = (alt: string) => fireEvent.load(screen.getByRole("img", { name: alt }));
  assert.deepEqual(layers(), ["/1.jpg hidden"]);
  assert.ok(document.querySelector('[data-slot="photo-skeleton"]'));
  load("Photo 1");

  const next = screen.getByRole("button", { name: "Next photo" });
  fireEvent.click(next);
  assert.ok(screen.getByText("2 / 3"));
  assert.deepEqual(layers(), ["/1.jpg", "/2.jpg hidden"]);
  fireEvent.click(next);
  assert.deepEqual(layers(), ["/1.jpg", "/3.jpg hidden"]);

  fireEvent.error(screen.getByRole("img", { name: "Photo 3" }));
  assert.deepEqual(layers(), ["/1.jpg hidden", "/3.jpg"]);
  act(() => t.mock.timers.tick(200));
  assert.deepEqual(layers(), ["/3.jpg"]);
});

test("ListingGallery opens on the small copy until the photo has loaded", () => {
  render(<ListingGallery images={[{ ...photos[0], previewUrl: "/small.webp" }, photos[1]]} />);
  assert.deepEqual(layers(), ["/small.webp", "/1.jpg hidden"]);
  assert.equal(shown(), "Photo 1");
  fireEvent.load(screen.getByRole("img", { name: "Photo 1" }));
  assert.deepEqual(layers(), ["/small.webp hidden", "/1.jpg"]);
});

test("ListingGallery copes with no photos and with a list that shrinks", () => {
  const { container, rerender } = render(<ListingGallery images={photos} />);
  fireEvent.click(screen.getByRole("button", { name: "Show photo 3 of 3" }));
  rerender(<ListingGallery images={photos.slice(0, 2)} />);
  assert.equal(shown(), "Photo 2");
  rerender(<ListingGallery images={[]} />);
  assert.equal(container.innerHTML, "");
});

test("ListingGallery pages its thumbnails, and follows the photo past the last one in view", () => {
  const ten = Array.from({ length: 10 }, (_, i) => ({ url: `/${i + 1}.jpg`, alt: `Photo ${i + 1}` }));
  render(<ListingGallery images={ten} />);
  assert.equal(screen.queryByRole("button", { name: "More photos" }), null);

  const strip = screen.getByRole("list", { name: "Choose a photo" });
  Object.defineProperties(strip, { scrollWidth: { value: 1000 }, clientWidth: { value: 350 } });
  [...strip.children].forEach((item, i) =>
    Object.defineProperties(item, { offsetLeft: { value: i * 100 }, offsetWidth: { value: 90 } }),
  );
  strip.scrollTo = (({ left }: ScrollToOptions) => {
    strip.scrollLeft = left!;
    fireEvent.scroll(strip);
  }) as typeof strip.scrollTo;
  fireEvent.scroll(strip);

  const more = screen.getByRole("button", { name: "More photos" }) as HTMLButtonElement;
  const earlier = screen.getByRole("button", { name: "Earlier photos" }) as HTMLButtonElement;
  assert.equal(earlier.disabled, true);
  fireEvent.click(more);
  assert.equal(strip.scrollLeft, 300);
  assert.equal(shown(), "Photo 1");
  fireEvent.click(more);
  assert.equal(strip.scrollLeft, 600);
  fireEvent.click(more);
  assert.equal(strip.scrollLeft, 650);
  assert.equal(more.disabled, true);
  fireEvent.click(earlier);
  assert.equal(strip.scrollLeft, 340);

  fireEvent.click(screen.getByRole("button", { name: "Show photo 7 of 10" }));
  const next = screen.getByRole("button", { name: "Next photo" });
  fireEvent.click(next);
  assert.equal(shown(), "Photo 8");
  assert.equal(strip.scrollLeft, 650);
  for (let i = 0; i < 3; i++) fireEvent.click(next);
  assert.equal(shown(), "Photo 1");
  assert.equal(strip.scrollLeft, 0);
});

test("ListingGallery shows a panel after the photos, which keeps its own touches and keys", () => {
  render(
    <ListingGallery images={photos.slice(0, 2)} panels={[{ id: "map", label: "Map", content: <button>Zoom in</button> }]} />,
  );
  const gallery = screen.getByRole("region", { name: "Listing photos" });
  assert.equal(screen.queryByText("Zoom in"), null);
  assert.ok(screen.getByText("1 / 2"));

  fireEvent.keyDown(gallery, { key: "ArrowRight" });
  const [arrow, choice] = screen.getAllByRole("button", { name: "Map" });
  fireEvent.click(arrow);
  const inside = screen.getByText("Zoom in");
  assert.equal(choice.getAttribute("aria-current"), "true");
  assert.equal(screen.queryByText("2 / 2"), null);

  fireEvent.keyDown(inside, { key: "ArrowRight" });
  fireEvent.touchStart(inside, { touches: [{ clientX: 200 }] });
  fireEvent.touchEnd(inside, { changedTouches: [{ clientX: 50 }] });
  assert.ok(screen.getByText("Zoom in"));

  fireEvent.click(screen.getByRole("button", { name: "Next photo" }));
  assert.equal(shown(), "Photo 1");
  assert.equal(screen.queryByText("Zoom in"), null);
});

test("Carousel hides its buttons when every slide fits, and pages by a full view", () => {
  render(<Carousel label="Homes" nextLabel="Next homes">{photos.map((p) => <p key={p.url}>{p.alt}</p>)}</Carousel>);
  assert.equal(screen.getByRole("region", { name: "Homes" }).getAttribute("aria-roledescription"), "carousel");
  assert.equal(screen.queryByRole("button"), null);

  const track = screen.getByRole("list");
  Object.defineProperty(track, "scrollWidth", { value: 1200 });
  Object.defineProperty(track, "clientWidth", { value: 400 });
  const calls: unknown[] = [];
  track.scrollBy = ((options: unknown) => calls.push(options)) as typeof track.scrollBy;
  fireEvent.scroll(track);
  assert.equal((screen.getByRole("button", { name: "Previous" }) as HTMLButtonElement).disabled, true);
  fireEvent.click(screen.getByRole("button", { name: "Next homes" }));
  assert.deepEqual(calls, [{ left: 400, behavior: "smooth" }]);

  track.scrollLeft = 800;
  fireEvent.scroll(track);
  assert.equal((screen.getByRole("button", { name: "Next homes" }) as HTMLButtonElement).disabled, true);
});

test("ListingFilters opens its panel, counts filters, and returns to the results", () => {
  const searches: string[] = [];
  render(
    <ListingFilters search="Lake" onSearchChange={(value) => searches.push(value)} selectedCount={2} resultsLabel="Show homes">
      <p>Fields</p>
    </ListingFilters>,
  );
  fireEvent.change(screen.getByLabelText("Search"), { target: { value: "Lakeview" } });
  assert.deepEqual(searches, ["Lakeview"]);
  assert.equal(screen.queryByRole("button", { name: "Clear all" }), null);

  const toggle = screen.getByRole("button", { name: "Filters, 2 selected" });
  const panel = document.getElementById(toggle.getAttribute("aria-controls")!)!;
  assert.ok(panel.contains(screen.getByText("Fields")));
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  fireEvent.click(toggle);
  assert.equal(toggle.getAttribute("aria-expanded"), "true");
  fireEvent.click(screen.getByRole("button", { name: "Show homes" }));
  assert.equal(toggle.getAttribute("aria-expanded"), "false");
  assert.equal(document.activeElement, toggle);
});

test("ListingFilters offers to clear only when the caller can, and says when it is busy", () => {
  let cleared = 0;
  render(<ListingFilters search="" onSearchChange={() => {}} onClear={() => cleared++} busy />);
  fireEvent.click(screen.getByRole("button", { name: "Clear all" }));
  assert.equal(cleared, 1);
  assert.equal(screen.getByRole("form", { name: "Filters" }).getAttribute("aria-busy"), "true");
  assert.ok(screen.getByText("Updating…"));
});

function choose(label: string) {
  fireEvent.keyDown(screen.getByRole("combobox", { name: label }), { key: "Enter" });
  return screen.getAllByRole("option").map((option) => option.textContent);
}

test("FilterSelect reports no choice as an empty string", () => {
  const values: string[] = [];
  render(<FilterSelect label="Type" options={[{ value: "condo", label: "Condo" }]} value="condo" onValueChange={(v) => values.push(v)} />);
  assert.deepEqual(choose("Type"), ["Any", "Condo"]);
  fireEvent.keyDown(screen.getByRole("option", { name: "Any" }), { key: "Enter" });
  assert.deepEqual(values, [""]);
});

test("FilterRange offers each end only amounts that leave a range, and a custom amount", () => {
  const changes: unknown[] = [];
  render(
    <FilterRange minLabel="Min price" maxLabel="Max price" steps={[1000, 2000, 3000]} value={{ min: 1500, max: 3000 }} onValueChange={(v) => changes.push(v)} />,
  );
  assert.deepEqual(choose("Min price"), ["No min", "1000", "1500", "2000"]);
  fireEvent.keyDown(screen.getByRole("option", { name: "2000" }), { key: "Enter" });
  assert.deepEqual(changes, [{ min: 2000, max: 3000 }]);
  assert.deepEqual(choose("Max price"), ["No max", "2000", "3000"]);
  fireEvent.keyDown(screen.getByRole("option", { name: "No max" }), { key: "Enter" });
  assert.deepEqual(changes[1], { min: 1500, max: undefined });
});

test("FilterMultiSelect adds from a search, removes a pill, and stops at its max", () => {
  const changes: string[][] = [];
  const options = [
    { value: "birkdale", label: "Birkdale" },
    { value: "tega-cay", label: "Tega Cay" },
    { value: "piper-glen", label: "Piper Glen" },
  ];
  const field = (value: string[]) => (
    <FilterMultiSelect label="Areas" options={options} value={value} onValueChange={(v) => changes.push(v)} max={2} />
  );
  const { rerender } = render(field(["birkdale"]));

  fireEvent.click(screen.getByRole("button", { name: "Remove Birkdale" }));
  assert.deepEqual(changes, [[]]);

  fireEvent.click(screen.getByRole("button", { name: "Areas Search areas…" }));
  fireEvent.change(screen.getByLabelText("Search areas"), { target: { value: "tega" } });
  assert.deepEqual(screen.getAllByRole("option").map((o) => o.textContent), ["Tega Cay"]);
  fireEvent.click(screen.getByRole("option", { name: "Tega Cay" }));
  assert.deepEqual(changes[1], ["birkdale", "tega-cay"]);

  rerender(field(["birkdale", "gone"]));
  assert.ok(screen.getByRole("button", { name: "Remove gone" }));
  assert.equal((screen.getByRole("button", { name: /^Areas/ }) as HTMLButtonElement).disabled, true);
});
