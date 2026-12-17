---
rfc: 0020
title: Klamotten — the club's clothing store
status: done
github_issue: 123
branch: feat/rfc-123-clothing-store
created: 2026-12-15
---

# RFC 0020: Klamotten — the club's clothing store

## Summary
The club gets a store for its clothing. Members use it like any ordinary webshop: a grid of
articles, an article page, a cart, *Bestellen*, and *Mein Konto* with their orders and the pieces
they have borrowed. Two kinds of article sit side by side:
- **Kaufen** articles are bought.
- **Leihgaben** are lent free and come back. They look like every other article.

Articles that allow it can be **personalised**, either from a **template** (group logo or an
uploaded logo, plus name and number) or in a **free plot designer**. The **Kleiderwart** runs
everything from one hub. It works first on a phone and also on a desktop: orders and hand-out,
articles, stock, *Sammelbestellungen*, loans, templates and foils.

By default everything goes through **stock**. An order is served from stock. If there is none, it
waits with *kann etwas dauern* until goods come in. Only while the Kleiderwart has a
*Sammelbestellung* open are the articles chosen for it collected and ordered as one batch.

The design was approved on 2026-12-15 (Florian, canvas "Klamotten — club clothing concept", v2).
Rulings of the same day: price per cm of height, own logo upload, cash only, stock first with
opt-in batches, and waiting orders note the delay. Task 1.1 records the rulings below in
CONTEXT.md under **Clothing**.

## Motivation
- Club clothing runs on WhatsApp messages, paper lists and memory. Nobody knows who holds which
  uniform, which sizes are on the shelf, or who still owes money.
- Members want an online shop: no forms, no codes, no club process shown in the store.
- The Kleiderwart buys blank garments, has them plotted and collects orders. They need stock,
  supplier lists and plot files on a phone, in the storeroom.
- Personalised clothing is the club's identity. Groups want their logo on their jackets, and
  members want their name on the back.

## Proposal

### Rulings (CONTEXT.md **Clothing**)
1. **One store, two kinds.** A **clothing article** is either *Kaufen* (bought for a price) or a
   *Leihgabe* (lent free, price 0). Both use the same card, article page, cart and order, and both
   sit in the same categories. A Leihgabe differs only by a *Leihgabe* badge.
2. **Categories** are chosen by the Kleiderwart per article from a short fixed list:
   *Oberteile*, *Jacken*, *Kopfbedeckung*, *Accessoires*, *Uniform*. Members filter by category
   and, when they have group-only articles, by *Für <Gruppe>*.
3. **Visibility.** An article is shown to every member or only to members of chosen **groups**.
4. **Variants.** An article comes in **colours × sizes**. Each combination is a **variant**, unique
   per article, with an optional surcharge (e.g. XXL +3 €). A variant or article with open lines
   cannot be switched off or archived until those lines are done or cancelled.
5. **One unit per line.** A quantity in the cart becomes one **order line** per unit when the
   order is placed. Each line reserves, waits, gets ready, is handed out and is paid as one piece.
   A Leihgabe line is never more than 1. While the member holds an open loan of that article, the
   article page says *Du hast schon eine* (the Kleiderwart may still hand out more).
6. **Stock is derived from movements.** For each variant, *on hand* is the sum of its stock
   movements:
   - plus: *Receipt*, *Return*
   - minus: *HandOut*, *WriteOff*
   - either sign: *Correction*

   *Reserved* is the number of lines that hold a unit and are not yet handed out. *Free* = on hand
   − reserved. A count is never typed over: *Bestand zählen* books the difference between counted
   and on-hand as a Correction, and free may never drop below 0.
7. **Allocation.** On *Bestellen*, a line holds a unit if one is free (*reserviert*). Otherwise it
   *wartet*, and the member sees *Nicht vorrätig – kann etwas dauern*. Whenever free stock rises
   (receipt, cancel, return, positive correction, batch surplus), the oldest waiting lines of that
   variant are served first, in the same transaction.
8. **Sammelbestellung (batch order).** The Kleiderwart opens a batch for **selected articles** with
   a *Bestellschluss*.
   - **While open:** new lines of those articles join the batch instead of stock, and the waiting
     lines of those articles join when it opens. Lines of other articles keep the stock flow. The
     Kleiderwart may add **stock quantities** per variant for the shelf.
   - **At Bestellschluss** the batch counts as closed (time decides, not a job), giving the
     **supplier list** (count per variant) and the **plot files**.
   - **Later stages:**
     - *Bestellt*: sent to the supplier.
     - *Eingetroffen*: received counts are booked as receipts. They serve the batch's lines
       oldest first and the surplus goes to the shelf. If fewer arrived than ordered, the unserved
       lines turn *wartet*.
     - A batch may be *abgebrochen* (cancelled) until it is ordered. Its lines go back to the stock
       flow. Removing an article from an open batch does the same for that article's lines.
   - **At most one batch** is open at a time.
   - For members the batch is a fact line only: *Bestellschluss 12.01. · Lieferung ca. Mitte
     Februar*.
9. **Orders outside a batch** are ordinary orders. With no stock they wait with the delay note
   (ruling 7) until the Kleiderwart books a receipt or puts the article into the next batch.
10. **Ready.** A line is **abholbereit** when it holds a unit and, if personalised, the
    Kleiderwart has marked it *bedruckt*. One function decides this for every path, and the
    member gets a push.
11. **Hand-out and payment.** At hand-out the Kleiderwart ticks the lines handed over and takes the
    **cash**: cash only, no PayPal. Each cash take is a **clothing payment** (amount, when, by
    whom), which can be undone like a beer payment. What is still owed is derived. Clothing
    payments are the store's entries for the club **Ledger**: when the Ledger is built, it adopts
    them rather than duplicating them.
12. **Hand-out without an order.** *Ausgeben* lets the Kleiderwart pick a person and pieces on the
    spot (e.g. at training). It records an order whose lines are handed out at once, plus the cash
    taken. A size swap is a return plus a new hand-out.
