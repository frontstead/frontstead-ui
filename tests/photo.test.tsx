import "./dom";

import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";

import { ListingCard } from "../src/listing-card";
import { Photo } from "../src/photo";
import { PhotoGallery } from "../src/photo-gallery";

afterEach(cleanup);

const frame = () => document.querySelector('[data-slot="photo"]')!;
const hidden = () => document.querySelector("img")!.classList.contains("opacity-0");

for (const event of ["load", "error"] as const) {
  test(`Photo pulses until its picture has a ${event} event`, () => {
    render(<Photo src="/a.jpg" alt="Green" ratio="16/9" />);
    assert.equal(frame().getAttribute("data-photo"), "loading");
    assert.equal(hidden(), true);
    fireEvent[event](screen.getByRole("img", { name: "Green" }));
    assert.equal(frame().getAttribute("data-photo"), null);
    assert.ok(frame().querySelector('[data-slot="photo-skeleton"][data-done]'));
    assert.equal(hidden(), false);
  });
}

test("Photo pulses again for a new picture, and never without one", () => {
  const { rerender } = render(<Photo src="/a.jpg" />);
  fireEvent.load(document.querySelector("img")!);
  rerender(<Photo src="/b.jpg" />);
  assert.equal(frame().getAttribute("data-photo"), "loading");
  rerender(<Photo />);
  assert.equal(frame().getAttribute("data-photo"), null);
  assert.equal(document.querySelector("img"), null);
});

test("the server HTML never hides a photo", () => {
  for (const element of [
    <Photo src="/a.jpg" />,
    <ListingCard href="/homes/1" address="1 Main St" imageUrl="/a.jpg" />,
    <PhotoGallery images={[{ url: "/a.jpg", alt: "" }]} />,
  ]) {
    const html = renderToString(element);
    assert.match(html, /<img/);
    assert.doesNotMatch(html, /opacity-0/);
  }
});

test("Photo holds no block elements, so it fits in a paragraph or a button", () => {
  render(<Photo src="/a.jpg">18th green</Photo>);
  assert.equal(document.querySelector("div div"), null);
});
