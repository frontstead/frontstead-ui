import assert from "node:assert/strict";
import test, { afterEach } from "node:test";
import "./dom";
import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { Checkbox } from "../src/checkbox";
import { Chip } from "../src/chip";
import { Field } from "../src/field";
import { Input } from "../src/input";
import { Pagination } from "../src/pagination";
import { Select, SelectTrigger, SelectValue } from "../src/select";
import { Textarea } from "../src/textarea";

afterEach(cleanup);

function describedBy(element: HTMLElement) {
  const ids = element.getAttribute("aria-describedby")?.split(" ") ?? [];
  return ids.map((id) => document.getElementById(id)?.textContent);
}

test("Field connects its label, hint and error to every built-in control", () => {
  const controls = {
    Input: <Input />,
    Textarea: <Textarea />,
    Checkbox: <Checkbox />,
    SelectTrigger: <Select><SelectTrigger><SelectValue /></SelectTrigger></Select>,
  };
  for (const [name, control] of Object.entries(controls)) {
    render(<Field label={name} hint="Hint" error="Error">{control}</Field>);
    const element = screen.getByLabelText(name);
    assert.deepEqual(describedBy(element), ["Hint", "Error"], name);
    assert.equal(element.getAttribute("aria-invalid"), "true", name);
    cleanup();
  }
});

test("Field marks a control invalid only while there is an error", () => {
  const { rerender } = render(<Field label="Email" error="Required"><Input /></Field>);
  const input = screen.getByLabelText("Email");
  assert.equal(screen.getByRole("alert").textContent, "Required");
  rerender(<Field label="Email"><Input /></Field>);
  assert.equal(input.getAttribute("aria-invalid"), null);
  assert.equal(input.getAttribute("aria-describedby"), null);
  assert.equal(screen.queryByRole("alert"), null);
});

test("Field owns the control's id and keeps the control's own description", () => {
  render(
    <>
      <p id="note">Note</p>
      <Field id="email" label="Email" hint="Hint"><Input id="other" aria-describedby="note" /></Field>
    </>,
  );
  const input = screen.getByLabelText("Email");
  assert.equal(input.id, "email");
  assert.deepEqual(describedBy(input), ["Note", "Hint"]);
});

test("Field separates its marker from its label in the control's name", () => {
  render(<Field label="Phone" marker="(optional)"><Input /></Field>);
  assert.ok(screen.getByRole("textbox", { name: "Phone (optional)" }));
});

test("controls outside a Field keep their own props", () => {
  render(<Input id="search" aria-label="Search" aria-invalid />);
  const input = screen.getByLabelText("Search");
  assert.equal(input.id, "search");
  assert.equal(input.getAttribute("aria-invalid"), "true");
});

test("Chip names its remove button after its label", () => {
  let removed = 0;
  render(<Chip label="Ballantyne" onRemove={() => removed++} />);
  fireEvent.click(screen.getByRole("button", { name: "Remove Ballantyne" }));
  assert.equal(removed, 1);
});

test("Pagination links to the pages around the current one", () => {
  const { rerender } = render(<Pagination page={2} totalPages={3} getHref={(page) => `/homes?page=${page}`} />);
  assert.equal(screen.getByRole("link", { name: "Previous" }).getAttribute("href"), "/homes?page=1");
  assert.equal(screen.getByRole("link", { name: "Next" }).getAttribute("href"), "/homes?page=3");
  assert.ok(screen.getByText("Page 2 of 3"));

  rerender(<Pagination page={3} totalPages={3} getHref={(page) => `/homes?page=${page}`} />);
  assert.equal(screen.queryByRole("link", { name: "Next" }), null);
  assert.equal((screen.getByRole("button", { name: "Next" }) as HTMLButtonElement).disabled, true);

  rerender(<Pagination page={9} totalPages={3} getHref={(page) => `/homes?page=${page}`} />);
  assert.equal(screen.getByRole("link", { name: "Previous" }).getAttribute("href"), "/homes?page=3");

  rerender(<Pagination page={1} totalPages={1} getHref={String} />);
  assert.equal(screen.queryByRole("navigation"), null);
});

test("Pagination buttons report the page, and keep focus at the last one", () => {
  const pages: number[] = [];
  const onPageChange = (page: number) => pages.push(page);
  const { rerender } = render(<Pagination page={1} totalPages={2} onPageChange={onPageChange} />);
  const next = screen.getByRole("button", { name: "Next" });
  next.focus();
  fireEvent.click(next);
  assert.deepEqual(pages, [2]);

  rerender(<Pagination page={2} totalPages={2} onPageChange={onPageChange} />);
  assert.equal(document.activeElement, next);
  assert.equal(next.getAttribute("aria-disabled"), "true");
  fireEvent.click(next);
  assert.deepEqual(pages, [2]);
});