13. **Cancelling.** A member may cancel a line until it is ready, until its batch closes, or (for
    personalised lines) until the Kleiderwart has started the plot. Its unit is freed. A garment
    that has already been pressed is written off, never returned to stock. The Kleiderwart may
    cancel any line that is not handed out.
14. **Order state for the member** is one word: *Bestellt*, *Abholbereit*, *Abgeholt* or
    *Storniert*. Partial states read as *Teilweise abgeholt*.
15. **Loans.** Handing out a Leihgabe line opens a **loan**: person, variant, since. *Leihgabe
    eintragen* records pieces already out before the app, with no stock movement. A loan ends only
    when the piece **comes back** (*Zurückgenommen*, a *Return* movement) or is *ausgemustert* (no
    stock movement). It is the one person-linked fact that **archiving does not end**:
    - The archive confirmation lists open loans.
    - Archiving cancels the person's lines that are not handed out, freeing their units.
    - *Leihgaben zurückholen* lists open loans whose holder is not **active in the club**
      (archived or not), and loans of a group-only article whose holder is no longer in one of its
      groups.
16. **Personalisation price is by size.** A club-wide **print rate in cents per cm of height**
    applies per **print area**: price = rate × design height in that area, rounded up to whole cm.
    The server computes it and freezes it on the line.
17. **Print areas** belong to an article. Each is a named place (*Brust links*, *Rücken oben*, …)
    on the front or back mockup, with a rectangle on the picture and a maximum width × height in
    mm.
