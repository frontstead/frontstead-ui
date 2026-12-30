import * as React from "react";
import { createRoot } from "react-dom/client";

import * as UI from "../../src/index";

const day = new Date(2026, 11, 16, 14, 0);
const buttons = ["default", "destructive", "outline", "secondary", "ghost", "link"] as const;
const listingBadges = ["primary", "soft", "outline", "warning", "neutral"] as const;
const photo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='450'%3E%3Crect width='300' height='450' fill='%23fff'/%3E%3C/svg%3E";
const alerts = ["default", "success", "warning", "destructive"] as const;

function Fixture() {
  return (
    <main className="grid gap-6 p-6">
      <h1>Components</h1>
      <h2>Actions</h2>
      <div className="flex gap-2">
        {buttons.map((variant) => <UI.Button key={variant} variant={variant}>{variant}</UI.Button>)}
        <UI.Button id="icon" variant="outline"><svg aria-hidden="true" /> Icon</UI.Button>
        <UI.Button id="link" asChild><a href="#target">Link</a></UI.Button>
        <UI.Button id="disabled-link" asChild disabled><a href="#target">Disabled link</a></UI.Button>
      </div>
      <div className="flex gap-2">
        {([...buttons, "success", "warning", "info"] as const).map((variant) => <UI.Badge key={variant} variant={variant}>{variant}</UI.Badge>)}
      </div>
      {alerts.map((variant) => (
        <UI.Alert key={variant} variant={variant}>
          <UI.AlertTitle>{variant} title</UI.AlertTitle>
          <UI.AlertDescription>Description</UI.AlertDescription>
        </UI.Alert>
      ))}
      <div>
        <UI.FormMessage>Help</UI.FormMessage>
        <UI.FormMessage variant="error">Error</UI.FormMessage>
        <UI.FormMessage variant="success">Success</UI.FormMessage>
      </div>
      <h2>Controls</h2>
      <div className="flex items-start gap-2">
        <UI.Input data-control aria-label="Input" placeholder="Placeholder" />
        <UI.NativeSelect data-control aria-label="Native select"><option>One</option></UI.NativeSelect>
        <UI.Select defaultValue="one">
          <UI.SelectTrigger data-control aria-label="Select"><UI.SelectValue /></UI.SelectTrigger>
          <UI.SelectContent><UI.SelectItem value="one">One</UI.SelectItem></UI.SelectContent>
        </UI.Select>
        <UI.Button data-control>Submit</UI.Button>
      </div>
      <UI.Textarea aria-label="Textarea" />
      <div id="fields" className="grid grid-cols-2 gap-4">
        <UI.Field label="Email" hint="We only use this to reply." error="Enter an email address."><UI.Input type="email" /></UI.Field>
        <UI.Field label="Phone" marker="(optional)" labelAction={<a href="#help" className="text-xs">Why?</a>}><UI.Input type="tel" /></UI.Field>
        <UI.Field label="Timing" error="Choose one.">
          <UI.Select><UI.SelectTrigger className="w-full"><UI.SelectValue placeholder="Choose" /></UI.SelectTrigger><UI.SelectContent><UI.SelectItem value="now">Now</UI.SelectItem></UI.SelectContent></UI.Select>
        </UI.Field>
        <UI.Field label="Message" hint="Up to 500 characters."><UI.Textarea /></UI.Field>
        <UI.Field orientation="horizontal" label="I'm also looking to buy" hint="We'll ask about your search."><UI.Checkbox /></UI.Field>
      </div>
      <div id="chips" className="flex gap-2">
        <UI.Chip label="Ballantyne" onRemove={() => {}} />
        <UI.Chip label="No matches" variant="warning" onRemove={() => {}} />
      </div>
      <UI.Pagination page={1} totalPages={9} getHref={(page) => `#page-${page}`} />
      <UI.Pagination label="Contact pages" page={9} totalPages={9} onPageChange={() => {}}>Page 9 of 9 (214 contacts)</UI.Pagination>
      <div className="p-2"><UI.Checkbox aria-label="Checkbox" defaultChecked /></div>
      <UI.SelectionCard type="radio" label="Choice" description="Description" error="Error" />
      <UI.Tabs defaultValue="one">
        <UI.TabsList><UI.TabsTrigger value="one">One</UI.TabsTrigger><UI.TabsTrigger value="two">Two</UI.TabsTrigger></UI.TabsList>
        <UI.TabsContent value="one">One</UI.TabsContent>
        <UI.TabsContent value="two">Two</UI.TabsContent>
      </UI.Tabs>
      <UI.ToggleGroup type="single" defaultValue="one" variant="outline">
        <UI.ToggleGroupItem value="one">One</UI.ToggleGroupItem>
        <UI.ToggleGroupItem value="two">Two</UI.ToggleGroupItem>
      </UI.ToggleGroup>
      <h2>Dates</h2>
      <div id="calendars" className="flex flex-wrap">
        <UI.Calendar mode="single" selected={day} defaultMonth={day} today={new Date(2026, 11, 17)} />
        <UI.Calendar mode="single" selected={day} defaultMonth={day} today={day} />
        <UI.Calendar mode="single" defaultMonth={day} today={new Date(2027, 0, 1)} />
        <UI.Calendar
          mode="range"
          defaultMonth={day}
          today={new Date(2026, 11, 10)}
          selected={{ from: new Date(2026, 11, 8), to: new Date(2027, 0, 2) }}
        />
      </div>
      <UI.DateTimePicker label="Showing" required value={day} onChange={() => {}} error="Error" />
      <h2>Content</h2>
      <UI.Table>
        <UI.TableHeader><UI.TableRow><UI.SortableTableHead onSort={() => {}}>Price</UI.SortableTableHead></UI.TableRow></UI.TableHeader>
        <UI.TableBody><UI.TableRow><UI.TableCell>1</UI.TableCell></UI.TableRow></UI.TableBody>
      </UI.Table>
      <UI.Card><UI.CardHeader><UI.CardTitle>Card</UI.CardTitle><UI.CardDescription>Description</UI.CardDescription></UI.CardHeader></UI.Card>
      <UI.Empty title="Nothing yet" description="Description" />
      <UI.Skeleton className="h-4" />
      <h2>Listings</h2>
      <div className="flex gap-2">
        {listingBadges.map((variant) => <UI.ListingBadge key={variant} variant={variant}>{variant}</UI.ListingBadge>)}
      </div>
      <UI.Carousel label="Homes">
        {[1, 2, 3, 4].map((home) => (
          <UI.ListingCard
            key={home}
            href={`#home-${home}`}
            address={`${home} Main St`}
            city="Charlotte"
            state="NC"
            price={450000}
            bedrooms={3}
            imageUrl={photo}
            photoLabel="Example photo"
            badges={<UI.ListingBadge>New</UI.ListingBadge>}
            status={<UI.ListingStatusBadge status="pending" />}
            place="Neighborhood"
          />
        ))}
      </UI.Carousel>
      <UI.ListingGallery
        images={[{ url: photo, alt: "Front" }, { url: `${photo}#2`, alt: "Back" }]}
        photoLabel="Example photo"
      />
      <UI.ListingFilters search="" onSearchChange={() => {}} searchPlaceholder="Address" onClear={() => {}} busy>
        <UI.FilterMultiSelect
          label="Areas"
          options={[{ value: "a", label: "Area A" }, { value: "b", label: "Area B" }]}
          value={["a"]}
          onValueChange={() => {}}
        />
        <UI.FilterRange minLabel="Min price" maxLabel="Max price" steps={[1, 2]} value={{}} onValueChange={() => {}} />
      </UI.ListingFilters>
      <UI.Dialog>
        <UI.DialogTrigger asChild><UI.Button id="open-dialog">Open dialog</UI.Button></UI.DialogTrigger>
        <UI.DialogContent>
          <UI.DialogTitle>Tall dialog</UI.DialogTitle>
          <UI.DialogDescription>Description</UI.DialogDescription>
          <div style={{ height: 1500 }} />
          <UI.Button id="dialog-end">Last action</UI.Button>
        </UI.DialogContent>
      </UI.Dialog>
      <UI.AlertDialog>
        <UI.AlertDialogTrigger asChild><UI.Button id="open-alert">Open alert</UI.Button></UI.AlertDialogTrigger>
        <UI.AlertDialogContent>
          <UI.AlertDialogTitle>Tall alert</UI.AlertDialogTitle>
          <UI.AlertDialogDescription>Description</UI.AlertDialogDescription>
          <div style={{ height: 1500 }} />
          <UI.AlertDialogCancel>Cancel</UI.AlertDialogCancel>
        </UI.AlertDialogContent>
      </UI.AlertDialog>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Fixture />);