18. **Templates** are club-wide presets made of parts. A part sits in a box inside a print area, and
    one area can hold several. A part is fixed (club text or club logo, nobody changes it), the
    group name (taken from the member's own group) or a member field (*Logo*, *Name*, *Nummer*).
    An article offers a template when it has every print area the template uses.
19. **Free design.** On a personalisable article a member may design freely. They can use text
    layers in the plot fonts, logo layers and simple shapes, and move, scale and rotate them inside
    the print areas, on the front and the back.
20. **Foils** are the plot colours, kept by the Kleiderwart (name, colour, material, *vorrätig*).
    Members only pick foils that are vorrätig.
21. **Logos.**
    - The Kleiderwart or the group's admin keeps a **group logo** per group.
    - Members may **upload their own logo**: SVG is sanitised and stored as data (ADR-0012);
      PNG/JPEG/WebP goes through the media pipeline.
    - Deleting a logo hides it from pickers; designs that use it keep it.
    - Raster logos are marked *Druck* in plot files and are never auto-traced.
22. **Plot fonts** are a fixed code list of OFL fonts:
    - *Block* = Anton
    - *Klar* = Archivo Black
    - *Klassik* = Bitter Bold
    - *Schrift* = Pacifico

    The designer outlines the text with the font when the design is saved.
23. **Plot files** are SVGs in real mm, made on the server per line and print area, with one group
    per foil. They download per line, per order, or for a batch as a ZIP.
24. **Who shops:** every person affiliated with the club. Ordering for children or family is out
    of scope until a household model exists.
25. **Push only, no mails.**
    - Members get a push when a line is *Abholbereit*.
    - Holders of `clothing.manage` get one per new order and when a batch reaches its
      Bestellschluss.
26. **No session boundary.** Like the beer pot, the store does not belong to a session.

### Model (server, `Furria.Core/Clothing`)
- **`ClothingArticle`:** Name, Kind (`Sale`|`Loan`), Category, BasePriceCents (0 for loans),
  Silhouette (built-in drawing: hoodie, tShirt, polo, softshell, jacket, uniformJacket, trousers,
  beanie, cap, hat, scarf), FrontPhotoId?, BackPhotoId?, IsPersonalisable, Audience
  (`AllMembers`|`Groups`) with `ClothingArticleGroup` rows, SortOrder, ArchivedAt?.
- **`ClothingVariant`:** ArticleId, ColourName, ColourHex, Size, SortOrder, SurchargeCents,
  IsActive. Unique (ArticleId, ColourName, Size).
- **`ClothingStockMovement`:** VariantId, Kind (`Receipt`|`Return`|`HandOut`|`WriteOff`|
  `Correction`), Quantity (signed by kind), OrderLineId?, LoanId?, BatchId?, ByPersonId, At, Note?.
- **`ClothingOrder`:** PersonId, PlacedAt, PlacedByPersonId (differs for *Ausgeben*).
- **`ClothingOrderLine`** (one unit):
  - OrderId, VariantId, UnitPriceCents, PrintPriceCents (both frozen)
  - Supply (`Stock`|`Waiting`|`Batch`), HoldsUnit, BatchId?
  - State (`Open`|`HandedOut`|`Cancelled`)
  - PlotStartedAt?, PrintedAt?, ReadyAt?, HandedOutAt?, HandedOutByPersonId?
  - CancelledAt?, CancelledByPersonId?
  - DesignId? (personalisation phase)
- **`ClothingPayment`:** OrderId, AmountCents, BookedAt, BookedByPersonId, UndoneAt?,
  UndoneByPersonId?.
- **`ClothingBatch`:** Title, OrderDeadline, State (`Open`|`Ordered`|`Arrived`|`Cancelled`; *closed*
  means now ≥ deadline while Open), `ClothingBatchArticle` and `ClothingBatchStockQuantity` rows,
  OrderedAt?, ArrivedAt?, DeadlinePushedAt?. A partial unique index allows one row in state Open.
  `ClothingBatchVariantOrder` rows (LineCount, OrderedQuantity) freeze the batch at *Bestellt*.
- **`ClothingLoan`:** PersonId, VariantId, OrderLineId?, SinceOn, EndedOn?, Ending
  (`Returned`|`Retired`)?, RecordedByPersonId.
- **`ClothingSettings`** (single row): PrintRateCentsPerCm.
- **`PrintArea`:** ArticleId, Name, Side (`Front`|`Back`), Placement (`BreastLeft`|`BreastRight`|
  `FrontCenter`|`BackTop`|`BackCenter`|`BackBottom`|`SleeveLeft`|`SleeveRight`), rectangle on the
  mockup (fractions), MaxWidthMm, MaxHeightMm.
- **`PrintTemplate`:** Name, SortOrder, IsActive, with `PrintTemplateSlot` rows (Placement, Element
  `Logo`|`Text`|`Number`, Fill `Member`|`Fixed`|`GroupName`, FixedText?, FixedLogoId?, box as
  fractions of the area, MaxChars?, FontKey?, FoilId).
- **`PlotFoil`:** Name, ColourHex, Material (`Flex`|`Flock`|`Glitter`), IsInStock, SortOrder.
- **`PrintLogo`:** OwnerGroupId? or OwnerPersonId? (neither: a club logo), Name, SvgMarkup? (raster comes via media owner
  `printLogo` with `MediaItem.OwnerPrintLogoId`), HiddenAt?.
- **`ClothingDesign`:** TemplateId? (null means a free design), Document (jsonb: per print area the
  layers with kind, transform in mm, foil, font, text, outline path, logo id), HeightMm per area
  (computed on the server from path bounds).

**Concurrency:**
- Writes lock the touched variant rows in ascending id order.
- Placing an order takes `FOR SHARE` on the open batch row; opening, editing and cancelling a batch
  take `FOR UPDATE`.
- Every batch check compares against the deadline, not against a job's progress.

**Media:**
- The front and back photos are two owner slots of the media owner `clothingArticle`, with their
  own FKs.
- A `PrintLogo` row is created first, and the raster upload then goes into it.

### Commands and reads (API, `Endpoints/Clothing/`)
- **Member** (`RequireAffiliation`):
  - `GET clothing/catalogue`
  - `GET clothing/articles/{id}`: variants with *vorrätig* / *nicht vorrätig* / *in Sammelbestellung*,
    the batch fact, the open-loan hint, print areas, templates, foils
  - `POST clothing/orders`
  - `GET clothing/orders`: mine, plus my loans
  - `GET clothing/orders/{id}`
  - `POST clothing/order-lines/{id}/cancel`
  - Personalisation phases add:
    - `GET clothing/logos`, `POST clothing/logos`, `DELETE clothing/logos/{id}`
    - the `printLogo` media owner
    - `POST clothing/designs/quote`
- **Manager** (`RequirePermission(clothing.manage)`), under `manage/clothing/…`:
  - **articles:** CRUD, archive, variants, photos
  - **stock:** per-variant counts, receipt, count, write-off
  - **orders:** list and detail, *Ausgeben*, hand-out, payments with undo, cancel
  - **loans:** list, record, return, retire
  - **batches:** open, edit, cancel, ordered, arrived, supplier list
  - Personalisation phases add:
    - **personalisation setup:** settings, foils, templates, print areas, group logos (the group
      admin also, handler gate)
    - **plot:** started / bedruckt on lines, plot files per line, order and batch
- **Every endpoint lands in the same phase pair as its first caller.**
- **Push topics** `ClothingOrders` (member) and `ClothingDesk` (manager) are sent through the outbox
  and listed in `newerTopics` (ADR-0031).
- **Integration:**
  - `ManageHubDetails.Clothing` (nullable)
  - `ToDoKind.LoanToTakeBack` and `ToDoKind.ClothingToHandOut`
  - `StartPanelKind.Clothing`
  - archive preview `OpenLoans` and `OpenOrderLines`
  - `ReferencesToPerson`
  - `ChangedTables` / `DomainChange`
  - a background job that only sends the Bestellschluss push

### Club app — member (`features/clothing`)
One route per screen:
- `/clothing`: shop with category chips and a two-column grid.
- `/clothing/articles/$articleId`: photo or silhouette, front/back, colour, size, stock fact, and
  *Personalisieren* (once phase 11 ships). A sticky *In den Warenkorb* sits at the foot.
- `/clothing/articles/$articleId/template`: template designer.
- `/clothing/articles/$articleId/design`: free plot designer.
- `/clothing/cart`: cart and checkout.
  - The cart is kept on the device per account.
  - *Bar bei Abholung* shows only when the total is above 0; otherwise it reads *Ausgabe bei
    Abholung*.
  - *Bestellen* leads to a confirmation.
- `/clothing/orders` and `/clothing/orders/$orderId`: *Mein Konto*, with orders and *Meine
  Leihgaben*.

Entry is from a More hub row and a Start panel. Every screen has a help sheet.

### Club app — Kleiderwart (`features/manage-clothing`, mobile first)
`/manage/clothing` is a working hub on the beer-hub pattern: master list, panes in a bottom drawer
on phones, master–detail on wide screens. Each child route is one screen:
- **Bestellungen:** a hand-out queue by person (tick lines, *Bar erhalten*, undo), filters for open,
  waiting, ready and handed out, order detail, *Ausgeben*.
- **Artikel:** list and editor (basics, Kaufen/Leihgabe, category, price, visibility, photos,
  colour × size variants). Stock per variant with *Wareneingang*, *Bestand zählen*, *Ausmustern*.
- **Sammelbestellung:** the open batch and its history. Open, stock quantities, supplier list,
  plot ZIP, ordered, arrived with counts, cancel.
- **Leihgaben:** holders by group, *zurückholen* flag, *Leihgabe eintragen*, *Zurückgenommen*,
  *Ausgemustert*.
- **Vorlagen:** print rate, foils, templates, group logos, and print areas on each article's
  mockup.

The hub is reached from the /manage panel and from More › Verwaltung.

## Phases
Each phase leaves the system intact (it builds, tests pass, no half-done migration) and fits a
~120k-token session. Phases are vertical slices: each server phase is followed by the app phase
that calls its endpoints, and each app phase seeds the dev data it checks and lists the ids. The
branch is not released until the last phase. Old builds keep working (ADR-0031): Start kinds,
to-dos, push topics and hub fields are additive only.

### Phase 1 — Glossary, ADRs, catalogue (server)
Goal: the domain words exist, and the catalogue can be kept and read.
- [x] 1.1 CONTEXT.md:
  - Replace **Wardrobe** with **Clothing** (*Klamotten*) and retire its *Avoid* lines (the store
    now sells).
  - Add **Clothing article**, **Variant**, **Clothing stock** (on hand / reserved / free, stock
    movement), **Clothing order** and **order line**, **Clothing payment**, **Sammelbestellung
    (batch order)**, **Loan (Leihgabe)**, **Print area**, **Print template**, **Plot foil**,
    **Print logo**, **Design**, **Plot file**, **Kleiderwart**.
  - Add disambiguation against ticket **Order**, beer **Stock**, hall `Wardrobe` (Garderobe) and
    the add-on "loan" in announcements.
  - Amend **Ledger**, **Archived person** (loans stay open) and **Active in the club** (loans to
    take back).
- [x] 1.2 ADRs:
  - ADR-0052 *Clothing is served from stock unless the Kleiderwart opens a batch order*
    (movement-derived stock, allocation, one open batch, time-decided close).
  - ADR-0053 *A loan ends when the piece comes back, not when its holder is archived*.
  - ADR-0054 *A personalised line carries an outlined design priced by height per print area*
    (fonts named, client outlining, server bounds).
- [x] 1.3 Core and EF:
  - `ClothingArticle`, `ClothingArticleGroup`, `ClothingVariant`.
  - Permission `clothing.manage` (server, web key map, roles hub group).
  - Media owner `clothingArticle` with front/back slots.
- [x] 1.4 Endpoints:
  - Manager: article list, get, post, put, archive, put variants, photo crop/remove.
  - Member: `GET clothing/catalogue` and `GET clothing/articles/{id}`, filtered by audience.
- [x] 1.5 Tests:
  - One class per endpoint.
  - `ClothingSeedBuilder` and expectations.
  - `EnumWireNamesTests`.

Decided in phase 1 (2026-12-15):
- Archived articles are read-only (409).
- A group-only article needs at least one group.
- Loans carry no surcharge.
- Photos have no fixed aspect. The photo side is stored on the media item, so signed URLs can be rebuilt.
- Variants are saved as one ordered grid with a deferrable uniqueness constraint, so sizes can be swapped in a single save.
- **Leihgaben are not personalisable.** A pressed piece could never go back to stock (ruling 13 against ruling 15).
- Live article names do not need to be unique.

### Phase 2 — Stock and orders (server)
Goal: members order, lines reserve or wait, stock moves, receipts serve waiting lines.
- [x] 2.1 `ClothingStockMovement`:
  - On-hand / reserved / free reads.
  - Ascending variant locks.
  - Allocation on every rise in free stock.
  - Manager stock read, *Wareneingang*, *Bestand zählen*, *Ausmustern*.
- [x] 2.2 `ClothingOrder` and `ClothingOrderLine` (one unit, frozen prices):
  - `POST clothing/orders`, `GET clothing/orders`, `GET clothing/orders/{id}`, member cancel.
  - Manager orders list and detail, and cancel.
  - Stock facts and the open-loan hint on the article read.
- [x] 2.3 Readiness function (`LineReadiness`) used by every path.
- [x] 2.4 Tests per endpoint, including the last unit with two orders, cancel freeing a waiting
  line, and a count correction.
- [x] 2.5 Catalogue guards, now that lines exist:
  - A variant that anything references is switched off, never deleted.
  - Its colour and size are locked once it is referenced.
  - The article kind is locked once it has lines or loans.
  - Archiving or switching off is refused while open lines exist (ruling 4).
  - New foreign keys use `ON DELETE RESTRICT`.
  - An `xmin` concurrency token on the article guards the grid PUT against stale clients.
  - A loan article cannot be personalisable: validator plus CHECK constraint.

Decided in phase 2 (2026-12-15):
- Each order line asks for 1–20 units, and an order holds at most 50 units. A Leihgabe article appears at most once per order.
- Stock bookings: up to 500 per booking, and a count of up to 10,000.
- Member reads carry no staff names. Manager and member order DTOs are separate.
- Persons on clothing rows are SET NULL on erase. Variants, lines and orders are RESTRICT.
- The clothing tables join the change feed: `clothingCatalogue`, `clothingStock`, `clothingOrder`.

### Phase 3 — Hand-out, payments, loans, push (server)
Goal: pieces leave the shelf, cash is booked, loans live.
- [x] 3.1 Hand-out of lines: the *HandOut* movement, and Leihgabe lines open loans.
- [x] 3.2 `ClothingPayment` with undo; owed is derived on the order reads.
- [x] 3.3 *Ausgeben* (order handed out at once, plus cash).
- [x] 3.4 Loans: list, record, return (a *Return* movement plus allocation), retire. My loans go in
  `GET clothing/orders`.
- [x] 3.5 Push topics `ClothingOrders` / `ClothingDesk` via the outbox (`newerTopics`, web schema),
  `ReferencesToPerson`, `ChangedTables` / `DomainChange`.
- [x] 3.6 Follow-ups from phase 2:
  - A `VariantsVersion` counter replaces `xmin` as the grid's concurrency token, so photo renders no longer cause false 409s.
  - An idempotency key on `POST clothing/orders` stops double submits from the PWA.
  - A mixed order reads *Teilweise abholbereit* (status `partlyReady`).
  - Archived articles accept counts and write-offs, but no receipts.
- [x] 3.7 Tests per endpoint.

Decided in phase 3 (2026-12-15):
- Owed = price of the non-cancelled lines − live payments.
- A cancel is refused while it would leave more cash paid than the remaining lines are worth. The payment must be undone first.
- *Ausgeben*, payments and loan records carry a request key, so a double tap books once.
- *Ausgeben* may hand out free stock of switched-off variants and archived articles.
- An order served from the shelf at placement gets no member push, only the desk push. Every later ready path pushes.
- Loans record who ended them.
- The loans list shows open loans only.

### Phase 4 — Club app: the store (member)
Goal: a member shops end to end, without personalisation.
- [x] 4.1 `features/clothing`:
  - schemas, requests, reads and domain changes
  - routes `/clothing`, `/clothing/articles/$articleId`, `/clothing/cart`, `/clothing/orders`,
    `/clothing/orders/$orderId`
- [x] 4.2 Shop:
  - Shop grid with category and *Für <Gruppe>* chips, and cards showing the photo or a built-in
    silhouette in the variant's colour.
  - Article page: colour and size pickers, stock or batch fact, *Du hast schon eine*, sticky
    add-to-cart.
- [x] 4.3 Device cart per account; pure cart logic is tested (merge, bounds, loan quantity 1,
  totals). Checkout covers the payment line, *Bestellen* and the confirmation.
- [x] 4.4 *Mein Konto*: orders with one status word, order detail with cancel, my loans.
- [x] 4.5 More hub row, help sheets for every screen, dev seed (ids listed), browser check at phone
  sizes.

Decided in phase 4 (2026-12-15):
- New `@furria/ui` kits: `KkGarment` (11 silhouettes, front and back), `KkProductCard`, `KkLineItem`, `KkSwatchPicker`, `KkSizePicker`, `KkQuantityStepper`.
- `KkScreenAction` gains a count badge (the cart).
- The cart is checked against fresh article data before ordering: stale lines are updated, and lines that are gone are flagged and excluded.
- The request key is derived from the ordered lines. The cart clears on success even after leaving the page.
- Dev seed: articles 1–8 (Kaufen) and 9–11 (Leihgaben, Prinzengarde group 11), variants 1–58, loan 1 (person 49, variant 48), orders 1–2.

### Phase 5 — Club app: Kleiderwart hub, orders and stock (mobile first)
Goal: the Kleiderwart runs daily business on a phone.
- [x] 5.1 `/manage/clothing` working hub with child routes (beer-hub pattern), the /manage panel
  link and the More › Verwaltung entry.
- [x] 5.2 Bestellungen (handed-out and cancelled lists are keyset-paged; the endpoint changes here):
  - hand-out queue by person: tick lines, *Bar erhalten* / undo, cancel
  - filters
  - order detail
  - *Ausgeben*
- [x] 5.3 Artikel:
  - List, then editor (basics, kind, category, price, visibility, photos, variants).
  - Stock per variant with *Wareneingang*, *Bestand zählen* and *Ausmustern*.
  - *Wiederherstellen* for archived articles (unarchive endpoint lands here).
  - The manager read flags an article whose groups are all archived.
- [x] 5.4 Leihgaben (keyset-paged list): holders by group, *Leihgabe eintragen*, *Zurückgenommen*, *Ausgemustert*.
- [x] 5.5 Help sheets, dev seed, browser check on phone and desktop.

Decided in phase 5 (2026-12-15):
- The hub has three tabs (Bestellungen, Artikel, Leihgaben). Each pane is a child route.
- Entry is from More › Verwaltung and the *Mein Konto* screen action. The /manage panel follows in phase 6.
- *Offen* covers orders with open lines or cash still owed.
- The queue filters (open, waiting, ready) load whole; only handed-out and cancelled are keyset-paged.
- Surcharges are set per size.
- Person search is open to `clothing.manage` holders.
- New `@furria/ui` parts: `KkTickBox`, `KkColourDot`.
- Dev seed: orders 4–7 and loans 2–5.

### Phase 6 — Integration (server + club app)
Goal: the store shows up where the club works.
- [x] 6.1 `ManageHubDetails.Clothing` with its /manage panel summary.
- [x] 6.2 To-dos `LoanToTakeBack` (not active, archived included, or out of the article's groups)
  and `ClothingToHandOut`, with their to-do rows in the app.
- [x] 6.3 Start panel `Clothing` (ready / open orders, loans) and its tile.
- [x] 6.4 Archive:
  - Preview and confirmation list open loans (not ended) and open lines (cancelled, units freed).
  - The person screen lists loans.
  - Person erasure cancels open lines through the cancel path, freeing their units.
- [x] 6.5 Tests and browser check.

Decided in phase 6 (2026-12-15):
- **Archiving** cancels open lines newest first, unless the cash already paid would then exceed the remaining lines. Those lines stay open and the Kleiderwart settles them. Archiving is never refused.
- **Erasure** cancels every open line. The cash stays recorded on the order. Open loans stay without a person, and the confirmation lists them.
- **The Start tile** shows only while the member has open orders.
- **To-do links** open the hub pre-filtered: `?filter=ready` for hand-outs, `/loans?toTakeBack=true` for loans.
- **Person detail** fields: `openClothingLoans` and `openClothingLines`.
- **Dev seed:** test person 164 (Klara, archived), orders 8–9, loan 6.

### Phase 7 — Sammelbestellung (server)
Goal: batches of selected articles, from opening to arrival.
- [x] 7.1 `ClothingBatch` with articles and stock quantities:
  - Open: absorbs the waiting lines of its articles.
  - Edit: removing an article releases its lines.
  - Cancel (until ordered).
  - Ordered.
  - Arrived with received counts: lines oldest first, surplus to the shelf, shortfall goes back to
    waiting.
  - Partial unique index and locks.
- [x] 7.2 Order placement routes lines of batch articles into the batch until the deadline. Member
  cancel is allowed until the deadline. The article read carries the batch fact.
- [x] 7.3 Supplier list read.
- [x] 7.4 Bestellschluss push job (records `DeadlinePushedAt`).
- [x] 7.5 Tests per endpoint, including deadline edges and arrival shortfall.

Decided in phase 7 (2026-12-15):
- *Bestellt* may be set while the batch is collecting. It closes the batch at that moment and freezes the count per variant. History and the supplier list read the frozen counts.
- After the deadline, the deadline and the articles are frozen. Stock quantities can change until *Bestellt*. A closed batch can still be cancelled until *Bestellt*.
- Lines a short delivery does not serve turn *wartet* and leave the batch.
- For the Kleiderwart, *wartet* includes batch lines (`inBatchCount` is shown separately). Member status words are unchanged.
- An article in an Open or Ordered batch cannot be archived.
- The member batch fact is `{orderDeadline, expectedDeliveryText}`.
- The deadline push links to `/manage/clothing/batches/{id}`.

### Phase 8 — Club app: Sammelbestellung
Goal: the Kleiderwart runs a batch on a phone.
- [x] 8.1 Sammelbestellung tab:
  - open (article picker, Bestellschluss)
  - stock quantities per variant
  - supplier list (share/print)
  - ordered, then arrived with counts
  - cancel
  - history
- [x] 8.2 Member-facing batch fact on the article page and the cart.
- [x] 8.3 Help sheet, dev seed, browser check.

Decided in phase 8 (2026-12-15):
- The hub tab reads *Sammeln* so all four tabs fit at 390 px. Panes keep the full word.
- The supplier list can be shared, copied or printed (new `KkPrintSheet`).
- The arrival preview uses live open lines per variant (`openLineCount`).
- Dev seed: batch 1 (arrived), 2 (ordered), 3 (open until 12.01., articles 1, 2, 5). Klara (person 164) is restored as an active member.
- Polish for phase 13:
  - Black colour dots look hollow in dark mode.
  - A cancelled order card reads "0,00 €".
  - The order card's chevron sits on its own row.

### Phase 9 — Personalisation setup (server)
Goal: the Kleiderwart can describe what may be printed where.
- [x] 9.1 `ClothingSettings` (print rate), `PlotFoil`, `PrintTemplate` and its slots, and
  `PrintArea` per article, each with manager endpoints.
- [x] 9.2 `PrintLogo`:
  - Group logos, managed by the manager or the group admin (handler gate).
  - Member logos: SVG through `SvgSanitizer` with a size cap; raster through the media owner
    `printLogo`.
  - Hide instead of delete.
- [x] 9.3 Tests per endpoint.

Decided in phase 9 (2026-12-15):
- A retired foil is hidden, not deleted, while templates use it.
- Text slots take 1–30 characters, number slots 1–3. Logo slots carry no font.
- Print areas are allowed on personalisable articles only.
- SVG logos are capped at 256 KB and need a `viewBox`. Raster logos are PNG, JPEG or WebP.
- Hiding a logo keeps it for existing designs.
- Logos for a group can be managed by the Kleiderwart or that group's admin.
- Members see their own logos plus the logos of their current groups.

### Phase 10 — Club app: Vorlagen and the garment stage
Goal: setup works in the hub, and the shared garment stage exists.
- [x] 10.1 Shared garment stage: mockup photo or silhouette, front/back, print areas mapped in mm.
- [x] 10.2 Vorlagen tab:
  - print rate
  - foils
  - templates with slots
  - group logos, also from the group hub for group admins
- [x] 10.3 Print-area editor on the article editor: drag the rectangle on the stage and set the
  maximum size.
- [x] 10.4 Help sheets, dev seed, browser check.
- [x] 10.5 Server: a retired foil can be put back in use (endpoint for the Vorlagen tab).

Decided in phase 10 (2026-12-15):
- Print rectangles are fractions of the square view plate the shop shows the photo in (object-fit
  contain), not of the photo itself. Replacing a photo with one of another shape means the
  Kleiderwart re-checks *Druckstellen*; a forced square crop was rejected as needless friction.
- A restored foil stays *nicht vorrätig*; the foil pane opens so *Vorrätig* is switched on there.
- The print-area and template panes have no unsaved-changes guard, like every other hub pane.
- The editable stage keeps `touch-action: none`; whether the page still scrolls well on phones is
  checked on a device in 13.1.
- The garment stage is `KkPrintStage` in `@furria/ui`; `printAreaFrameOf` / `pxPerMmOf` give
  phases 11–12 the mm scale per area.

### Phase 11 — Designs and template personalisation (server + club app)
Goal: a member personalises from a template, the Kleiderwart plots it.
- [x] 11.1 Server:
  - `ClothingDesign` document and validation: layers inside their areas, foils in stock, logos
    visible to the orderer, template slots filled.
  - SVG path-bounds parser (tested) and the height/price quote endpoint.
  - Designs on order lines, with the price frozen.
  - Readiness requires *bedruckt*; tests cover all three ready paths.
- [x] 11.0 Server follow-ups from phase 9:
  - Templates and foils are deleted only while nothing references them; otherwise they are retired. A design's `TemplateId` is set to null on delete. Designs keep their own copy of fonts, foils and layers.
  - Raster logos still waiting for their image are shown to their owner as *pending*, so the upload can be retried or the logo hidden.
  - A sweep removes image-less logos older than one day.
  - The manager foil list always shows retired foils (a retired foil whose last template is gone
    is deleted outright instead of vanishing from the list).
  - Group logo counts come from a summary read without SVG markup (the Vorlagen tab must not
    download every group's logos).
- [x] 11.2 Server: plot builder (mm SVG per line and area, one group per foil, raster marked
  *Druck*), *Plot begonnen* / *bedruckt* endpoints, downloads per line, per order and per batch
  as a ZIP.
- [x] 11.3 App:
  - plot font loader with outlining: opentype.js catalog dependency plus the four OFL font files;
    bundle check with `pnpm build`
  - template designer: template, logo picker plus *Eigenes Logo hochladen*, name and number,
    foil, live preview, quote, add to cart with design
  - *Personalisieren* entry on the article page
- [x] 11.4 App:
  - cart and order lines show the design and its price
  - Kleiderwart order detail shows the design, *Plot begonnen* / *bedruckt* and the plot
    downloads
  - plot ZIP on the batch tab
- [x] 11.5 Pure tests for slot text fitting (the app shows the server quote, no price rounding of its own). Help sheet, dev seed,
  browser check.

- [x] 11.6 Server follow-ups from phase 11a:
  - Order reads carry a slim stored design summary (areas, heights, prices, layer kinds and
    texts) and never load the jsonb document; the geometry comes from a design read for the
    member (own lines) and the Kleiderwart.
  - Placing an order with a design sends the quoted print price; a different current price is
    refused (409) so the app quotes again.
  - Personalisation is refused until a print rate above 0 is set; the article read says whether
    it is offered.
  - *Plot begonnen* and *bedruckt* can be undone while the line is not handed out.
  - The manager orders queue gets a *Zu bedrucken* filter (designed lines holding their unit,
    not yet bedruckt).
  - Erasing a person blanks the text and outlined text paths of their designs on kept lines.

Decided in phase 11a (2026-12-15):
- Invalid designs answer 422. Arcs are refused in paths (opentype.js never emits them); bounds
  are the exact curve extrema after the layer transform.
- A layer is translate → rotate → scale in mm from the area's top-left; a logo is a box the logo
  is fitted into; a layer may stick out of its area by 0.1 mm.
- The area height is rounded to 0.01 mm, then the price is rate × whole cm rounded up.
- One design per ordered item, shared by its n lines; designed lines may repeat a variant.
- A design keeps its own copy of area, foil, logo and template facts, so later changes to the
  setup never change an ordered design. Foils it uses are listed in `clothing_design_foil` and
  are retired, not deleted.
- A template slot's foil is the default; the member may pick any vorrätig foil.
- A vector logo is cut in one foil; a raster logo has no foil and lands in the *Druck* layer.
- *bedruckt* needs the unit on hand; *Plot begonnen* does not, so plots can be cut before a
  batch arrives. A cancelled bedruckt line is written off, not freed.
- Order and batch ZIPs hold open lines; a single line downloads in any state. ZIPs are built in
  memory — club volumes are tens of lines.
- Pending raster logos show only to their owner and to group-logo keepers; an hourly sweep
  deletes image-less logos older than a day.

- [x] 11.7 Follow-ups from phase 11b:
  - A logo layer's box follows the logo's aspect ratio (SVG viewBox or the image's natural size),
    so a wide, short logo is priced by its real height.
  - Each text slot of a template carries a text height in mm, set by the Kleiderwart; the member's
    text is set at that height and only shrinks when it would not fit the area's width. The price
    of a template design no longer depends on the length of the name.
  - The *fertig* push goes out once per line: undoing and setting *bedruckt* again sends nothing.
  - Members can hide their own uploaded logos.
  - Dev seed of designed orders; browser check of the refusal path, the raster upload and the group
    logo picker.

Decided in phase 11b (2026-12-15):
- A changed print price is refused with the error field `printPriceChanged`; the cart quotes
  every design again, stores the new prices and shows a notice.
- Order list and detail reads carry the stored design summary; the geometry comes from
  `…/orders/{id}/lines/{lineId}/design` (member and manager).
- Undo routes are `DELETE manage/clothing/order-lines/{lineId}/plot-started` and `…/printed`;
  undoing *Plot begonnen* needs *bedruckt* undone first.
- *Zu bedrucken* (`toPrint`) lists orders with an open designed line that holds its unit and is
  not bedruckt.
- Cart lines are keyed per variant or per design, so one variant can sit in the cart once per
  design. The designer lives at `/clothing/articles/$articleId/template`.
- Plot fonts are the @fontsource woff files parsed by opentype.js in a lazy chunk.

- [x] 11.8 Follow-ups from phase 11c:
  - Text is set so its capital height matches the slot height, and shrinks only when its ink would
    exceed the slot height or the area width (so "anna" and "Anna" come out the same size).
  - The batch read carries the count of open designed lines; the batch plot ZIP button shows only
    when there are any.
  - A cart design whose foil, logo or template no longer fits (retired foil, hidden logo, template
    changed: 422 at order time) marks the line *Design neu anlegen*, opening the designer prefilled.
  - A raster logo whose image cannot be read is shown as unavailable in the logo picker.
  - A logo without artwork no longer blocks a ZIP: its place becomes a dashed box in the *Druck*
    layer, like a missing raster original.
  - Hub pane deep links (`/manage/clothing/orders/$id`, `/manage/clothing/print/…`) open their
    pane on first load.

Decided in phase 11c (2026-12-15):
- The slot text height is a whole mm from 10 to 300 on text and number slots (60 and 200 by
  default); a template design's text may be at most 0.5 mm taller. The app aims 0.02 mm below it
  so rounding never bills an extra cm.
- The *fertig* push is marked per line (`ReadyNotifiedAt`) on every ready path.
- Members hide their own logos through `DELETE clothing/logos/{id}`; a hidden logo makes cart
  lines using it unavailable.
- Smaller text than the slot height is billed by its real height; that is fair, not a leak. A
  logo box shorter than the logo cannot happen: the logo is fitted inside the box and the box is
  priced.
- The plot files download fetches with the token and saves through the share sheet on iOS.
- The queue and the paged order history now use separate cache keys (the queue showed empty).

### Phase 12 — Club app: free plot designer
Goal: a member designs freely inside the print areas.
- [x] 12.1 Designer canvas on `KkFloorPlan`:
  - text, logo and shape layers
  - move, scale and rotate, clamped to the area
  - undo/redo (`PlanHistory`)
- [x] 12.2 Phone layout on `KkPlanTouch`: canvas, float action bar, and a tray with Text, Logo,
  Form and Ebenen, plus foils, fonts and front/back. Desktop layout on `KkPlanDesk`.
- [x] 12.3 Saving outlines the text and adds the design to the cart, with a live quote.
- [x] 12.4 Help sheet, browser check at phone sizes, and a check by eye of a free design's plot
  file.

Decided in phase 12 (2026-12-15):
- The free designer lives at `/clothing/articles/$articleId/design`; the article page offers
  *Mit Vorlage* and *Frei gestalten* side by side.
- Editor layers are kept by their centre and converted to the wire's translate → rotate → scale;
  every change is clamped into the area (5 mm minimum side, 20 layers per area). Rotation snaps
  to 90° near the axes.
- Shapes are rectangle, circle, star and heart, built from lines and cubics only.
- Two fingers on the selected layer move, scale and rotate it; elsewhere they zoom the view
  (`KkFloorPlan` pinch hooks, optional, the hall planner is unchanged).
- The default foil is the vorrätig foil with the most contrast to the garment colour.
- *Design neu anlegen* reopens the matching designer prefilled and replaces the cart line.
- The hub pane deep links open on first load; the earlier sighting was a stale dev server.

### Phase 13 — Finish
- [x] 13.1 Screenshot pass of every screen (phone and desktop, light and dark); fix what it finds.
- [x] 13.2 Old-build check (ADR-0031): the previous app build against the new API.
- [x] 13.4 `PrintLogoKeeper` and its hook move into their own print-logos feature (group hub and
  manage-clothing both use it).
- [x] 13.5 Designer follow-ups from phase 12:
  - One shared module for what both designers repeat (cart item, logo choice, garment photo,
    colour/size/quote/add-to-cart).
  - Text layers keep their intended height, so typing and deleting letters does not shrink the
    text for good.
  - A template design whose template is no longer offered opens the free designer instead.
  - The design is stringified once per debounce, and the designer context is split.
  - Refused orders re-quote only on design refusals, a few at a time, and a successful quote
    clears the mark.
  - Desktop keyboard: arrow-key nudge, Delete, Ctrl+Z / Ctrl+Shift+Z, focusable layers.
- [x] 13.6 Follow-ups from 13.5:
  - Layers that cannot be restored into a designer (logo gone or unreadable, foil retired) are
    named in a notice on the designer; the member decides by saving or leaving.
  - The free designer page hook is split (restore, layer commands, view); foil swatch helpers
    live once in `design-garment.ts`.
  - The server marks design refusals with their own error field `designRefused`, and the cart
    re-quotes only on that field or `printPriceChanged`.
- [x] 13.7 Last fixes from 13.1/13.2:
  - A template design reopened in the free designer keeps its text size and quotes again
    (today the name comes back far too large and the quote answers 422).
  - The dark-mode sheen on colour dots only applies to near-black colours.
  - The restore notice can be dismissed and does not flicker while a logo is measured.
  - `@furria/api-client` tests a 404 with and without an error body.
  - Doubled headings removed (order number, *Druckpreis*, supplier-list title); dev seed print
    areas on the T-shirt corrected (Brust links off the seam, Rücken areas not overlapping).

Decided in phase 13 (2026-12-16):
- Design refusals carry the error field `designRefused` (404 included: a 404 with a field has a
  body and counts as a refusal). Article-level refusals (hidden, archived, not personalisable,
  no print rate) stay plain `conflict`.
- Old builds (13.2): main's build walks Start, manage hub, person, more and profile against the
  new API with no parse error; unknown Start panels, to-do kinds and the manage-hub `clothing`
  field are dropped. Old builds have no clothing store, so refused cart lines never reach them.
- The editable print stage lets the page scroll and only holds a touch that starts on an area.
- A cancelled order card shows no price; the owed amount is muted, not red.
- A slot whose default foil matches the garment colour stays as ruled (the slot foil is the
  default); the member picks another foil.
- [x] 13.3 RFC status done, docs synced. The dev clothing data (articles, orders, batches, designs, Klara as test member) stays in the dev DB as the test base for device checks.

### Phase 14 — Feedback of 2026-12-17
- [x] 14.1 The SVG/PNG hint under the logo pickers is gone; the help sheet names the formats.
- [x] 14.2 The hand-out queue never re-orders: oldest first, lines in article order, persons keep
  their place while the screen is open, handed-out lines keep their row and tick.
- [x] 14.3 Server: template parts (fixed text, fixed club logo, group name, member fields) with a box
  inside the print area, several per area; club logos; design checks per part.
- [x] 14.4 Club app: visual template editor (drag and resize on the print area), club logos in the
  Vorlagen tab, member designer fills only the open fields.

Decided in phase 14:
- The box replaces the text height in mm: text fills its box and shrinks to its width. The
  migration turns old text heights into boxes.
- Fixed parts keep their foil. Group name and member fields may take any foil in stock.
- One group: its name is set at once. Several: the member picks. None: the template cannot be used.
- Emojis in a group name are not plotted.
- A club logo used by a template cannot be hidden. Members cannot use club logos in free designs.
- Parts are stored in reading order (area, top, left); members see their fields in that order.

## Risks & alternatives
- **Client-side text outlining** trusts the member's device for the cut paths. The server checks
  bounds and area, not glyph shapes. Server outlining was rejected because it needs a
  font-rendering library with an open licence question. A broken path only affects that member's
  order.
- **Raster logos cannot be cut.** They print as print-and-cut, or the Kleiderwart traces them by
  hand. Auto-tracing was rejected for v1 because its quality is unpredictable.
- **Stock as a sum of movements** costs one aggregate per variant. Counts are small, and an index
  on (variant, kind) covers it. A stored count was rejected: it drifts and hides who changed what.
- **A single open batch.** Parallel batches (two suppliers) were rejected until a second supplier
  exists.
- **The device cart** is lost when the device changes. A server cart was rejected because orders
  are quick and a cart is not club data.
- **One unit per line** makes orders for ten shirts ten lines. The UI groups equal lines back
  together. Quantities with per-unit sub-states were rejected as two models in one.

## Out of scope
- PayPal or any online payment (ruled 2026-12-15).
- Orders for children or family (no household model yet).
- Order mails, WhatsApp posts for batches, club assistant facts about orders.
- Member-initiated returns or exchanges of bought items. The Kleiderwart cancels or swaps at
  hand-out instead.
- Auto-tracing raster logos.
