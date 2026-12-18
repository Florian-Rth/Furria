# Furria — FCC Club Platform

The digital platform of the Furrscher Carnevals Club e.V. ("FURRIA"): public website,
internal club app for members, and a guest-facing event web app. One backend serves all three.

## Language rule — English everywhere, German only on screen

**Docs, plans, ADRs, comments, identifiers, commit messages and chat are English.** The only
German in this repo is **user-facing copy** — the strings a visitor or member actually reads
([ADR-0002](docs/adr/0002-german-only-ui.md)) — plus proper names (the club's name, the village
Großfurra, the carnival call). Tests may quote German copy because they assert on what the
screen says.

This glossary is the **single translation**. Every term below has one canonical English name
(bold) — use it in prose and code, never a synonym and never the German word. The *UI copy*
line gives the German word the screens use; it exists so copy stays consistent, not as a second
name for the concept. When a German domain word is not in this file, add it here before using an
English rendering anywhere else, so two translations never drift apart.

### Quick reference

| Canonical term | UI copy (German) | Code |
|---|---|---|
| person | Person | `Person` |
| member | Mitglied | — (derived) |
| membership | Mitgliedschaft | `Membership` |
| membership pause | Ruhezeit | `MembershipPause` |
| fee reduction / basis | Beitragsermäßigung / Grundlage | `FeeReduction`, `FeeReductionBasis` |
| group | Gruppe | `Group` |
| group kind | Gruppenart | `GroupKind` |
| group tool | Werkzeug | `GroupTool` |
| act kind | Art (of an act) | `ActKind` |
| group profile | Steckbrief | — |
| founded year | Gründungsjahr | `FoundedYear` |
| group tone | Gruppenfarbe | `GroupTone` (`#RRGGBB`) |
| usual training time | Übliche Trainingszeit | `UsualTrainingTime` |
| training (planned) | Training | `CalendarEntry` of kind `Training` |
| anniversary | Jubiläum | — (derived) |
| group membership | Zugehörigkeit | `GroupMembership` |
| group admin / function | Gruppen-Admin / Funktion | `GroupAdmin`, `Function` |
| membership application / admission | Beitrittsantrag / Aufnahme | `MembershipApplication`, — |
| intake | QR-Anmeldung | `Intake` |
| role / permission | Rolle / Berechtigung | `Role`, `RolePermission` |
| role holding / holder | Inhaberschaft / Inhaber | `RoleHolding` |
| board / board office / board seat | Vorstand / Vorstandsfunktion / Vorstandssitz | `BoardOffice`, `BoardSeat` |
| contact details | Kontaktdaten | — |
| portrait | Porträt | `Person.Portrait` (`MediaItem`) |
| group picture | Gruppenbild | `Group.Picture` (`MediaItem`) |
| account / invitation | Account / Einladung | `Account`, — |
| passkey | Passkey | `account_passkey` (Identity) |
| access recovery | Zugang wiederherstellen | `InvitationPurpose.Recovery` |
| claim window | Anmeldefenster | — |
| adoption / claim-in | Diese Person übernehmen / — | — |
| club | Verein | — |
| club hub / group hub / management | Verein / Gruppe / Verein verwalten | `club`, `group-hub`, `manage` |
| events workbench | Veranstaltungen | — |
| tile | Kachel | — |
| Start / to-do | Start / Zu erledigen | `start`, `ToDoKind` |
| active in the club | im Verein aktiv | — (derived) |
| her dates: concerns / runs / expected | — | `CalendarTies` |
| session ordinal | „deine 13. Session" | `SessionOrdinal` |
| carnival call | Narrenruf | `CarnivalCall…` |
| join in (the "get involved" call to action) | Mitmachen | `JoinIn…` |
| master data (a person's or club's base record) | Stammdaten | — |
| appointment (retired — say **calendar entry**) | Termin | — |
| session / season opening | Session / Eröffnung | `Session`, `ClubSession` |
| session record | Sessionseintrag | `Session` |
| motto / motto stage | Motto / Motto-Bühne | — |
| session logo | Sessionslogo | — |
| chronicle | Chronik | — |
| session medal | Orden | — |
| event | Veranstaltung | `Event` |
| dress rehearsal | Generalprobe | `Event.IsDressRehearsal` (ADR-0050) |
| in preparation / published | in Vorbereitung / veröffentlicht | `Event.PublishedAt` |
| event step / current step | Schritt / aktueller Schritt | `EventStep`, `EventReadiness` |
| running order | Ablauf | — |
| hall / hall builder | Saal / Saal zeichnen | `Hall` |
| table plan | Tischplan | `TablePlan` |
| table type | Tischart | `TableType` |
| table row / table group | Tischreihe / Tischgruppe | `TableRow`, `TableGroup` |
| chair area / seating mode | Stuhlbereich / Bestuhlung: Bequem, Maximal | `SeatingMode` |
| aisle / too-small gap / overlap | Gang / Engstelle / Überschneidung | — |
| seating standard | Tische & Stühle | `SeatingStandard` |
| live direction | Live-Regie | — |
| calendar entry | Kalendereintrag | `CalendarEntry` |
| owner / audience | Eigentümer / Für wen | `Owner…`, `CalendarEntryAudience` |
| add-on (calendar entry) | Funktion | `CalendarEntryAddOn` |
| participating groups (add-on) | Mitwirkende Gruppen | `CalendarEntryGroup` |
| attendance response | Zu-/Absage | `AttendanceResponse` |
| venue / city / note | Ort / Stadt / Hinweis | `Venue` |
| key holding | Schlüssel | `KeyHolding` |
| clothing (the club's store) | Klamotten | `Clothing…` |
| clothing article: buy / loan | Artikel: Kaufen / Leihgabe | `ClothingArticle` (`Kind`: `Sale` / `Loan`) |
| variant (colour × size) | Farbe, Größe | `ClothingVariant` |
| clothing stock: on hand / reserved / free; stock movement | Bestand / reserviert / frei; Wareneingang, Bestand zählen, Ausmustern | `ClothingStockMovement` |
| clothing order / order line | Bestellung | `ClothingOrder`, `ClothingOrderLine` |
| clothing payment | Bar erhalten | `ClothingPayment` |
| batch order | Sammelbestellung | `ClothingBatch` |
| loan | Leihgabe | `ClothingLoan` |
| print area / print template / plot foil / print logo | Brust links, … / Vorlage / Folie / Logo | `PrintArea`, `PrintTemplate`, `PlotFoil`, `PrintLogo` |
| design / plot file | Personalisieren / Plotdatei | `ClothingDesign`, — |
| Kleiderwart | Kleiderwart | `clothing.manage` |
| ticket | Karte | `Ticket…` |
| order (tickets) | Bestellung | `Order` |
| online sales | Online-Kartenverkauf | — |
| presale place / opening hours | Vorverkaufsstelle / Öffnungszeiten | `EventPresalePlace`, `VenueOpeningSlot` |
| presale | Vorverkauf (VVK) | — |
| ticket exchange | Kartenbörse | — |
| news / news post / news category | Aktuelles / Meldung / Kategorie | `NewsPost`, `NewsCategory` |
| news workbench | Aktuelles (club app) | — |
| draft / published / withdrawn (news post) | Entwurf / veröffentlicht / zurückgezogen | — |
| pending changes (news post) | Änderungen offen | — |
| lead post (the news post opening the page) | Aufmacher | `NewsLead…` |
| announcement | Aushang | `Announcement` |
| gallery / album | Galerie / Album | `Gallery`, `Album` |
| media store / media item | — | `MediaItem` |
| picture slot / website picture | Bildplatz / Websitebild | `PictureSlot`, `WebsitePicture` |
| fee | Beitrag | — |
| ledger | — | — |
| general meeting | Mitgliederversammlung | — |
| seat allocation | Sitzplatzvergabe | — |
| entry check | Einlasskontrolle | — |
| honorary membership | Ehrenmitgliedschaft | — |
| group directory (the club app's list of all groups) | Gruppenverzeichnis | — |
| person management | Personenverwaltung | `manage-persons` |
| maintain / upkeep (a screen's edit action; role names like *Gruppenpflege* are club data) | Pflegen / -pflege | — |
| vacant (a role or office nobody holds) | unbesetzt | — |
| session number | Sessionsnummer | — |
| storeroom | Lager | — |
| summer event (the members-only summer party) | Sommerfest | — |
| motto stage states: teaser / running / resting | Teaser / Läuft / Ruhe | `KkMottoStageState` |
| door sales | Abendkasse | — |
| beer list | Bierliste | — |
| Jeck-Check / statement / stance / admission ages | Jeck-Check / Aussage / Haltung / Aufnahmealter | `GroupMatcher`, `MatcherStatement`, `Stance`, `AdmissionAgeBand` |
| privacy policy | Datenschutzerklärung | — |

**Carnival vocabulary** — use these English names in prose; the German only appears as copy or
as the literal name of one of the club's groups or evenings:

| English | German | | English | German |
|---|---|---|---|---|
| dance guard | Tanzgarde / Garde | | gala session | Prunksitzung |
| children's guard | Kindergarde | | children's carnival | Kinderfasching |
| Council of Eleven | Elferrat | | Rose Monday parade | Rosenmontagsumzug |
| men's ballet | Männerballett | | Ash Wednesday | Aschermittwoch |
| show dance | Showtanz | | carnival club | Karnevalsverein |
| carnival speech | Büttenrede | | carnival season ("the fifth season") | Session ("die fünfte Jahreszeit") |
| beer guard | Biergarde | | carnival | Karneval / Fasching |
| women's carnival day | Weiberfastnacht | | Rose Monday | Rosenmontag |
| carnival Tuesday | Fastnachtsdienstag (its night: Kehraus) | | | |

Office names follow the same rule: president (Präsident), treasurer (Kassenwart / Finanzen),
secretary (Schriftführerin), drinks warden (Getränkewart), managing director (Geschäftsführer),
trainer (Trainerin), speaker (Sprecher), commander (Kommandantin).

## Terms

### Identity (locked model — three independent layers, never collapse them)

**Person**:
A human in the club's master-data registry — name, contact, address. The root everything
hangs off. Every **member** is a person; not every person has an **account** — and since
2026-08-18 not every person is club-affiliated: public self-registration (see **account**)
creates persons with no **membership**. Whether a person is **affiliated** at all is derived,
at the moment it is asked, from the relationships that are running (she holds a membership,
belongs to a group, or holds a role), never stored as a flag.
_UI copy_: Person
_Avoid_: user, contact, profile

**Member**:
A person whose **membership** is running. Not an entity of its own — "is a member" is derived
from the membership periods.
_UI copy_: Mitglied
_Avoid_: user, gating a surface on "is a member" (see **permission**)

**Membership** (`Membership`):
Layer A — a person's **dated period** of club membership: a start (joining) and, once over, an
end (leaving). Several per person over a lifetime, at most one open at a time; a period has
**no kind and no stored status** (the membership type was retired 2026-09-10, see flagged note).
The state is derived: **active** / **paused** / **ended** / **none** (`MembershipState`).
**Member since** is the start of the earliest period that has begun — a resignation and a later
rejoining never reset it. Ending a membership closes the period, it never deletes it (pinned
2026-09-10, CA-P1 fresh shaping).
_UI copy_: Mitgliedschaft; states *aktiv* / *ruht* / *beendet* / *kein Mitglied*; *Mitglied seit*,
*Beitritt*, *Austritt*, *Kündigung*, *Wiedereintritt*
_Avoid_: subscription, type / kind (retired), storing the state

**Membership pause** (`MembershipPause`):
A pause inside a running membership, counted in **whole sessions** and never in days: a member
takes a session — or several, open-ended — off. The membership is untouched, no resignation
happens, and it resumes without a new **membership application**. While today's session lies
inside a membership pause the membership is *paused* — that state is derived, never stored. A
membership pause carries **no reason**; the club never asked for one (pinned 2026-09-10, CA-P1
fresh shaping).
_UI copy_: Ruhezeit
_Avoid_: **passive** (the word previously used for this — it wrongly implied a fourth membership
type), inactive, resignation, reason (as a field)

**Fee reduction** (`FeeReduction`):
A dated reason a person pays less — its **basis** is **minor / school / apprenticeship /
studies** (`FeeReductionBasis`) — recorded for a span of sessions. It is a fact of its own and
not a tier: *youth* used to be a membership type and is one of these instead. The basis is
**stated, never derived** from the date of birth, and a fee reduction always has an end — it
expires on its own, so the proof is renewed (pinned 2026-09-10, CA-P1 fresh shaping).
_UI copy_: Beitragsermäßigung; basis *Grundlage*: minderjährig / Schule / Ausbildung / Studium;
proof *Nachweis*
_Avoid_: discount, reduction (alone), **youth** (as a membership type), reason (the field is
**basis** — "reason" was the membership-pause field the club never wanted)

**Group** (`Group`):
Layer B — a performing or organisational unit (the dance guard, the Council of Eleven, …).
Person↔group is many-to-many, groups are freely created and archivable. A member in **no** group
is normal — membership and group are independent axes. Each group decides for itself whether it
is **currently looking for new members**; that openness is the group's own setting and the
public website shows it. **There are no open, drop-in trainings** — nobody can simply turn up;
an inquiry always comes first. **Group membership requires no membership** (decided 2026-09-03,
backend kickoff): a person can belong to a group — and be its **group admin** — without being a
member. Consequence for every club-app surface: access is gated on **account + groups + roles,
never on "is a member"**; member-only surfaces (general meeting, fee) are explicit, deliberate
exceptions, not the default.

Since CA-P6 a group also carries a **group profile it maintains itself**
([ADR-0014](docs/adr/0014-the-group-hub-writes-its-own-record.md)): its **group kind**, a
**founded year** — a year, never a date, because nobody remembers the day the beer guard
formed — a **group tone** and its **usual training times** (`UsualTrainingTime`), each
`(weekday, time, duration, venue)`. The **anniversary** is *derived*
from the founded year at every fifth year and never stored; a club that celebrates a 13th
anniversary celebrates nothing. The group tone is any colour picked in the shared colour picker —
one of ten suggested presets or a free colour — and travels as `#RRGGBB`; the app derives readable
shades from it. The presets stay clear of the status tones (green = ok/paid, gold = warning, red =
action), but a free colour may land near one, so status is never read from a group tone alone. A
role coin's tone is the same kind of colour.
A group is a **management group** (`Group.IsManagementGroup`, off by default) when `groups.manage`
marks it as one the club only keeps for its own organising (a board round, a planning team) — not
a dance group or any other group of the club's life. It keeps its members, admins, hub and
calendar, but it is left out of the public website, of every *we have n groups* count and of the
**Sessionsauftritte**: no act can be filed under it, and its acts leave the planners' catalogue
(ruled 2026-11-23).
_UI copy_: Gruppe; Steckbrief, Gründungsjahr, Gruppenfarbe, Übliche Trainingszeit, Jubiläum, Verwaltungsgruppe
_Avoid_: team, squad, gating anything on membership by default, recurring appointment /
recurrence rule (for the usual training time), storing the anniversary, age group (ruled out
2026-09-21 — the name and the description say it, and it would lie about the children's guard's
43-year-old trainer)

**Group kind** (`GroupKind`):
What a group *is* — dance guard, show dance, men's ballet, singing, carnival speech, music,
sketch, organisation. A named, archivable record the club composes itself, exactly as it composes
its roles, venues and board offices; it is never a code constant (ruled 2026-09-21, CA-P6
shaping). One group kind per group. It groups the public website's group presentation and the
club app's group list. *Organisation* gathers the groups that keep the club running — the Council
of Eleven, tech, kitchen. Every group kind **is also an act kind** of the same name (ruled
2026-12-01), and it switches its **group tools** on and off; a group without a kind has no tools.
_UI copy_: Gruppenart (values: Tanzgarde, Showtanz, Männerballett, Gesang, Büttenrede, Musik,
Sketch, Organisation)
_Avoid_: category, type, division, treating it as an enum in code

**Group tool** (`GroupTool`):
A part of the club app a group has **because of its group kind** — the first is the
**Probenraum**, a later one a Büttenrede studio. The tools are a fixed set the app brings; which
of them a group kind has is the club's own setting, each one switched on or off per kind, and a
group has exactly the tools of its kind (ruled 2026-12-01). Switching a tool off — or moving a
group to a kind without it — hides what the group made with it and never deletes it; switched back
on, it is all there again.
_UI copy_: Werkzeuge
_Avoid_: Funktionen (that is the calendar add-ons), feature, module, deriving a tool from the act
kind

**Act kind** (`ActKind`):
What an **act** is, for planning the evening — one list the club composes. **Every group kind is
an act kind** of the same name: it is renamed and archived with its group kind and never edited as
an act kind of its own. The planners add **own act kinds** for acts without a group — *Ehrung*,
*Begrüßung*, *Gastauftritt*. An act kind may carry *nicht hintereinander* (*Muss* or
*Möglichst*): no two of its acts in a row, in every evening's running order; a single evening may
pause it like an act wish (ruled 2026-12-01). An act kind decides nothing but planning — no
training, no session.
_UI copy_: Art; *Arten* (in Sessionsauftritte); *nicht hintereinander*
_Avoid_: a fixed set of act kinds in code (Tanz, Rede, Musik, Show retired 2026-12-01), mapping a
group kind to an act kind, *Art verteilen* as a rule of one evening (retired 2026-12-01), a
built-in warning for two speeches in a row (retired 2026-12-01)

**Membership application**:
A visitor's request to become a member, submitted on the public website. It is **not** a
membership and its sender is **not** a member — the club still decides on the admission.
Carries no account and no invitation (see **account**: member ≠ account). Only someone who has
reached the club's **age of consent** applies, and for herself — no guardian applies on a child's
behalf; a younger child joins by asking the club, which records her by hand. It reaches the club
only once its sender **confirms** it from the inbox she gave — an unconfirmed one is gone after 48
hours. A confirmed application **lives only until it is decided**: an **admission** carries its details into the registry, a
decline — which also disposes of spam and withdrawals — deletes it, and an undecided one waits
until someone decides (ruled 2026-10-02, L4 shaping).
_UI copy_: Beitrittsantrag; *Antrag bestätigen*; *Ablehnen*
_Avoid_: sign-up, registration, application (alone), calling the sender a member

**Admission**:
The club's decision to accept a **membership application**, dated by its **admission date** —
never before she applied, and possibly still to come. Deciding applications is a **permission** of its own, apart from person
management: its holders see the applications, are told when one arrives, and admit without
needing any other right. An admission opens her **membership** from the admission date — on a new
**person**, or on the one the registry already holds for her: whoever admits her is shown every
person sharing her email, or her name and birth date, and decides which, if any, she is; nothing
is matched on its own. On an existing person the application only fills what the registry lacks,
and a former member keeps her *Mitglied seit*; someone whose membership is running cannot be
admitted again. Whoever admits her also invites her, in the same act, **when she is eligible
that day**; otherwise she is invited like anyone else once she is. An applicant who is **under 18
on the admission date** cannot join on her own word: whoever admits her first confirms that her
guardian has consented, and that confirmation is recorded with its author (ruled 2026-10-02, L4
shaping). The admission is recorded on the membership it opens — when, by whom, and whether a
minor's consent was confirmed — and outlives the application (built 2026-10-02, L4 S5).
_UI copy_: Aufnahme; *Aufnehmen*; *Aufnahmedatum*; *Das ist sie*; *Neue Person*; *ist bereits
Mitglied*; *minderjährig*; *Einwilligung der gesetzlichen Vertretung liegt vor*
_Avoid_: approval, confirmation, onboarding, calling the admission date "joined" before it arrives,
**adoption** (that is the unaffiliated-duplicate rule; an admission may land on any person)

**Role** (`Role`):
Layer C — a named office with a set of **permissions** (president, finance, drinks warden,
admin, …). **Roles are created in the app** — a role, its permissions and its holders are club
data; only the set of permission *keys* stays a code constant, because the code must know what
it enforces (renamed from **office** — German *Amt* — and pinned 2026-09-11, CA-P1, overruling
the earlier "offices are NOT freely created"). **Group admin** is not a role — it is its own,
group-scoped resource. There is **no built-in "board" super-role**; if the club wants one it
creates a role and gives it the keys, like any other.
_UI copy_: Rolle
_Avoid_: **office** / *Amt* (renamed 2026-09-11), board (as a right — the body itself is
recorded, see **board**), position, job

**Permission** (`RolePermission`, permission keys):
A single targeted right (key + area). **Every gate in the app is a permission** — no surface is
ever gated on "is a member" directly. A person's effective keys come from **two sources**:
granted to a **role** through the rights matrix (she has it for as long as she holds the role),
or **implied by a relationship that is running** — a membership implies `club.read`, a group
membership implies its group-scoped keys. Neither is ever assigned to a person directly and
neither is stored: the implied keys are derived at the moment they are asked, exactly as
affiliation is ([ADR-0011](docs/adr/0011-permissions-come-from-roles-and-running-relationships.md),
2026-09-18). The set of keys is a **code constant** and grows phase by phase.
_UI copy_: Berechtigung
_Avoid_: privilege, access level, a **member role** (there is none — see ADR-0011)

**Group membership** (`GroupMembership`):
A person's **dated period** in a group — joining and, once over, leaving. Several per person and
group over a lifetime; "a group's current members" is derived from open periods. Leaving a group
ends the period, it never deletes it (pinned 2026-09-10, CA-P1 fresh shaping).
_UI copy_: Zugehörigkeit
_Avoid_: membership (alone — that word is the club's, not a group's)

**Role holding** (`RoleHolding`):
A person's **dated period** in a role — the same shape as a group membership, ended and never
deleted. The **holders** of a role are the open ones (pinned 2026-09-10, CA-P1 fresh shaping).
Both dates stay correctable after the end, an ended holding included: a correction may move either
date or clear the end, never overlaps another holding of the same person in the role, and lifts her
archive when the corrected period still runs (ruled 2026-10-31).
_UI copy_: Inhaberschaft; *Inhaberin seit* / *Inhaber seit*
_Avoid_: assignment, "in office since"

**Board** (`board`):
The club's official governing body. It is **not a fourth identity layer and not a role** — it
grants nothing by itself. What it may do is **name one role that every seat implies**, so the
club expresses "everyone on the board may do this" once. Recorded because every club has a board
and members ask who is on it, not because the app needs it to decide anything (decided
2026-09-19).
_UI copy_: Vorstand
_Avoid_: board as a permission or a super-role (see **role**), leadership, management

**Board office** (`BoardOffice`):
A named office within the **board** — president, treasurer, secretary. **Club-created and edited
in the app**, never a code constant, and each may **name one role it implies**. This is the one
function that is more than a label; the **group admin**'s function stays free text and grants
nothing, and the two are never unified (decided 2026-09-19). An office may be **public**: whoever
holds a running seat in it appears on the public website with name, office and **portrait**. Off
by default, a setting of the office, never of the person; with no public office held, the website
shows no board at all (ruled 2026-10-02, L5 shaping).
_UI copy_: Vorstandsfunktion; *Auf der Website zeigen*
_Avoid_: office (alone — retired), post, hard-coding the offices

**Board seat** (`BoardSeat`):
A person's **dated period** on the **board** under one **board office** — the same shape as a
role holding, ended and never deleted, and carrying the board's display order. A running seat
**implies** its office's role: derived at the moment it is asked, never written as a role
holding (the board-wide role was cut 2026-09-20 and waits for **club management**)
([ADR-0011](docs/adr/0011-permissions-come-from-roles-and-running-relationships.md)).
_UI copy_: Vorstandssitz
_Avoid_: auto-assigning a role when a seat opens, board membership (that word is the club's
membership), board office (for the seat)

**Contact details**:
Phone, email and address of a person — **hidden from other members by default**; she opts in
herself, and a person without account is switched on her word. A permission sees them anyway;
hidden is a setting, never a gap (pinned 2026-09-10, CA-P1 fresh shaping). **A person with an
account keeps her own contact details** — she edits phone, address and contact email herself, and
the change shows who made it and when; her name and birth date stay with the club, because they
are who she is, not how to reach her (ruled 2026-09-25, accounts shaping). **Only an actual
change counts as a change**: saving the values that were already there records nothing. The last
change is shown with its actor and day — *Kontaktdaten geändert von Anna am 3. Okt.*, or *von dir*
when she made it herself (built 2026-09-26, CA-P8 S8). The latest change with its actor is all
the club keeps — there is no per-field history (ruled 2026-09-27). A person invited in person
without a contact email gets the login email she confirmed as her contact email, stamped as her
own change (built 2026-09-27).
_UI copy_: Kontaktdaten (Telefon, E-Mail, Adresse); *Kontaktdaten geändert von Anna am 3. Okt.* ·
*von dir*
_Avoid_: contact (as a field name), showing hidden contact details as missing data

**Portrait**:
The **one** picture a person has in the platform, in rectangular portrait format — her profile
picture in the app, and the same file shown in the round wherever a list needs an avatar. A
portrait is **provided, never taken**: the person hands it over to be shown, and that act is the
consent — which is why it is untouched by the open question about event photography. It is
**public exactly while she holds a seat in a public board office** and nowhere else; there is no
per-person switch (ruled 2026-10-02, L5 shaping — reverses the 2026-09-19 "a switch she owns,
never flipped by a board seat"). It is a **media item** she owns, cut to **4:5** and cut
non-destructively — the item keeps the crop, a new cut needs no new upload; the avatar is the
centred circle of that cut. She sets it herself, or `persons.manage` does; it goes with her when
she is erased (built 2026-10-08, L7a S3).
_UI copy_: Porträt
_Avoid_: photo (that is event photography — a different question entirely), avatar (that is how
a portrait is *displayed*), a second picture for the website, a per-person publication switch

**Group picture**:
The **one** picture of a **group**, a **media item** the group owns, cut to **3:2** the same
non-destructive way as a portrait. It fills the group hub's opener and the group's card on the
website; without one the group shows its **group tone**. Its group admin or `groups.manage` sets
it (built 2026-10-08, L7a S3).
_UI copy_: Gruppenbild
_Avoid_: group photo, cover, banner

**Group admin** (`GroupAdmin`):
The person responsible for a group — set in group management, dated, several per group possible.
It is **not** a group membership: a group admin need not belong to the group she runs (the
children's guard is 6–11, its trainer is 43), and she stays group admin after she stops dancing
herself. She may carry a **function** (`Function`) — a free-text label (trainer, speaker,
commander) that is shown and nothing more: the rights come from being group admin, never from
the function. In the rights matrix **group admin is one resource**, configured once and always
scoped to the group it is held for (pinned 2026-09-10, CA-P1 fresh shaping).
_UI copy_: Gruppen-Admin; *Funktion*
_Avoid_: **trainer** (as a role of its own — it is a function of a group admin), coach, group
leader (as an entity name), treating it as membership in the group, **appointment** (German *Ernennung* —
its dated period is the group admin's **tenure**; "appointment" is the retired word for a calendar entry)

**Account** (`Account`):
An optional, 1:1-linked login for a person. **Member ≠ account** — membership exists without a
login. Two ways in (decided 2026-08-18, order-flow shaping): member onboarding stays
**invite-only** via **invitation**; additionally the public may **self-register** an account to
buy and keep **tickets** (mail, ticket overview, history, payment methods) — this creates a
person with **no membership**. Buying itself never requires an account. The login identifier is
the **email address** — there are no usernames
([ADR-0005](docs/adr/0005-auth-aspnet-identity-bearer-tokens.md)). The **login email** is the
account's own and is distinct from the email in her **contact details**: it starts as a copy of
it, and when *she* changes her login email the contact email follows unless she says otherwise —
but nobody else's edit of her contact details ever touches her login, because that would let
whoever keeps the registry take her account over (ruled 2026-09-25). Two persons may share a
contact email; never a login email. She signs in with her **password**, always available, or
with a **passkey** (*Mit Fingerabdruck anmelden*) she may add on any of her devices — the passkey
is a convenience on top, never a replacement (ruled 2026-09-25). **An account outlives
affiliation**: when her last running relationship ends, her keys fall away by derivation and the
account stays, showing her that she is no longer active in the club — the **nicht im Verein
aktiv** state: every club surface gives way to that one screen, and her profile stays reachable
from it. Rejoining lights it up again without a new invitation (ruled 2026-09-25). **Only she deletes her account**; her person and
everything the club recorded about her stays, and she can return through a new invitation. The
club never deletes an account — it **disables** one, reversibly (ruled 2026-09-25); the one way an
account goes without her is **person deletion**, which takes everything (ruled 2026-10-07). Deleting
takes her password again, keeps her person with everything the club recorded, and voids any live
invitation of hers; nobody disables her own account (built 2026-09-26, CA-P8 S5/S6).
Everything about her login is hers, under **Anmeldung & Sicherheit** on her profile: login email,
password, **Überall abmelden** — which ends every session, *this device's included* — and
*Account löschen* (built 2026-09-26, CA-P8 S6).
**The MVP has no child
accounts** (ruled 2026-09-21, CA-P6 shaping): nobody under the club's own age of consent gets a
login, and no account is held on another person's behalf. A child in the children's guard is a
person with a group membership and no account, exactly like a member who never asked for the
app — so no surface may assume the dancer is the one reading it.
_UI copy_: Account; *nicht im Verein aktiv*; *Anmeldung & Sicherheit*; *Überall abmelden*;
*Account löschen*; *Kontakt-E-Mail ebenfalls ändern*
_Avoid_: user (as a table/entity name), guest account (it is the same account concept),
username

**Managing login**:
The one **account** with no person: the club's way in, configured wholly by the server's
environment (login email and password) and brought in line with it on every start — recreated
when gone, the same account following a changed email. It holds every **permission** by itself,
without a **role**, and no relationship: it manages the club, it does not take part, so it sees
Start and the club management and never *nicht im Verein aktiv*. Nothing in the app shows it —
no register row, count, picker or role holder — and where it acts on someone's record the act
names nobody. Its login is not editable in the app: no login email, password, passkey or
*Account löschen*; only signing out. Persons made admin-like by the club hold the seeded *Admin*
role instead, which every start keeps granting every key (ruled 2026-10-07,
[ADR-0022](docs/adr/0022-the-bootstrap-admin-is-a-personless-managing-login.md)).
_UI copy_: — (it is never named)
_Avoid_: bootstrap admin (the retired person-backed account), super user, root

**Passkey**:
An optional second credential on her **account**, held by one of her devices and unlocked by her
fingerprint or screen lock (*Mit Fingerabdruck anmelden*). **The password always stays**: a
passkey is added on top, never in its place, and removing her last passkey leaves her exactly
where she started. She may hold several, one per device, each named by her or by default
*Passkey vom 26. Sep. 2026*; adding or removing one tells her login email. A passkey also proves
it is her where the password would — deleting her account, claiming in — and the password
lockout never blocks it, because a passkey cannot be guessed; a disabled account stays shut
either way (built 2026-09-26, CA-P8 S7).
_UI copy_: Passkey; *Mit Fingerabdruck anmelden*; *Passkey hinzufügen*; *Passkey entfernen*;
*Mit Passkey bestätigen*; *Mit Fingerabdruck bestätigen*
_Avoid_: biometric login (the fingerprint never leaves her device), security key, second factor
(it replaces the password for that sign-in, it does not add to it)

**Account state**:
What the club sees about a person's access. The state itself is derived, never stored: *no access* (with the reason
she cannot be invited, when she cannot: under age, birth date missing, not affiliated),
*invited* (an invitation is live), *active*, or *disabled*; plus the history of who invited,
reminded, recovered or disabled her, and when. **The club never sees when she last signed in** —
access is recorded, use is not (ruled 2026-09-25).
The persons register shows the same state on each row, next to the membership chip — plus *nicht
einladbar* for no access with a reason — and there an active account reads *App aktiv*, so it
is never mistaken for an active membership (built 2026-09-27).
_UI copy_: *kein Zugang* · *eingeladen* · *aktiv* · *gesperrt*; in the register *App eingeladen* · *App aktiv* · *App gesperrt* ·
*nicht einladbar*
_Avoid_: last seen, activity (as something the club watches)

**Account eligibility**:
Whether a person may be given an **account** — derived at the moment it is asked, never stored:
she is **affiliated**, has no account yet, and has reached the club's **age of consent** (kept on
the **club record**, 16 unless the club says otherwise). A person with **no recorded birth date** can be
invited only by someone in the club, who vouches for her age by doing so; she can neither request
her own invitation nor be reached by a bulk invitation (ruled 2026-09-25, accounts shaping).
That act is **the vouch**: a holder of the access-recovery right invites her by hand, the
invitation's issuer is recorded as the one who vouched, and redeeming it never asks for the birth
date again (built 2026-09-26, CA-P8 S5). **An email is not part of eligibility**: without a
contact email she is still eligible, but only the in-person channel reaches her — no mail
invitation, no bulk invitation, no reminder, no self-request; she types her own login email while
redeeming and confirms it by code (ruled 2026-09-27, Florian: the club has many older members).
_UI copy_: — (surfaces say what she can do: *kann eingeladen werden*); the vouch: *Geburtsdatum
bestätigen*, *Du bestätigst, dass Anna mindestens 16 ist.*; without email: *nur vor Ort
einladbar*
_Avoid_: storing an "invitable" flag, treating an unknown birth date as either adult or child

**Invitation**:
A one-time onboarding token that lets a person create their account. It reaches her one of two
ways: **by mail** to the address the club has on record, or **in person** — a QR and a short code
on a manager's screen, alive for minutes. Nothing is printed (ruled 2026-09-25).
It is issued by the club **or requested by the person herself**: asking with the email address
the club has on record sends an invitation to that address, and **control of that inbox is the
proof** — no one in the club approves it (ruled 2026-09-25, accounts shaping). Who redeemed it,
and when, stays visible on the person. When several eligible persons share that address, the
request invites each of them — whoever reads a shared inbox is entitled for everyone it serves,
and the first to redeem takes the address as her login email. That request, **Zugang
anfordern**, is an invitation on the request channel with no issuer: one mail per inbox, carrying
one link per eligible person, and at most one such mail per inbox every five minutes; the answer on
screen is the same whether or not the address matched (built 2026-09-26, CA-P8 S3). The club's invitations are
**never sent by the system on its own** — someone decides, for one person or for everyone
eligible at once (**bulk invitation**, *Alle einladen*). A bulk invitation reaches only those
**never invited**; nudging someone who let hers lie is a separate, deliberate act (**reminder**, *Erinnern*), so
pressing the button twice never mails the same person twice. A person has **at most one live
invitation**: a new one, by any channel, voids the one before; each lives as long as its channel
warrants (a mail for days, a code on a manager's screen for minutes). A **group admin** issues
none — accounts are the club's business, never a group's (ruled 2026-09-25) — except the one an
**intake** she started sends on its completion (ruled 2026-11-19, ADR-0041).
**Never invited** means she has never been sent an onboarding invitation at all, by any channel.
An **offene Einladung** (open invitation) is a live onboarding invitation of a person who still
has no account — neither redeemed nor voided, **expired or not**: an expired one was issued and
never answered, which is exactly whom a reminder is for (built 2026-09-26, CA-P8 S4).
_UI copy_: Einladung; *Zugang anfordern* (the person's own request); *offene Einladung*;
*Per Mail einladen*; *Vor Ort zeigen* and *Code eingeben* (the in-person short code)
_Avoid_: sign-up, registration

**Bestätigungscode** (confirmation code):
A 6-digit code mailed to a login email she chose herself, proving she controls that inbox. It
lives 15 minutes and dies after 5 wrong tries; a new one voids the one before (built 2026-09-26,
CA-P8 S2).
_UI copy_: Bestätigungscode (the mail); *Code aus der Mail* (the field)
_Avoid_: PIN, OTP, calling the in-person short code a confirmation code

**Access recovery**:
A one-time token, handed out by the club, that sets new credentials on an **existing** account —
for someone who lost both her password and her mailbox. It is the invitation's mechanism with a
different target, and a **separate right** from inviting: whoever can recover an account can take
it over, so the right to invite (harmless — there is no account yet) never implies it. Disabling an
account and vouching for an unknown birth date sit with the same right (ruled 2026-09-25). It is
**handed over in person only** — shown on the club's screen — never sent to an address
someone names on her behalf, and her previous login email is told it happened. If she picks a
new login email while recovering, it is confirmed by code and her contact email follows unless
she says otherwise — exactly as when she changes it herself (built 2026-09-26, CA-P8 S5).
Forgetting a password is **not** access recovery — she resets it herself by mail
(*Passwort vergessen*); a reset ends every session and does not sign her in.
_UI copy_: Zugang wiederherstellen; *Wiederherstellung gestartet* (the history line)
_Avoid_: password reset (that is the self-service path), re-invitation

**Claim window**:
A time-boxed opening in which a person may claim her own account with nothing but her **name and
birth date** — for a club whose registry holds no email for most of its members (the launch at
the session opening, 2026-11-14). It is the weakest proof on the platform, so it is never left
open: an admin opens it with an end time, it closes by itself at that time or earlier by hand, and
only the admin holds the right to open it. A claim matches **exactly one** person exactly; no
near match, no choice between several. It reaches only persons who are **eligible** and have
**no contact email** on record — whoever has one uses **Zugang anfordern** as before. A match
is an **invitation** on its own channel, with no issuer, redeemed like any other — her login
email still confirmed by code — and the account's history shows it came through the window, so
a wrong claim can be spotted, disabled and the real person invited in person (ruled 2026-11-10).
_UI copy_: Anmeldefenster; *Offen bis*
_Avoid_: launch mode, registration, self-registration (that is the public ticket account), sign-up

**Adoption** / **adoption candidate**:
The person editor's answer to a duplicate before it exists: when the club records an email that
belongs to a person with no affiliation, that person is the **adoption candidate**, and adopting
her opens her record instead of creating a second — nothing is merged or written
([ADR-0019](docs/adr/0019-duplicate-persons-are-adopted-not-merged-by-hand.md), built 2026-09-26,
CA-P8 S9). An affiliated person is never a candidate.
_UI copy_: *Diese Person übernehmen*
_Avoid_: merge, duplicate check (as something the club runs)

**Stray person** / **claim-in**:
A **stray person** is a person with no affiliation whose account's login email is the one an
invitation is being redeemed with — the same human, recorded twice. **Claim-in** closes it on her
word: redemption asks her to sign in with that account, and signing in moves the account onto the
club's person, which absorbs the stray one; she proves it with that account's password or one of
its passkeys, and the claimed account keeps its login email, password and passkeys. **Club data blocks the absorption**: a stray person holding any of it (a membership,
even an ended one) makes the address simply taken — her history is never absorbed, because that
risks overlapping memberships (built 2026-09-26, CA-P8 S9; ruled 2026-09-27). Her **portrait**
moves onto the club's person unless that one already has her own, which wins; whatever she
issued, changed or uploaded names the club's person from then on (built 2026-10-09). A recovery never
claims in.
_UI copy_: — (redeem asks her to sign in with the existing account)
_Avoid_: merge, account linking

**Person deletion** (`persons.delete`):
Erasing a person for good: her record and every chain about her — memberships, group
memberships, role holdings, board seats, key holdings, her account and its invitations, her
attendance responses — are gone. Nothing is anonymised and kept, because in a club this size an
anonymous history still names her. Where she acted on someone else's record (an announcement she
wrote, an admission she made, an invitation she issued, a contact change she made) the act stays
and names nobody — no *von …*, exactly like an act of the **managing login**. It is the one
exception to "ended, never deleted", cannot be undone, and is a **permission** of its own, apart from person management, which only archives — it
reaches the register and a person's screen on its own, as the access-recovery right does. It
is possible **at any time**, whatever still runs — she need not be archived first, and a holder
may delete herself; its
confirmation names everything still running, so a key never vanishes unseen, and the one deleting
proves it is her with her password or a passkey, exactly as deleting her own account does. A
person with an account is told at her login email, and her sessions end; one without is told
nothing — whoever answers an erasure request confirms it herself. The club keeps **no trace** that
she was deleted: a trace naming her would keep what was erased. The one thing deletion spares is a
money record the law obliges the club to keep — it stays until its retention period ends, and the
**ledger** inherits that rule (ruled 2026-10-07,
[ADR-0021](docs/adr/0021-a-person-is-erased-never-anonymised.md)).
_UI copy_: *Person löschen*
_Avoid_: anonymising, soft delete, archiving (a different act)

**Archived person**:
A person the club has filed away, record whole — the person-management counterpart of
**deletion**. Archiving **closes her out in one act** (ruled 2026-11-19, reversing "archiving ends
nothing" of 2026-10-07): every tie still running — membership, group memberships, role holdings,
group admin tenures, board seats, key holdings — ends on **one last day** the archiver picks
(default yesterday; never today or later, never before the latest start of a running tie); an
open **membership pause** is cut at that day. What has **not yet begun** — a tie dated ahead, a
membership pause in a later session — is **deleted**, the one place it never ran so no history
is lost. Person management alone suffices for all of it, whatever key a tie otherwise needs;
**fee reductions** are untouched, they expire on their own. The one person-linked fact archiving
does **not** end is a clothing **loan**: the piece is still in her cupboard, so the loan stays
open until it comes back or is retired; her clothing **order lines** not yet handed out are
cancelled and their units freed — unless the cash already paid on an order would then exceed its
remaining lines: those paid lines stay open and the Kleiderwart settles them. **Deletion** cancels
every open line, paid or not; the cash stays recorded on the order (ruled 2026-12-15,
[ADR-0053](docs/adr/0053-a-loan-ends-when-the-piece-comes-back-not-when-its-holder-is-archived.md)).
The confirmation names everything it ends and everything it deletes, and lists her open loans,
so nothing vanishes unseen. Restoring reopens none of it — a
returning member gets new periods. She leaves the register's default view
and every picker that opens a chain, but **admission** matching and the **adoption candidate**
still find her — a former member who returns is exactly who they are for. Archived and running
exclude each other: opening any chain on her lifts the archive by itself — so does restoring the
group, role or office an open tie of hers sits in — and her own screen restores her by hand.
While she is archived her history is closed: an ended membership, a membership pause or a fee
reduction cannot be recorded or corrected on her until she is restored. Her **account** is untouched — it is hers,
and already shows *nicht im Verein aktiv*. Her screen says when and by whom she was archived;
only the latest archiving is kept, and restoring clears it. Archiving is the club's decision that
she is done, not a state — *nothing running* is derived, *archived* is chosen — so it happens one
person at a time on her own screen: never in bulk, never a **to-do** (ruled 2026-10-07).
_UI copy_: *Archivieren*; *Archiviert* (the register filter); *Archiviert von Anna am 7. Okt.*;
*Wiederherstellen*; *Letzter Tag*; *Endet am 18. Nov.*; *Wird gelöscht – hat noch nicht begonnen*;
*Wiederherstellen öffnet nichts davon wieder.*
_Avoid_: deactivated, inactive (that is **active in the club**, derived), deleting

### Club app structure

**Club** / **club hub**:
The club itself (German *Verein*) and the club app's hub for it — the one screen that is
identical for every viewer ([ADR-0010](docs/adr/0010-club-app-is-a-set-of-scope-hubs.md)).
**Group hub** is the same idea scoped to one group; **club management** (`/manage`, the back
office) is where the club's records are written. A **tile** is one entry card on a hub.
_UI copy_: Verein; Gruppe; Verein verwalten; Kachel
_Avoid_: association, society, admin area (for club management)

**Events workbench**:
The administrative hub for the club's **events**, beside club management
([ADR-0010](docs/adr/0010-club-app-is-a-set-of-scope-hubs.md)): the session's events and, per
event, its own page, where later the running order, seats and presale join its key facts — the
same hub growing, never replaced (ruled 2026-10-07, L6 shaping).
_UI copy_: Veranstaltungen
_Avoid_: event hub, event admin, a management page for events

**Club record**:
The club's own facts about itself — there is exactly one, kept in four sections, each written on
its own: **name & founding** (official name as registered, short name, **founded year**),
**address & contact** (address, email, phone, website and social links — what the imprint and
every "reach the club" place show) and **access** (the **age of consent**, the age from which a
person acts for herself on the platform — holds an account, sends a **membership application** —
16 unless the club says otherwise; widened 2026-10-02, L4 shaping) and **our stage** (width × depth
in metres and an optional stage drawing, the backdrop every formation is planned on; RFC 0001
phase 4). Written in club management, read wherever the club describes itself (ruled 2026-09-25,
accounts shaping; widened the same day).
_UI copy_: Vereinsdaten; *Name & Gründung*; *Anschrift & Kontakt*; *Zugang zur App*; *Bühne*;
*Vereinsname*; *Kurzname*; *Gründungsjahr*; *Mindestalter für App und Online-Antrag*
_Avoid_: settings (it is the club's record, not an app's configuration)

**Start**:
The club app's hub for *me, now* — the one hub that varies per viewer, and the default first
destination ([ADR-0010](docs/adr/0010-club-app-is-a-set-of-scope-hubs.md)). Built in L2
(`plan/launch/l2-start-hub.md`), reworked 2026-10. A member's Start opens with her **greeting**: a
split-flap headline that says where her season stands in her own terms („Tage bis zu deiner 13.
Session, Lena.") with its number as one big flap number beside it — days to go, the countdown to
11:11, the session day, her age on her birthday, her years on her join day, a star when there is
no number — and one line of facts (member since, her functions, a round join anniversary, a closed
lap of sessions). It flips in full on every visit. Below: her **week** (seven days and „später",
one mark per date; a day opens the calendar on that day) and **one tile per kind** — her dates, the
Aushänge new to her, what is new on her own record, her groups' jubilees, the gallery, the newest news post of the last
14 days that she did not write herself (ruled 2026-11-01), club work —
each one fact line per item, detail in sheets. Answers she still owes show as one ring on the dates
tile and are given together in one sheet. Tiles are frosted panes over a poster that follows the
season (run-up to the 11.11., the 11.11., the hall season, the hot days, Aschermittwoch, the off
season, evening, gold on her birthday); shaking the phone fills it with confetti. Which tiles
exist, their order and their caps are decided by the server per viewer and moment; an empty tile
is absent, never zero. A managing login's Start is a titled to-do overview instead. Nothing on
Start is dismissed by hand: every item ends by itself; every open to-do always shows (seen marks
dropped 2026-11-07). A **frozen
visit**: after her first touch nothing on Start is added, removed or reordered — it only changes
state in place; device memory may only quiet, never add (ruled 2026-10-02, L2).
_UI copy_: Start (nav, the first default destination since L3); tiles KALENDER · AUSHÄNGE · DU · AKTUELLES · GRUPPEN · GALERIE · ZU ERLEDIGEN; *Deine offenen Antworten*;
Zusage · Vielleicht · Absage, always in this order
_Avoid_: dashboard, feed, inbox, „Termin", „Programm"

**Welcome**:
The full-screen moment a person sees the first time she signs in to the club app — once per
account, on whichever device comes first (`Account.WelcomeSeenAt`, marked when it starts to play,
`PUT auth/me/welcome-seen`). Her own club poster prints itself, one ink at a time: the year reel
runs from 1971 to the year she joined, her first name lands letter by letter, her session and up to
two functions are billed beneath, and the club call „Groß – Furria!" closes it with confetti
and waits on its poster until she taps „Los geht’s“; then the inks lift off and the screen she
came for prints in. It fits the screen without scrolling, plays in full, can be skipped,
and shows as a still poster under reduced motion. Managing logins never see it. Replayable from
the lab with sample cases (`/lab/welcome/$case`) (built 2026-10-21).
_UI copy_: *Seit 1971 feiern wir.*; *{Jahr} kamst du dazu.* / *Von Anfang an mit dir.* /
*Jetzt kommst du dazu.*; *Deine 12. Session* / *Deine erste Session*; *Groß – Furria!*; Überspringen; Los geht’s
_Avoid_: onboarding, tour, intro, tutorial

**Her occasions**:
Her own birthday and the anniversary of her joining are hers to see on Start; nobody else's
occasions are shown anywhere. A round join anniversary (a multiple of 5 or 11 years) stays on
Start for 30 days after the day. The **session ordinal** — „deine 13. Session" — counts the
sessions in which her membership ran and was not paused (`SessionOrdinal`) (ruled 2026-10-02, L2).
_Avoid_: other people's birthdays or anniversaries, age

**New on her record**:
A role, board seat, group-admin tenure, group membership or key holding is *new* on Start for 14
days from its own since date; a change of her contact details by someone else stays for 14 days.
New is read from the domain's own dates, never from when a record was typed in — which is why the
rollout enters true since dates (ruled 2026-10-02, L2).

**Active in the club**:
Affiliated, or holding a running **group admin** tenure in a non-archived group, or a running
**board seat** in a non-archived office — derived, never stored. It differs from **affiliated**,
which governs reading the club: *active* decides only Start's *nicht im Verein aktiv* state and
whose keys must come back, so a trainer who is not a member keeps her Start and her hall key
(ruled 2026-10-02, L2) — and whose clothing **loans** must come back: an open loan of a holder
who is not active, archived or not, is a loan to take back (ruled 2026-12-15, RFC 0020).
_UI copy_: *nicht im Verein aktiv*
_Avoid_: using it for permissions, storing it

**To-do** (`To do`):
One piece of the club's work waiting on the viewer **because of a permission she holds** — open
invitations for whoever manages accounts, say. Derived, never stored: it exists while the state
behind it is unresolved and is gone the moment it resolves. It shows on **Start** only (where it
is discovered; the manage hub's To-do panel was dropped 2026-11-07). It is never
personal: what she owes as a person (an **owed response**) is not a to-do (ruled 2026-10-01, L2
shaping). Start shows a to-do as a **count, never names**, and each count lands where the work is
done. The contract is `ToDoService` / `ToDoKind` (built in L2); the kinds at launch and their
gates (ruled 2026-10-02, L2):

| Kind | UI copy | Gate |
|---|---|---|
| never invited | *nie eingeladen* | `persons.manage` |
| reminder due (invitation open > 3 days) | *Erinnerung fällig* | `persons.manage` |
| in person only (eligible, no email) | *nur vor Ort einladbar* | `persons.manage` |
| birth date unknown (affiliated, no account, no birth date, no open invitation) | *Geburtsdatum fehlt* | `persons.manage` ∧ `accounts.manage` |
| key to take back | *Schlüssel zurückholen* | `key_holdings.manage` |
| club record gap | *Lücke in Vereinsdaten* | `club.manage` |
| application waiting (confirmed, undecided **membership application**; added in L4) | *Beitrittsantrag offen* | `membership_applications.decide` |

_UI copy_: *Zu erledigen*
_Avoid_: task (that is the event planner's), notification, inbox, names in a to-do, marking a to-do
seen (dropped 2026-11-07: an open to-do always shows)

### Club culture

**Carnival call**:
The club's carnival call: **"Gross - Furria!"** — always this, spoken and in UI copy.
_UI copy_: Narrenruf
_Avoid_: Helau, Alaaf — using these will get you hated in Großfurra.

**Session** (`Session`, `ClubSession`):
A carnival season: opens on **11 November** (the **season opening**) and runs to Ash Wednesday,
and is labelled by its span (e.g. `2025/26`). The unit the public site advertises ("SESSION …",
"die fünfte Jahreszeit"). **Which season it is now is derived from the date and never stored** —
the 11 November boundary decides it, so no surface has a "current session" pointer anybody has to
flip. What a surface *advertises* is the **relevant session**: the running one, and from the day
after Ash Wednesday the coming one — the club hub and the public website name the same season
(ruled 2026-10-02, L5 shaping).

**The session number is evidence, not arithmetic** (ruled 2026-09-18, superseding "numbered from
the founding year, Nº 1 = 1971"). Sessions were skipped — war, crises, pandemics — so no formula
over years can produce the right number, and the club anyway *knows* a number because it is
printed on the **session medal**. The club therefore writes down what it knows, one **session
record** per season: its Nº, its **motto**, its **session logo**. **Every part of a record but the
year is optional**, because the chronicle is incomplete in both directions (a banner photo gives a
motto with no Nº; an anniversary booklet gives a Nº with no motto), and **nothing is ever inferred
from a neighbouring record** — a guessed Nº could contradict the medal. No record for a season
means the app names the season from the date and says nothing further.
_UI copy_: Session; Eröffnung
_Avoid_: campaign, season (as a table name), computing the Nº from the founding year, a stored
"current session" flag

**Motto**:
The session's slogan, proclaimed by the club before the season and printed on everything that
season — "FURRIA — Der Mittelpunkt des Universums". One per session, part of its record, and
optional there like every other part (an old season may be remembered without one).
_UI copy_: Motto
_Avoid_: slogan, theme, title

**Motto stage**:
The staged presentation of the current session's **motto** — the club app's club hub opens with
it. It is a fresh piece of art each season, made to suit that season's motto and rebuilt from
nothing every November; it is not a picture the club uploads but something the club has made for
it, like the medal. Only the current session has one (decided 2026-09-18;
[ADR-0012](docs/adr/0012-the-motto-stage-is-code-the-session-logo-is-data.md)).
_UI copy_: Motto-Bühne
_Avoid_: hero, banner, header, treating it as the session's artwork (that is the **session logo**)

**Session logo**:
The small, still mark recorded on a **session record** — the emblem on the medal, the banner, the
anniversary booklet. It is evidence of a season exactly as the Nº is: recorded when the club has
one, absent when it does not, and never invented. It stands in wherever a season is named but not
staged — past seasons, lists, the public website. Renamed from **session signet** on 2026-09-20
(CA-P5 shaping): nobody outside design knows what a signet is, and the "session" prefix already
keeps it clear of the club's own logo, which is all the old name was protecting.
Since 2026-10-31 it is an uploaded **picture**, a **media item** the session record owns — PNG,
WebP, JPEG or HEIC, never SVG, never cropped (it keeps its own shape), and a transparent
background stays transparent. It is shown as it is: the old SVG recolouring for dark mode is gone.
It is set and replaced in *club management* with the rest of the record and goes with the record.
_UI copy_: Sessionslogo
_Avoid_: **signet** (retired 2026-09-20), logo (alone — that is the club's), artwork (in copy),
animating it, using it for the current season's opener

**Session record** (`Session`):
What the club has written down about one season: its Nº, its **motto** and its **session logo**.
**Every part but the year is optional** and nothing is ever inferred from a neighbouring record —
see **session** for why. A season with no session record is named from the date and nothing more
is said about it. The record is the *record*; the **chronicle** — a later, richer page telling a
season's story — is its presentation, and the two are never the same surface (named 2026-09-20,
CA-P5 shaping).
_UI copy_: Sessionseintrag
_Avoid_: chronicle (that is the presentation), season (the club's word is **session**), vintage

**Session medal**:
The medal the club strikes for each session; the Nº printed on it is the evidence the session
number rests on.
_UI copy_: Orden
_Avoid_: order (that is a ticket purchase), badge

### Events

**Event** (`Event`):
A ticketed hall evening of the session — the unit the club sells **tickets** for, and the only
thing the public website's event list shows. The German word is broader in everyday use; here it
is **narrow**: unticketed happenings (e.g. the Rose Monday parade) are not events in this sense
and are not listed on the website (the 2026-08-13 narrowing, carried over from the retired
"programme").

An event is a **calendar entry** of the kind *event* and is **public once published** — its
visibility is not chosen. It starts **in preparation** (*in Vorbereitung*): seen only in the
**events workbench**, absent from the website, the members' calendar, Start and the club hub. It is **published** (*veröffentlicht*, `PublishedAt`) once, when its key facts are
complete — title, date, venue, teaser, doors-open time, description and **event picture** — and it
is neither cancelled nor over; there is no unpublishing (ruled 2026-10-17, event planner v2).
Public is not the same as event: a public calendar entry of another kind (the Rose Monday parade)
stays off the website. An event is kept, whole, in the **events workbench** — its date and venue
as much as what the website says about it — and nowhere else (ruled 2026-10-07, L6 shaping).
_UI copy_: Veranstaltung
_Avoid_: **programme** (retired — see flagged note), appointment (as the entity name), "Event" (in
German copy), **public event** (an event is public by definition; "public" alone is a visibility)

**Dress rehearsal**:
A hall evening — as many as the planners set, usually before the session's first **event** — on
which the acts are run through in running order, as on a real evening — not an **event**: no tickets, never on the website.
In the hall sit members and at most invited guests, so it may have a **table plan** but has no
*Karten* and no public key facts (teaser, description, event picture) (ruled 2026-12-09).
It is never *in Vorbereitung*: the whole club sees it from the moment it is planned — in the
calendar, on Start and in the club hub — with its running order read-only as on an event's
evening; it can be mentioned in an **Aushang** but never tied to a **news** post (ruled 2026-12-09).
It is kept in the **events workbench** beside the events, by the same planners; its key facts
are title, date, start time and venue, and its **event steps** are only *Ablauf* and
*Saal & Tische* (ruled 2026-12-09). An act's appearance on it is no performance: the
*Sessionsauftritte* count of an act's running orders leaves it out, yet it is the act's next
evening for practice, named *Generalprobe*; running-order rules hold on it as on any evening
(ruled 2026-12-09). **Live direction** runs on it fully, as on an event's evening — everyone
sees it and gets its calls; it is a real evening, just no performance, and not a *Probelauf*
(ruled 2026-12-09). Like an event it asks for no answers — being on stage is as binding as on
a performance evening (ruled 2026-12-09). Unlike an event it is announced as a club calendar
entry is: planning it offers **notifying** to the whole club, and moving it in time or place
pushes as an entry's move does (ruled 2026-12-09); having no answers to narrow it, the move
reaches every running member, but only when it was notified at planning — one planned silently
stays silent when moved (ruled 2026-12-10) — and deleting it takes back its club-group post
(decided 2026-12-09).
_UI copy_: Generalprobe
_Avoid_: test event, *Probeveranstaltung*, rehearsal (alone — that is training or the **Probenraum**)

**Event step** (`EventStep`):
One piece of an event's preparation, computed from the event's data, never ticked off by hand:
**details** (*Eckdaten* — every key fact set and published, due 90 days before), **tickets**
(*Karten* — price, presale start and at least one **presale place** set, due 60 days before;
widened 2026-10-22) and **running order** (*Ablauf* — the evening has a running order, every act is
placed, it has no conflicts and it is confirmed and unchanged since; opens 28 days before, due 14
days before) and **hall** (*Saal & Tische* — the event's **table plan** holds at least one table,
due 21 days before; an event marked *kein Tischplan nötig* has no such step, added 2026-11-04). A step is *done*, *overdue*, *open* or *waiting* (its window not
open yet). Due dates are never retroactive: no step falls due earlier than 14 days after the event
was created, and none before the evening later than the day before it. The **current step** is
the one to do next — the earliest overdue, else the open one due soonest; a cancelled event has
none, and neither has an event that is over (ruled 2026-10-17, event planner v2; the *review* step
*Nachbereitung* dropped 2026-11-04).
_UI copy_: Schritt; Eckdaten, Karten, Ablauf, Saal & Tische
_Avoid_: task, phase, milestone, checklist item, *Nachbereitung* (dropped 2026-11-04)

**Act** (`Act`):
One piece a group (or, without a group, the club itself — an *Ablaufpunkt*) puts on stage in one
**session**: a dance, a speech, a show. A group's act has its **group kind** as its **act kind**
and nobody picks it; when the group moves to another kind, the acts of the running and coming
sessions follow and an ended session's acts keep theirs, frozen like their cast. Which training
material an act gets follows its group's **group tools**, never the act kind (ruled 2026-12-01,
reversing the 2026-10-29 ruling that the act kind decides). A piece the group keeps is continued into the
next session as a new act that **follows on** the previous one; the chain is the piece's lineage.
A new act belongs to the **relevant session** unless another coming session is chosen — never an
ended one. An act **without a group is an *Ablaufpunkt***: it may pick any act kind and is
**timeless** — it belongs to no session and is reused until archived (ruled 2026-12-01; before,
*Ablaufpunkt* was a kind). Once its session has ended (the day after Ash Wednesday) an act is
**read-only** — no edit, no archiving — and its **cast is frozen** as it stood on Ash Wednesday, so
later group changes never rewrite who danced that season (built 2026-10-29, RFC 0001 phase 1).
An act's **cast** is always its whole group — every member, nobody else, no single additions or
removals; an act without a group has no cast (ruled 2026-11-28, Probenraum rework;
[ADR-0045](docs/adr/0045-an-act-is-danced-by-its-whole-group-the-same-every-evening.md)).
A group's acts read as its **history per session** — newest session first, most groups keep one
act a session; an archived act stays in that history for those who manage the group (ruled
2026-10-31, Auftritte rework).
A group's act is **made on first use**, never set up beforehand (ruled 2026-12-11, Florian): when
a planner puts a group into an evening's running order and the group has no act of that evening's
session yet, saving the running order creates it; when a group with the Probenraum tool starts its
empty Übungsraum, starting creates it — looking alone creates nothing. Such an act is named after
the group, starts **fresh** (it never follows on last session's act) and has no wishes. While a
group has one act a session, nobody needs to see it as an act: the planners place the **group**,
the group meets its **Übungsraum**. A second act is the rare case, made on purpose (*Weiteren Tanz
anlegen*, or *Neuer Sessionsauftritt*); only then does the planner pick between the group's acts.
The group's acts live in one quiet list behind the hub's *Mehr* (*Tänze*): rename, archive and
*Weiteren Tanz anlegen* happen there and in *Sessionsauftritte*, nowhere in the Übungsraum; an act
still named after its group follows a rename of the group. A
**management group** is never placed and never gets an act. *Sessionsauftritte* stays for the
rare cases and is never a step before planning an evening.
_UI copy_: **Sessionsauftritt** (the act, in the planners' copy; renamed from *Auftritt*
2026-10-31 so the per-session nature is in the name — *Auftritt* alone now means the act at one
evening, see **Appearance**); *Sessionsauftritte* (the planners' catalogue); *Ablaufpunkt* (an act
without a group). Member-facing copy names a dance by its own name inside the
**Probenraum** (ruled 2026-11-27)
_Avoid_: **Nummer** (retired 2026-10-22), number, routine, piece (as an entity name); bare
*Auftritt* for the per-session act; *Programm*, *Beitrag* (clashes with *Mitgliedsbeitrag*);
choosing a group act's kind per act, deriving the training from the act kind

**Probenraum** (act):
Where a group meets a dance **act**'s training material: its landing, *Üben* and *Schritte*, and
for its editors *Bearbeiten* and *Einstellungen*. It is reached from the group hub (one row per
dance of the relevant session, *Frühere Sessionen* below) and from the Start tile *Üben*, and is
marked Beta. It is a **group tool**: only the acts of a group whose kind has it switched on have
one (ruled 2026-12-01; before, every dance act had one); an ended session's Probenraum is
read-only, practice still works (ruled 2026-11-27, Probenraum rework). Outside the group, whoever holds *Übungsräume aller Gruppen
bearbeiten* (`acts.edit_dances`) opens, creates and edits every group's Probenraum from its group
hub (ruled 2026-11-29; label renamed from *Tänze aller Gruppen bearbeiten* 2026-12-01, then from *Probenräume …* with the UI name).
In the app it is called **Übungsraum** (renamed from *Probenraum* 2026-12-01, Florian); the
glossary and code keep *Probenraum* / `RehearsalRoom`. *Üben* picks up where each member stopped, on every device (*ab Schritt n*;
built 2026-11-29), and plays the music through to its end — music without a step or video plays
on; it no longer stops after the last step (ruled 2026-12-01, Florian). *Schritte* show every step in the Aufstellung it starts in, with the member's
own way out of it — the walk into the next step and on which counts it lies (*du läufst*), or
*du wechselst* when the next Aufstellung switches without a walk; the landing plays the start
Aufstellungen one after another and ends on *Schluss* (2026-11-30, RFC 0014).
_UI copy_: Übungsraum, Üben, Schritte, Bearbeiten,
Einstellungen, Frühere Sessionen, *du läufst*, *du wechselst*
_Avoid_: Sessionsauftritt or *Stück* in member-facing copy; studio, hall mode, *Gruppentraining*
(retired 2026-11-27); *Probenraum* in UI copy (renamed 2026-12-01); *digitaler Vereinsraum* (too
long for the hub row, and a venue is called *Vereinsraum*); *Trainingsraum* (reads as the venue of
a calendar training)

**Appearance** (`Appearance`):
One **act** at one **calendar entry** — the gala evening's guard dance: the act's place in that
evening's **running order**, nothing else. It has no separate running-order line (ruled
2026-10-29, group-year grilling). The planners create it in the running order; an act joins an
evening only from that evening's session (or timeless) and never once its session has ended.
Every evening plays the act's one choreography with its one cast; the evening is checked with that
cast minus the people who answered *Nein* to the evening (ruled 2026-11-28, Probenraum rework:
evening cast, evening spots, evening copies of the choreography and the group's own *Wir tanzen
hier* are retired, [ADR-0045](docs/adr/0045-an-act-is-danced-by-its-whole-group-the-same-every-evening.md)).
_UI copy_: always in context — *Auftritt am 11.11.*, *an diesem Abend*
_Avoid_: performance (that is the calendar entry kind), show, gig, line (for the running-order place);
evening cast, stand-in, evening copy (retired 2026-11-28)

**Co-editor** (act):
A member of the act's group whom a **group admin** has entrusted with one **act**'s training
material — she edits it like the group admin does, but never the act's group. The
group (the act's cast) sees the training material. Whoever holds *Übungsräume aller Gruppen bearbeiten*
(`acts.edit_dances`) does with the dances of every group with a Probenraum what their group admin does — create, rename,
archive, edit the training material, appoint co-editors (ruled 2026-11-29: every right a
relationship gives also exists as a permission, so the admin can do everything); planners open
the act page too, but without it; anyone else is refused. Only a group member can be made a co-editor, and only while the act
is neither archived nor closed; leaving the group ends it (built 2026-10-29, RFC 0001 phase 5;
cast = group 2026-11-28).
_UI copy_: *Bearbeiten mit*, *mitbearbeiten*
_Avoid_: choreographer, owner, moderator

**Music** (act):
A dance act's music is a chain of **songs** in order, each cut to a start and an end point,
played as one gapless timeline. Editors add, remove, reorder, crop, **split** and **replace** songs
at any time; splitting cuts a song exactly at the now line into two songs that are cropped, moved
or removed on their own (so a middle part can be dropped). Replacing a song with a newer file (a DJ's edit, the final mix) finds where the song lies in
the new file; a file that also holds neighbouring songs may replace them too, and they become one
song. Whatever hangs on the music re-finds its place step by step; what cannot be placed surely is
flagged for the editors, never moved silently. A removed or cut-away song leaves its steps
without music — flagged, never deleted by the app; an editor brings them back (*Zurückholen*:
the music that held them is re-cropped or added again) or deletes them (*Löschen*, undoable)
(ruled 2026-11-28, Probenraum rework; editor tools 2026-11-29;
[ADR-0046](docs/adr/0046-a-dance-s-music-is-a-chain-of-songs-replaced-in-place.md)).
_UI copy_: Musik, Song; *Song hinzufügen*, *Zuschneiden*, *Teilen*, *Ersetzen*, *Entfernen*
_Avoid_: working mix, final file, *Endfassung*, *Probehören* (all retired 2026-11-28); playlist,
track list, render

**Anchor** (act music):
Where something sits in the music: a song and a moment in it — never a moment of the whole
music. Re-cutting a song therefore moves what hangs on it along; whatever its cut leaves out
is flagged, never moved or deleted (RFC 0001 phase 4).
_UI copy_: — (invisible)
_Avoid_: timestamp, mix position

**Step** (act):
The manual of a dance laid over its music. **Steps** follow each other on the music and never
overlap; each has its own start and end, so music may stay **without steps** — before the first
step, between two steps (a trainer may begin the second song before the first is finished) and
after the last one. A dance grows step by step during the season; members see it up to its last
step (ruled 2026-11-28, Probenraum rework). A dance is its steps in order — there is **no grouping
of steps** (parts were removed 2026-12-01, [ADR-0049](docs/adr/0049-a-dance-has-no-parts-in-v1.md)).
A step has a **name only** — no description (ruled 2026-11-07); an unnamed step reads *Schritt n*.
_UI copy_: Schritt
_Avoid_: section, scene, figure, sequence; step description; part / *Teil* (removed 2026-12-01)

**Trainer video** (act):
A video of the dance filmed during training, usually covering only the steps that exist so far,
placed on the music by its sound. Several may cover the same step; per step the one **filmed
latest** wins (its recording time, else its upload time) unless an editor puts another on top for
its steps. Older ones drop out of practice silently (ruled 2026-11-28, Probenraum rework).
A place the sound matched only faintly is **unsure** until an editor checks it (*Prüfen*: hear
the video's own sound along the music, nudge, *Passt*); a video whose music was not found at all
is placed by hand the same way. Deleting a video can be undone until the next video is deleted
(2026-11-29). Every video of the act — placed or not (music not found, its music cut away or its
song removed) — stays reachable in the editor's video list; a chosen video fills the editor's
picture (2026-11-29). Otherwise the editor shows a video only while it covers the now line
(2026-11-30). A video always plays as filmed; only *Gespiegelt* in *Üben* mirrors it, and then the
Bühne beside it mirrors too, so left and right never disagree (ruled 2026-12-01, Florian).
_UI copy_: Video; *Bevorzugen* (puts it on top for its steps); *Stelle unsicher*; *Prüfen*;
*Alle Videos*; *Gespiegelt*
_Avoid_: clip (for the whole video), main video

**Edit page** (act):
Where the act's editors build the dance during the season: one screen around the music with its
fixed "now" line, where every change happens at that line — add and crop songs, start and end
steps, set formations, place videos. Nothing in it is ever "done"; whatever exists is what the
members practise. A step's **Aufstellung** is where everyone stands when the step **starts**; one
more picture, *Schluss*, is where everyone stands when the dance ends (ruled 2026-11-30, RFC 0014,
[ADR-0047](docs/adr/0047-a-step-s-aufstellung-is-where-it-starts-walks-are-timed-in-counts.md);
until then the Aufstellung was the step's end and *Anfang* stood before the first step). A step
without its own Aufstellung holds the previous one. A changed Aufstellung **switches**: the dancer
holds the place before and is there at once when the step starts — nothing walks by itself. A
**walk** into a step lies in the step before it (or the music without steps before it), by default
its last eight counts, and arrives as the step starts; it never reaches into the step. Its start
and end move in counts, so speed and timing follow the music. Moving an Aufstellung moves only
where the walks arrive; drawn ways and bends stay. Re-cutting steps carries the dance: a moved
step start takes its Aufstellung and the walk into it along (still the same counts), a removed
step start folds into the next one, and *Tauschen* swaps where two steps start and the walks into
them. On the timeline every walk is a blue band at the end of the step it lies in. An editor
draws a way with the finger while only the walk plays slowly: the way starts where the dancer
stands when the walk begins and arrives as the walk ends, even when the finger stops early; where
the finger ends is where the dancer stands when the step starts, and the way is always soft (no
corners, soft start and stop). Every selected dancer's way can be bent by its handles. A dancer's **Blick**
(facing) at the step start holds like the Aufstellung until a later step turns on its own. While
the music plays, the Aufstellung shows the dance live and follows the step at the line. Phone
and tablet offer the same tools; on a landscape tablet they sit inline in a panel beside the big
stage instead of in sheets (ruled 2026-11-27/28, Probenraum rework; replaces the one-job-at-a-time
edit page and the step setup). Step borders always snap to the nearest count; *Auf Zählzeit
einrasten* (editor *Mehr*, remembered per device) also shows every count on the music lane and lets
the line come to rest on the nearest count when it is let go or the music is paused (ruled
2026-12-01, Florian). Counts come from the song file's analysis (one tempo, the first "1"); a
song's *Takt* pane corrects them for every editor: *Klick* to hear the counts, *Takt 1 setzen* at the
line or the "1" a count earlier/later, *Auch hier Takt 1* at a later "1" (the tempo follows, the
first "1" stays), half/double speed and *Wie erkannt* back to the analysis (ruled 2026-12-01). A
fresh analysis of the same file gives the same grid, so there is no re-run.
_UI copy_: *Bearbeiten*; Aufstellung, *Beginn*, *Schluss*, *Schritt beginnt hier*, *Schritt endet
hier*, *Auswählen*, *Alle*, *Hinlaufen*, *Laufen*, *Nicht laufen*, *Zählzeit*, Weg, *Weg gerade*,
Blick, *Wer steht hier*, *Auf Zählzeit einrasten*, *Takt*, *Takt 1 setzen*, *Auch hier Takt 1*,
*Klick*, *Wie erkannt*
_Avoid_: Anfang (for a picture, retired 2026-11-30); automatic moves (a changed Aufstellung never
walks by itself); step setup, wizard, checklist (all retired 2026-11-28); card editor, desk
editor, inspector; Zeitpunkt or Wegpunkt (for a keyframe)

**Spot**, **choreography** (act):
A **spot** is a numbered place in the formation (*Platz 1…n*), held by at most one member of the
act's group — at most one spot per person, and a member may hold none (a trainer, someone
injured). The
**choreography** is where every spot stands and moves: keyframes per spot on the music, in metres
from the centre of the stage front, so a later change of the stage size never distorts it. Every
write keeps a **version** (who, when, how: saved, restored, music replaced; versions from before
2026-11-30 may also record a removed spot — nothing removes a single spot any more); the
history lists them page by page, newest first, and restoring one writes a new version — never a
rewind. Every version of the last 14 days stays; of each older day only the last one and every
music replacement stay (thinned on the next write, RFC 0002 phase 20). A save names the
version it builds on and carries only the spots it changed; it is merged per spot and keyframe
(a keyframe is known by its place on the music) and refused only where someone else changed the
same keyframe since — the refusal names those spots and keyframes. Replacing music moves the
keyframes on it, so nothing can be merged onto or restored from a version before it. A dance has
one choreography and one set of spot holders for every evening (ruled 2026-11-28). A spot with no
place yet waits at the front of the stage until an editor places it (2026-11-30).
_UI copy_: Platz, Aufstellung, Bewegung, Fassung
_Avoid_: position (for the spot), dancer slot, formation (for the whole document)

**Running order**:
The order of acts within a single event — a per-event ordering the club app manages. Not a list
of events. It is planned late: the responsible person assembles it roughly **two to three weeks
before** the evening, so for most of an event's public life there is no running order at all.
What the public website shows of it is the **order only, never times** — the sequence is stable
enough to publish, the clock is not. Inside the club app everyone who sees the evening sees its
placed acts read-only, her own group's and her own acts marked, each with its **position only**
(*Nr. 5*) — the club app shows no stage times either (ruling 2026-10-30, RFC #53 phase 10). An
order still being planned stays visible with a note that it can change. Planner wishes, rules and
findings stay with the planners — the Regie alone sees the findings too, on the night (see
**Live direction**).
_UI copy_: Ablauf
_Avoid_: **programme** (retired), setlist

**Calendar entry** (`CalendarEntry`):
One dated entry in the club's **one** calendar — the store that holds every club-related date
alike: events, unticketed club occasions, the members-only summer event, a group's training, a
group's performance. There are not several calendars that get merged for display; every surface
is a **filter** over this one store, so a group's dates are that calendar scoped to the group.
The word was the project's largest open block from 2026-09-10 until Florian settled it on
2026-09-18: it is the plain translation of *calendar entry*, nothing cleverer. An event is one
**kind** of calendar entry (`CalendarEntryKind`), not a synonym for it — event stays narrow (a
ticketed hall evening) and never widens to cover a training.

An entry's **kind** is one of four, and a new kind is never the answer to a new need — an
**add-on** is (ruled 2026-11-10, calendar grilling):
- **plain** (*Allgemein*) — the default; a meeting, a party, the club-wide general rehearsal are plain entries
  whose title says what they are.
- **training** — a group's training (see **Training** below).
- **trip** (*Ausflug*) — the club or some of its groups going somewhere: the autumn hike, a fun
  trip, a guest performance at another club's evening.
- **event** — made only in the **events workbench**, never in the calendar.
Rehearsal, performance, meeting, party and other were retired as kinds on 2026-11-10.

Every entry carries three independent things, never collapsed into one: its **owner** (the club,
or one group — who may edit it, and who a running entry summons through the Notice), its
**audience** and its **venue**. The owner is never one person: only whoever manages the club
calendar (for the club) or a group's admins (for that group) schedule an entry, chosen-people
entries included — the calendar is the club's, not a private planner (ruled 2026-11-10).
Nobody picks the owner: it follows from the audience (ruled 2026-11-17). For the club → the club;
for one group its scheduler may own → that group; otherwise the club when the scheduler manages
the club calendar, else her own group among the audience (or the one she started from). An edit
that leaves the audience as saved keeps the owner.

The **audience** (*Für wen*) says who the entry is for, and sight follows from it (ruled
2026-11-10, calendar grilling — it replaced the chosen **visibility** *Gruppe / Verein /
Öffentlich*; the **participating groups** of
[ADR-0015](docs/adr/0015-a-calendar-entry-carries-participating-groups.md) live on as an **add-on**):
- **Club** (*Verein*) — seen by every member, concerns every member. A **training** is never for
  the club (ruled 2026-11-17): it is for its groups or chosen people.
- **Groups** (*Gruppen*, one or more) — seen by every member, concerns the members of those groups.
  A club-owned entry meant for the guard alone (its general rehearsal) has the guard as audience;
  a group that only dances somewhere is a **participating group**, not the audience.
- **Chosen people** (*Ausgewählte Personen*) — seen and concerning only those people (and whoever
  scheduled it). Anyone who may use the club app can be chosen: a running club member, a current
  member or admin of a running group though no club member, with or without an account — an admin
  may record an answer for someone who has none. A whole group may be added at once; that adds its
  current members as people, and later group changes leave the list alone. Someone taken off the
  list loses sight of the entry; her answers stay. Something a group keeps to itself is scheduled for chosen people, never hidden
  by a group-only sight.
There is no public calendar entry: only an **event** is public, and it is public by being an event.
Seen is not the same as concerned: a training everyone can see still concerns only its group.
Being in the audience grants nothing: never the right to edit the entry, never the Notice — the
owner alone does both.

A calendar entry may ask for an **attendance response** (`AttendanceResponse`, answers
yes / no / maybe) — the **Zu-/Absage add-on**, attached by whoever schedules it to any kind,
including a group's training (decided 2026-09-18, made an add-on 2026-11-10). An entry that does not ask for one collects
nothing. An **owed response** is an entry that asks for one, concerns
her and has not yet started, which she has not answered (*vielleicht* is an answer) — personal,
answered in place on **Start**, never a **to-do**. An entry **concerns** everyone in its **audience** —
for the club everyone with a running membership, for groups their current members, for chosen
people those people — never a group admin for being one (ruled 2026-11-10). Only whom the entry
is for may answer it (see **Answering**); *owed* only decides what Start asks for.

Made precise when L2 was built (ruled 2026-10-02):
- **Archived group.** An archived group confers no concern, no running and no sight.
- **Calendar without membership.** Without `club.read` (a group member or admin who is no club
  member) her calendar holds only the entries whose audience or participating groups include one of
  her groups, and the chosen-people entries she is chosen for; club-audience entries stay hidden
  (ruled 2026-10-30, RFC #53 phase 4; audience 2026-11-10).
- **Answering.** She may answer an entry — Zu-/Absage, a poll vote, her own sign-up line — only
  when it is one of **her dates** (it concerns her, she runs it via the owner or a participating
  group, or her group takes part in a club entry) or she may edit it. Everyone else who sees the
  entry sees its results but cannot answer (ruled 2026-11-10, RFC 0005 phase 9; until then anyone
  who saw an entry could answer). Withdrawing her own sign-up line stays possible. Organisers see,
  for each Funktion that asks, who it concerns that has not answered yet, and everyone sees
  *x von y*. Answering **closes once the entry is over** — its end, or start + 3 h for an
  open end (ruled 2026-11-10, RFC 0005 phase 8; until then a past entry stayed answerable).
- **Who answered what** (ruled 2026-11-10). Everyone who sees an entry sees every answer with its
  name, who recorded it on her behalf, and the *Zusage / Vielleicht / Absage* counts, also after it
  closed. Whoever may edit the entry also sees **who has not answered yet**: the people the entry
  concerns without an answer, kids without accounts included.
- **Pause.** A club-owned entry does not concern a member whose membership is paused for that
  entry's session.
- **Her dates.** An entry is one of her dates when it concerns her, when she **runs** it — she holds
  a running group-admin tenure in its owner or a participating group, shown with her function — or
  when she is **expected** at it: a club-owned entry in which a group she is a current member of
  participates. Running and expected never make a response owed. An *Absage* takes an entry off
  Start.
- **Owed horizon.** Start asks from 14 days before a training and from 42 days before any other
  kind. The horizon limits what Start asks, not what is owed.
- **Nothing asks by default** (ruled 2026-11-10, superseding 2026-10-30;
  [ADR-0038](docs/adr/0038-attendance-is-an-add-on-nothing-asks-by-default.md)). An entry asks for a
  response only when its scheduler attached the **Zu-/Absage add-on** — a training too. Attached to
  a training that a group owns or is the audience of, it **concerns** that group's members.
  A training without it takes no marks.
- **Recorded on behalf.** A group admin may mark a member of her group present or absent on one of
  the group's coming trainings, right in the calendar entry (*Für andere eintragen*, moved out of
  the act 2026-11-28) — kids without accounts too. The mark is stored as her
  response, naming who recorded it; the latest answer wins (her own answer replaces a mark), and
  the training's trail shows both. Undoing a mark restores the answer before it.
- **Push** (ruled 2026-11-10, creation pushes folded into **notifying** 2026-11-16). A phone is
  pushed when a new entry is notified to her, when she is added to an existing chosen-people entry,
  when an organiser reminds her, and when an entry she answered *Ja* or *Vielleicht* moves in time
  or place or is deleted. Asking for a response, or choosing people when creating, pushes nobody
  by itself.
- **Notifying** (*Benachrichtigen*, ruled 2026-11-16). Whoever creates an entry or an
  **announcement** may notify it: one push, once, to the people it is for — its **audience**
  (every member for the club, the groups' members for groups, the chosen people), for an
  announcement every member who can read Aushänge; never the author, and editing never notifies.
  Who the push reaches always follows the audience; there is no separate list of whom to notify.
  Notifying is one intent across every channel (ruled 2026-11-20): it also posts once into the
  **linked WhatsApp group** that stands for the audience — today only the club group, so only an
  audience of the club reaches WhatsApp. There is no separate WhatsApp switch.
  Precisely, an entry notifies the people its audience names — the club's running members, the
  groups' current members, the chosen people — never a paused member.
  It is the creator's choice each time, offered on creation only and on by default for entries
  and announcements alike. It is the only push on creation: when the entry asks for something
  (a Zu-/Absage, a poll, a sign-up list) the one push asks her to answer; left off, nothing is
  sent and the organiser may still remind later. Whoever may create it may notify it; no separate
  right to notify exists. A group admin never reaches beyond her groups, because her audience
  cannot (below).
- **A group admin's audience** (ruled 2026-11-16). Who does not manage the club calendar schedules
  for her groups only: the audience is groups she administers or chosen people from their current
  members, never the club. Seen stays apart: a groups-audience entry is still seen by every member.
  "For the club" is the club calendar's alone; "for my group, seen by the club" is hers.
- **Reminder** (*Erinnern*, ruled 2026-11-10). An organiser may push everyone a Zu-/Absage, an
  Umfrage or an Eintragsliste still waits for — the people it concerns who have not answered, not
  herself. Only by hand, at most once per Funktion every six hours, and only while it is open.
  Nothing reminds automatically, and day schedules never push.
_UI copy_: Kalendereintrag; Für wen (Verein / Gruppen / Ausgewählte Personen);
Zu-/Absage; Erinnern, Erinnert um …
_Avoid_: **appointment**, **group appointment**, schedule, calling it an event, collapsing the
audience into the owner, participant (that is one person's attendance response), guest group,
**visibility** (retired 2026-11-10 — say **audience**), confusing participating groups with the
audience, a public calendar entry

**Add-on** (`CalendarEntryAddOn`):
A piece whoever schedules a **calendar entry** — or posts an **announcement** — attaches to it so the entry does more than state a
date — the members build what they need themselves instead of the calendar growing new kinds
(ruled 2026-11-10, calendar grilling). The **attendance response** is one add-on and keeps its
fixed meaning (yes / maybe / no), because Start, the group's trainings and answers recorded on
behalf all rely on it; it is never rebuilt from a **poll**. An add-on has exactly one
**host** — a calendar entry or an announcement — which decides who it concerns, who manages it and
when it closes ([ADR-0040](docs/adr/0040-an-add-on-has-one-host-and-may-be-shown-elsewhere.md)).
Further add-ons:
- **Poll** — a question with answers the scheduler sets, single or multiple choice. Nothing in the
  app reads meaning into its answers. Whoever may answer the entry may vote and change her vote until the
  poll **closes** — when the entry starts, at an earlier closing time, or when closed by hand.
  A closed poll stays closed (moving the entry or the closing time later never reopens it), names
  who closed it by hand and states its result; only an explicit **reopen** by whoever may edit
  the entry, before the entry starts, opens it again. Once closed it can no longer be changed, and
  its question is fixed as soon as anyone voted. Votes carry names unless the poll is **anonymous**, then only counts are shown, to its scheduler
  too. Nobody adds her own answer; answers may be added later, and changed or removed only while
  nobody chose them. An entry may hold several polls. An open poll she has not voted in is owed
  and asked on Start (ruled 2026-11-11, RFC 0005 phase 14).
- **Sign-up list** — a list everyone who may answer the entry may add to: one short line per person,
  always named, its text optional, which only she may change or delete afterwards (e.g. who
  brings what to the summer party). Whoever may edit the entry may remove a line, never rewrite it. It has a title and an
  optional hint, closes and stays closed like a poll (but is never reopened), and an entry may hold several. An
  open list she holds no line on is owed and asked on Start (ruled 2026-11-11). It has no prepared
  slots.
- **Day schedule** — the plan of a long day: steps of a time and a short text, an optional title,
  always shown sorted by time. A step belongs to a day of the entry (counted from its start day),
  so moving the entry moves its schedule with it; a day only appears once the entry spans several.
  Nobody answers it, it never closes, an entry may hold several, and it is never on Start. Never
  called *Ablauf* — that is the evening's running order.
_UI copy_: Funktion, Funktion hinzufügen; Zu-/Absage, Umfrage, Eintragsliste, Mitwirkende Gruppen,
Tagesablauf; Anonym,
Abstimmen bis, Eintragen bis, Antworten bis; Aus Kalendereintrag übernehmen
_Avoid_: Baustein; feature, function, module, widget as code names; building attendance from a poll

**Usual training time** (`UsualTrainingTime`):
What a group says it usually does — optional, any number of `(weekday, time, duration, venue)`.
It is a **stated habit, shown, never binding** (ruled 2026-10-31,
[ADR-0033](docs/adr/0033-a-usual-training-time-is-shown-never-generated.md)): it writes no row per
date, nobody answers it and it summons nobody. Every calendar shows the usual training times of every
running group (club scope included, a group filter narrows them) from today on as a muted, dashed
hint on each matching day — never as a calendar entry — and drops one on a day its group has a
**training** of its own. Only the group's admins may plan a training from the hint.
_UI copy_: Übliche Trainingszeit
_Avoid_: training rhythm, training slot (retired 2026-10-31), generating trainings from it

**Training** (planned):
A concrete, dated **calendar entry** of kind *Training* that a group plans one at a time — from its
hub (*Training planen*, prefilled from the next usual training time) or from a usual-time hint in
the calendar (prefilled with that day). It is a real appointment: solid in the calendar; with the Zu-/Absage add-on attached it asks the
group's members and takes marks recorded on their behalf
([ADR-0038](docs/adr/0038-attendance-is-an-add-on-nothing-asks-by-default.md)). A training needs no usual training time and may differ from it.
_UI copy_: Training, Training planen
_Avoid_: generated training, training batch

**Venue** (`Venue`):
One of the few places the club names — the sports hall, the clubroom, the storeroom, and the
outside shops that sell its tickets (widened 2026-10-22). A club-managed list, not free text on an
entry: a **calendar entry** happens at a venue, and a **key holding** is held
for one. Because two entries at one venue at one time is a real collision, the venue is what
makes that collision findable (decided 2026-09-19).

A venue carries **its address** — street, postal code, city — and an optional **note** for what an
address cannot say („Zugang über den Hof“). It is written once here and read everywhere: a later
**event** names a venue, and the public website shows that venue's address rather than carrying
its own copy. The city field is **city** and never *venue* or *place*, because this domain already
spent that word on the place itself (German: *Stadt*, never *Ort*). A venue is **archived, never
deleted** — last season's entries still happened there (extended 2026-09-20, CA-P5 shaping).

**Capacity is not a venue's**: the club sells tickets for an *evening*, and one hall is laid out
differently for a gala session and a children's carnival — it belongs to the **event**, and it
waits on the open **seat allocation** question.

A venue may carry its **opening hours** (*Öffnungszeiten*, `VenueOpeningSlot`): weekday, opens,
closes — several per day for split hours, never past midnight. They are the venue's own, written
once and shown wherever it is a **presale place** (ruled 2026-10-22). Nor are **coordinates** (the address is the one
truth; a link is built from it) or a **public flag** (a venue is public exactly when a public
event happens there — derived, as ever, never stored).
_UI copy_: Ort; Straße, PLZ, Stadt; Hinweis
_Avoid_: room (too narrow — the sports hall is not the club's), location, place (alone — a
**presale place** is a venue in one role), free-text
places, **venue** as the name of an address's city field (that is **city**)

**Hall** (`Hall`):
One drawn room of a **venue** — walls, doors and exits, areas (stage, bar, …), pillars, marker
lines and labels, in centimetres. A venue has none or several (*Turnhalle ganz / halb*); every
event there reuses them. A hall used by a **table plan** cannot be deleted (added 2026-11-04,
plan/club-app/hall-planner.md). Its area kind `Wardrobe` is the coat check (*Garderobe*), never
the club's **clothing** (2026-12-15).
_UI copy_: Saal; Saal zeichnen
_Avoid_: room, floor plan (alone), *Raum*

**Table plan** (`TablePlan`):
How one **event** sets up one **hall**: **table rows** (a *Tisch* is a row of one; a row is
`count` tables of one **table type** end to end) that may be bound into a **table group** moved
as one. Around each table lies its **chair area** (*Stuhlbereich*); how many chairs fit a side
follows the **seating mode** (*Bequem* / *Maximal*) and the club's **seating standard** (chair
spacing, chair depth, aisle width, exit clearance). A gap below the aisle width is an
**Engstelle**, chair areas running into something an **Überschneidung**. Rows, groups and chairs
carry a number and a note — a hint, never a reservation. Counts say *Stühle*, never *Plätze*.
_UI copy_: Tischplan; Tischart, Tisch, Tischreihe, Tischgruppe, Stuhlbereich, Bestuhlung, Gang,
Engstelle, Überschneidung; Planen / Aufbau
_Avoid_: *Plätze*, seat (for a chair — seat allocation stays open), *Sitzplan*

**Key holding** (`KeyHolding`):
A person's **dated period** of holding a key for a **venue** — the same shape as a role holding,
ended and never deleted, so who held a storeroom key two years ago is still answerable. Several
per person and per venue. It is a *fact*, not an inventory: **copies are not numbered and keys are
not counted** — the questions the club actually asks are "whom do I ask to unlock" and "whom do we
need to take one back from", and the holding answers both. Every member may see who holds what
(decided 2026-09-19).

**The counting that is forbidden is the club's.** No key count belongs on the club hub or in a
club statistic — there the club names holders, never a number. The **back office** counts, and
must: `/manage/keys` and its tile show how many handovers are currently running and to how many
persons, because handing one out and taking one back is the whole job of that screen (clarified
2026-09-20, CA-P5).

A **key to take back** is a running key holding of a person who is no longer **active in the
club**; it is a to-do for whoever holds `key_holdings.manage` and carries the chip *nicht im Verein
aktiv* in `/manage/keys` (ruled 2026-10-02, L2).
_UI copy_: Schlüssel; *Schlüssel zurückholen*
_Avoid_: key number, counting keys as a club statistic, access, access right (a key is metal, a
**permission** is a right in the app — never the same word)

**Live direction**:
Running an event's running order on the night itself: the **Regie** advances the running order
and everyone else sees what is on stage now and who is next. It is the running order in its live
state, not a second ordering — the running order stays the one truth, live direction moves a
pointer through it. Confirmed as a real club domain 2026-09-08 (app-shell design handoff).
The **Regie** is whoever holds *Live-Regie führen* (`events.live_direction`) — a right of its own,
so stage crew can run the night without planning rights; any number of devices may run it at
once and all stay in step (ruled 2026-12-09, Live-Regie grilling). For its holders *Live-Regie*
is a menu point of its own and a feature on Start: it leads to the evening live now, otherwise to
the events to run, the next one first — events *in Vorbereitung* among them, for a Probelauf only;
*QR-Code drucken* is found there too (ruled 2026-12-09).
An evening goes **live** only when the Regie presses *Live starten* — for any event, on any day;
nothing starts it by itself. Live begins with nothing on stage (*Als Erstes* …); each *Weiter*
puts the next act on stage, and *Weiter* on the last act ends it (*Ende des Abends*), which
*Zurück* reopens. Afterwards the evening is its running order again, every act done.
*Zurück* while still *Als Erstes* takes *Live starten* back: the event is no longer live. *Live
beenden* ends the evening at any moment, like *Ende des Abends*: acts that did not perform stay
in the running order, unticked and unmarked, and *Zurück* reopens it with the act that was on stage
(ruled 2026-12-09).
A **Probelauf** is a live evening run for trying it out: everything runs, but only holders of
*Live-Regie führen* see it — members and guests see nothing; it ends like any live evening, and
once ended a new Probelauf starts it over from the top (2026-12-11). Its
pushes go to whoever started it alone, every call as if she were in every group, each marked
*Probelauf* (ruled 2026-12-09).
*Verschieben* on the night changes the **running order itself** — the planners' Ablauf and every
screen that shows the evening — and moves only acts not yet on stage, among themselves; a planner's
edit while live changes the same order. A Probelauf moves acts on its own copy, gone when it ends.
Moving, the Regie sees the planners' **findings** — a *Konflikt* or *Hinweis* where the act would
land, and on the rows after — and they never block; wishes, rules and *Vorschlag* stay with the
planners, and nobody else sees the findings (ruled 2026-12-09).
An act that drops out on the night is **taken out of the running order**; the acts after it move
up (ruled 2026-12-09 — no *fällt aus* mark, the evening's order keeps no trace of it).
The Regie may **add** an act on the night anywhere among the acts not yet on stage — any act the
planners could put in this evening, a group's act or an *Ablaufpunkt* such as *Gastauftritt*;
she never creates one (ruled 2026-12-09). An *Ablaufpunkt* has no group, so it calls nobody.
A live evening pushes three things: **Jetzt live** — once, at *Live starten*, to everyone who
sees the event, on its own topic *Live* (on by default, switchable; a Probelauf's only to whoever
started it) (ruled 2026-12-11) —, the **Aufstellen call** — once per act, to its group,
when the act before it goes on stage (the first act's at *Live starten*), or when a move on the
night makes it the next act while one is on stage (built 2026-12-10, RFC 0018 phase 3) — and **Reihenfolge
geändert**, to every group whose act's number changed, the group of a removed act included
(ruled 2026-12-09). Every push waits ten seconds before it goes out, and goes out only if it is
still true then, so the Regie can take back a slip (*Zurück*, a move undone) without anyone
being buzzed (*Zurück* at *Als Erstes* within the wait stops *Jetzt live* too); screens follow at once. The Regie sees every call and order change still waiting, with its seconds
left (*Wartende Benachrichtigungen*). An act's call goes out at most once a night: *Weiter*
again after *Zurück* sends nothing new, *Zurück* sends nothing, and there is no calling a group
again by hand (ruled 2026-12-09). The two performer pushes are one topic, *Auftritte*, which members of a group
with an act hear, on by default and switched off like any other topic; a Probelauf's pushes
come through it too (ruled 2026-12-09). Nothing is timed: no clock times, durations, meeting points,
readiness or changing calls. A live evening has no breaks: like its running order, it knows no
*Pause* and no interruption — an act stays on stage until the next *Weiter* (ruled 2026-12-09).
Every member who sees the event sees its live evening on one screen, her own acts marked; only
performers get calls. While live, a **live bar** floats above the app's nav bar on every screen
(*Jetzt*, *Als Nächstes*; red with *Aufstellen* when one's own act is next); tapping it opens the
whole order in a drawer over the screen — there is no live screen of its own, and Start shows no
live tile while live (ruled 2026-12-11). An event *in Vorbereitung* is seen
by no member, so it can only run as a Probelauf (ruled 2026-12-09). The live evening is the order
only: nothing from a dance's training material — no spot, no Aufstellung, no free spots (ruled
2026-12-09). Guests follow it at the **live link**: one fixed website address that shows the
evening running now — *Jetzt*, *Als Nächstes*, the rest of the order with what is done ticked; no
login, no *Merken* — so one printed QR code serves every
evening; the club prints its QR code once (*QR-Code drucken*) and reuses it (ruled 2026-12-09,
[ADR-0051](docs/adr/0051-a-live-evening-reaches-guests-and-monitors-through-one-public-stream.md)).
While no real evening is live, a running Probelauf on an evening the website shows comes up at
the live link marked *Probelauf*, so the whole chain can be tried; the real evening always wins
(ruled 2026-12-11, reversing "never a Probelauf"). No other page of the website follows the evening; the event page stays as it is — guests in the
hall have the live link, and nobody else opens the website then (ruled 2026-12-10). An evening the
website never shows — a *Generalprobe* — runs live for members and monitors only; the live link
never shows it. With no evening live that the website shows, the live link shows today's evening —
its order with nothing on stage yet, so a guest scanning before *Live starten* sees it turn live,
and everything done after its end; with no such evening today it leads to the next event's page,
else to the list of events (2026-12-10). At most one evening is live at a time: *Live
starten* is refused while another evening is live, naming it; a Probelauf does not count (ruled
2026-12-09).
_UI copy_: Live-Regie; Regie; *Live-Regie führen*; *Live starten*; *Live beenden*; *Probelauf*; *Weiter*;
*Zurück*; *Als Erstes*; *Ende des Abends*; *Aufstellen*; *Reihenfolge geändert*; *Wartende Benachrichtigungen*; *Auftritte* (push topic); *Jetzt live*; *Live* (push topic); *QR-Code drucken*
_Avoid_: direction (alone — too broad), show control, moderation; *Regisseur* or one fixed
operator device (several devices run the Regie together); *Ich bin da*, *Bereit*, *Umziehen*,
*Treffpunkt*, stage times, *Pause*, *Unterbrochen*; a Präsident's own view — the Präsident uses
the live view, or holds *Live-Regie führen*; any WhatsApp post or club-assistant answer about the
live evening (all ruled out 2026-12-09)

**Backstage monitor**:
A screen backstage (a TV, an old laptop) that shows one live evening: what is on stage now, very
large, the call that is out, the next acts, and *Bühne frei* for a moment on every *Weiter*. It
carries no account: it shows a code, a Regie device pairs it to the evening, and the pairing ends
with *Ende des Abends*, *Live beenden* or when the Regie removes it — and when the real evening is
started over a Probelauf, which drops the Probelauf's monitors; it sees no more than guests do. It works in a
Probelauf too (ruled 2026-12-09,
[ADR-0051](docs/adr/0051-a-live-evening-reaches-guests-and-monitors-through-one-public-stream.md)).
_UI copy_: Monitor; *Monitor verbinden*; *Monitor verbunden*; *Bühne frei*
_Avoid_: display, screen (as the term); signing a person's account in on it

**Ticket**:
The unit the club sells for an **event** — one admission for one person. Price is flat within an
evening and differs between evenings. The word in every UI surface is **Karte**; the English
"Ticket" is banned in copy and labels (the masthead's "Tickets" chip was retired in E3 — the club
sells tickets, but the way in is the event list, so that is what the masthead names).
_UI copy_: Karte
_Avoid_: "Ticket" (in German copy), *Eintrittskarte* (in labels — too long), seat (that is the
seat, not the entitlement)

**Order**:
One purchase of one or more tickets by one buyer — the unit the checkout produces and the
confirmation mail refers to. A public buyer needs no account (guest checkout); an order is
retrieved via an unguessable token link (`orderCode`) sent by mail, never by a guessable number;
self-registering an account to keep orders is optional. Pinned 2026-08-18 (order-flow shaping).
Not a **clothing order**: that is a member's order in the club's store, with its own lines,
cart and cash payment — the two never share a model or a screen (2026-12-15).
_UI copy_: Bestellung
_Avoid_: "Order" (in German copy), cart (there is no persistent cart — the clothing store's
device cart is the store's own), booking

**Online sales**:
Whether an **event**'s tickets can be bought on the website — a channel, chosen per event, never a
synonym for **presale** (an event without online sales still has a presale, just not on the web).
An event without online sales is sold at its **presale places** (ruled 2026-10-22; the ticket
requests of L6 were removed the same day — the club does not want them).
_UI copy_: Online-Kartenverkauf
_Avoid_: online presale (presale is the window, not the channel)

**Presale place** (`EventPresalePlace`):
A **venue** where an **event**'s tickets can be bought in person — the clubroom, a bakery, a bank
branch. An event names none, one or several, in the order the club picks them; the website shows
them, with each venue's **opening hours**, only while tickets can be bought there (presale
scheduled or running, not sold out, not cancelled, evening not begun) and never an archived venue.
Nothing is requested, reserved or counted in the app (ruled 2026-10-22, replacing the L6 ticket
request).
_UI copy_: Vorverkaufsstelle; *Karten gibt es bei*; *Ab {Datum} bei*
_Avoid_: ticket request, Kartenanfrage (removed), outlet, shop (a presale place is a venue)

**Presale** (short **VVK** in copy):
The window in which tickets for an event can be bought, before the evening itself. An event's
public sales lifecycle is announced → presale announced → presale running → sold out / presale
ended. Not every event has a presale date from the start — it is announced when the club sets it.
_UI copy_: Vorverkauf (VVK); angekündigt / läuft / ausverkauft / beendet
_Avoid_: ticket sale, "Presale" (in German copy)

**Ticket availability**:
How many tickets an event **without online sales** still has, in the club's rough words —
*available*, *few left*, *sold out* — set by hand once its **presale** has begun; before that the
presale date alone speaks. The date decides *when*, the person decides *how much*, so the two never
contradict (ruled 2026-10-07, L6 shaping). **Cancelling** an event is not an availability: it is
the event's own act, whatever its channel.
_UI copy_: Karten verfügbar / Nur noch wenige Karten / Ausverkauft; *Abgesagt*
_Avoid_: free count, stock, capacity (those are counted, this is said)

**Ticket exchange**:
The planned place where a ticket for a sold-out evening can change hands — the club's answer to
"sold out is not the end". **Its mechanics are undecided** (return flow, waitlist, who gets first
refusal), **and so are its values** (fixed price, club-run instead of private resale) —
assumptions, not club decisions (exchange shaping, 2026-09-01). The only confirmed fact is that a
ticket exchange is planned. The ticket-exchange page itself may present values and mechanics as
**clearly-framed plans in the making** — visibly labelled as in planning, nothing stated as
existing, decided or guaranteed (amended 2026-09-01); every other surface states only that it
exists.
_UI copy_: Kartenbörse
_Avoid_: exchange (alone — ambiguous), resale, secondary market

### Public communication

**News**:
The public website's news section — the chronological stream of **news posts**. Deliberately not
a blog: no tags, comments, author pages or search — and no archive: older sessions follow the
current one on the same page.
_UI copy_: Aktuelles
_Avoid_: blog, updates

**News post**:
One dated announcement in **news** — a short notice or report (the motto proclamation, a result,
a call for helpers). Carries exactly one **news category**. It is a **draft** (seen only in the
**news workbench**) until **published**, which dates it; a published news post can be
**withdrawn** — gone from the website, kept in the workbench — and published again (ruled
2026-10-09, L7b shaping). Its **author** is whoever started the draft — editing or publishing it
changes nothing — and its byline names her; a news post started by the **managing login**, or
whose author was erased, names nobody. It shows at most one **news picture** — uploaded, or
picked from the **gallery** as a copy — with an optional caption that also carries the photo
credit; never pictures inside its text. It may be tied to one **event** and to one **published**
**album**, each optional; a tie the website can no longer show — the album unpublished, the event
deleted — simply drops from its public face. Its address and its date are fixed at its first
publication: a later title change or republishing after a withdrawal changes neither. Edits to a
published news post — its **news picture**, its cut and its caption included — are its **pending
changes** — one shared working copy, invisible on the website until published, or discarded. Only a draft or a withdrawn news post can be deleted —
for good, its **news picture** with it.
_UI copy_: Meldung
_Avoid_: **fee** (German *Beitrag* means both a post and the membership fee — in this domain it
is only ever the fee), article, post

**Mention** (news post, announcement):
A name in a **news post**'s text that points at a **group** shown publicly or a person holding a
seat in a **public board office** — only those can be mentioned. While that stays true, the
website opens a small card in place: the group's picture and description, or her **portrait** and
office. When it ends — she leaves the board, the group is hidden, she is erased — the mention
falls back to the name as written, plain text; erasure never rewrites authored text (ruled
2026-10-09, L7b shaping). An **announcement**'s text mentions more, since only members read it — see
**Announcement** (ruled 2026-11-12).
_UI copy_: Erwähnung
_Avoid_: tag, link (for a mention)

**Teaser** (news post):
The one or two plain sentences that open a **news post** and stand for it wherever it is not read
whole — its card, the lead post, a shared link.
_UI copy_: Vorspann
_Avoid_: excerpt, summary, lead (that is the **lead post**)

**News category**:
The one label a **news post** carries, from a fixed set. Label only — the public site offers no
filtering by it.
_UI copy_: Kategorie
_Avoid_: tag, section

**News workbench**:
The club app's own hub for **news**, beside club management, where news posts are written,
published and withdrawn; open to whoever may manage news. Members also read the published news
in the club app — a panel on the club hub, a list and the article, exactly what the website shows,
nothing member-only (Florian, 2026-11-01; reverses the L7b ruling of 2026-10-09).
_UI copy_: Aktuelles
_Avoid_: news admin, CMS, editor (for the hub)

**Jeck-Check** (`GroupMatcher`):
The public website's quiz that tells a visitor which **group** fits them. It is built like a
voting-advice quiz: the visitor answers one shared set of **statements**, and every group has
taken a **stance** on the same statements, so groups are compared on equal terms (ruled
2026-11-11).
A group **takes part** on its own, with no switch: once it has taken a stance on every
statement it is in, and a statement added later never pushes it out — that statement simply
does not count for the group until it answers (ruled 2026-11-11). A group that does not want to be
in never answers. The website leaves the Jeck-Check out while fewer than two groups take part or
the pool is empty. Every unanswered statement is a to-do for the group's admins,
whether the group takes part or not.
_UI copy_: Jeck-Check; neue Aussage
_Avoid_: group matcher (in prose), quiz, test, opting in

**Statement** (Jeck-Check):
One sentence in the **Jeck-Check**'s shared pool that a visitor agrees or disagrees with. Only
whoever may maintain the Jeck-Check writes statements: they add, reword, order and delete them, and
keep at most ten in the pool — with the age question that makes eleven questions at most. Groups do
not propose statements (dropped 2026-11-11). Every statement in the pool reaches the website, and
every group takes a **stance** on every one, so no group has statements of its own (ruled
2026-11-11). A statement a group has not yet taken a stance on does not count for that group.
Rewording keeps the stances already taken and flags the statement as **changed** for every group
until it looks again.
_UI copy_: Aussage; hinzufügen, geändert
_Avoid_: question (for a statement), group question, proposal

**Stance** (Jeck-Check):
A **group**'s answer to one **statement** — yes, neutral or no — together with how much that
statement matters to the group, on three levels: minor, important, very important. The group's
admins maintain the stances and **admission ages** on the group's own Jeck-Check page; the club
side keeps the pool and sees which group has answered what.
_UI copy_: Haltung; Ja / Neutral / Nein; nebensächlich / wichtig / besonders wichtig
_Avoid_: position, answer (that is the visitor's)

**Admission ages** (Jeck-Check):
The **age bands** a **group** takes new people from — ticked by the group from one fixed,
club-wide set of bands that the club does not edit. The **Jeck-Check** opens by asking the
visitor's age, and a group whose admission ages do not include it drops out of the result; a
group that ticked no band never drops out. Admission ages describe who a group *takes in*, not how
old its people *are*, and they appear nowhere but in the Jeck-Check, never on the **group
profile** (ruled 2026-11-11; this is not the ruled-out *age group*).
_UI copy_: Aufnahmealter
_Avoid_: age group, target age, age range of the group

### Internal communication

**Announcement** (`Announcement`):
A club announcement inside the club app, shown on the club hub — the digital notice board.
**Explicitly not a chat**: no replies, no threads, no reactions. It is **club-wide**; an
announcement meant for one group belongs in that group's hub, not here, which is what keeps the
club hub identical for every viewer (pinned 2026-09-18, CA-P3 shaping). **That second half is a
promissory note, not a built thing**: CA-P6 ruled on 2026-09-21 that the group hub gets no
announcements, so an announcement has exactly one scope today and a group has no way to tell its
group anything inside the app. Posting is a permission the club grants to whichever roles it
counts as board; reading one is not.

It carries a **title**, a **body**, its **author**, its date, an optional **valid until** and its
**add-ons** (settled 2026-09-19; add-ons and mentions added 2026-11-12). Its body is written like a
**news post**'s text — the same subset, the same editor — and may hold **mentions** of any person
or group a member can look up, a **calendar entry**, an **event**, a published **news post** or an
**album**; a mention whose target is gone or out of the reader's sight reads as plain text, and
being mentioned pushes nobody. Posting one pushes only when its author **notifies** it
(2026-11-16; until then posting always pushed); editing never pushes. Withdrawing deletes it with its own add-ons and their answers.

Its add-ons are of two sorts, in one order its author sets:
- **Own add-ons** — a **Zu-/Absage** (to the announcement itself), **polls** and **sign-up lists**;
  never a day schedule or participating groups, which need a date. They concern every running club
  member (paused ones not) and are owed on Start like a calendar entry's. Whoever may change the
  announcement manages them and may remind (*Erinnern*). Each closes at its own closing time, at
  the end of the *valid until* day, or by hand — whichever comes first; with none of them it stays
  open until closed or withdrawn.
- **Taken-over add-ons** — a calendar entry's add-ons shown on the announcement, the very same
  ones: an answer given there is an answer on the entry, and the entry decides who may answer, who
  manages it and when it closes. Only an entry every member can see (audience club or groups) can
  lend its add-ons; when the entry or the add-on goes, it silently leaves the announcement. On
  Start it is listed once, under its entry. Taking one over pushes nobody. Code calls such a
  borrowed add-on a "loan" (`AnnouncementBorrowedAddOn`); in the language a **loan** is only a
  clothing *Leihgabe* (2026-12-15).

Reactions, a news category, pinning and a **read receipt**
("read by 87") were each weighed and rejected: a notice board that scores its notices is a feed,
and the club has no rule that asks anyone to prove they read one. Whether an announcement is *new
to you* is answered by a single last-seen moment on the account, never by tracking each
announcement against each reader. Opening the new Aushänge — on Start or on the board — moves that
moment to the newest announcement shown, never backwards and never past now. Start lists every
current announcement (not past its *Gültig bis*) for as long as it stays current; it marks one as
new only when someone else wrote it, it is at most 60 days old and was published after her
last-seen moment (ruled 2026-10-02, L2; "always on Start while current" ruled 2026-11-13).
_UI copy_: Aushang; Titel, Text, Autor, Gültig bis; Neuer Aushang; Erwähnung
_Avoid_: notice (that is the shell's live-evening layer), news post (that is public website news),
message, chat, bulletin board, category, attachment, read receipt, copying an entry's add-ons

**Linked WhatsApp group** (*WhatsApp-Gruppe*):
An existing WhatsApp group the club's bot belongs to and that stands for one **audience**: the
**club group** (*Vereinsgruppe*) stands for the club, and each other one for exactly one app
**group** (ruled 2026-11-20). For now only the club group is linked; per-group links come later.
_Avoid_: channel, community, chat (an **announcement** is explicitly not a chat)

**WhatsApp post**:
What notifying puts into a linked WhatsApp group: the post itself, then one message per answerable
add-on — a calendar entry's Zu-/Absage as a WhatsApp event, an announcement's as a Ja/Nein/
Vielleicht poll, a named poll as a poll; an anonymous poll and a sign-up list only as a link into
the app. Moving or deleting the host, or closing an add-on, is answered in the group as a reply;
answers arriving after closing count for nothing (ruled 2026-11-20); the late sender alone is told
so in one private message per add-on, never in the group (ruled 2026-11-22). It speaks for the club, with
a small hint naming its author.

**WhatsApp match**:
A WhatsApp sender is recognised by the phone of her **contact details** — there is no second
number (ruled 2026-11-20); the phone field says that it is the number WhatsApp is matched with.
A sender whose number no single person carries is **unassigned** (*nicht zugeordnet*): her answer
counts for nobody and is only shown to the add-on's organiser by WhatsApp name; nobody assigns a
number from it (ruled 2026-11-20).
_Avoid_: WhatsApp number (as a separate field)

**Group keeping** (*Vereinsgruppe verwalten*):
The club's switch, off by default, that lets the bot change who is in the club group; while off it
only posts and reads answers (ruled 2026-11-20). The bot only ever adds; it never removes anyone
from the group.

**Group consent** (*In die Vereinsgruppe aufnehmen*):
A person's yes to being added to the club group, no by default — given by herself, or for a
person without an account by a manager on her word. It only permits adding; withdrawing it removes
nobody. When her WhatsApp refuses the add, the bot never writes to her directly — the app offers
her the invite instead, and a manager sees whom to hand it to (ruled 2026-11-20). The bot tries
her number once: once she is in the group — added by the bot or joined herself — she is never
added again, also after she left it; a refused add waits until she joins through the invite. A
new phone number counts as a new try. The bot adds at most three people every ten minutes (built
2026-11-21, RFC 0010 phase 7).
_Avoid_: opt-in, subscription

**Club assistant** (*Vereinsassistent*):
The bot answering a person's private WhatsApp message from the club's data. It answers only a
sender matched to an affiliated person, and only with what that person may see in the app; any
other sender is told once a day that it answers only members whose number is on record (ruled
2026-11-24). It only answers and never changes anything — where acting would be the next step it
links to the app screen (ruled 2026-11-24). It knows club matters and counts but nothing about
other persons — no names, contact details, birthdays or who answered what; about the asker herself
it may answer (ruled 2026-11-24). It knows an entry's or announcement's add-ons in full but with
counts instead of names — a sign-up list's lines without who wrote them — and an event's **running
order** as positions, like the app (ruled 2026-11-24). A person holding a **permission** also gets
what it lets her see — events in preparation and their **event steps**, a running order's planning
state, the table plan, her **to-dos** — still as counts, never other persons' names (ruled
2026-11-24). It says once to each person that it is an AI. It remembers a
conversation while the messages are at most 30 minutes apart, keeps what was asked and answered
for 7 days, and nobody reads it in the app (ruled 2026-11-24). The club switches it on in the
system settings (off by default) and gives it a **monthly budget** in euros; a person may ask a
limited number of questions a day; once either is used up it says so instead of answering
(ruled 2026-11-24). It speaks German with *du*, short and with plenty of carnival humour — the
facts stay exact and come first; what Furria does not hold it says it does not know (ruled
2026-11-24). It reads text only. See [ADR-0043](docs/adr/0043-the-club-assistant-reads-club-data-through-an-outside-llm.md).
_Avoid_: chatbot, AI, agent, "the bot" (that is the club's WhatsApp number as a whole)

### Photos and videos

**Media store**:
The platform's one store for uploaded pictures and videos, with no screen of its own. It holds
**media items**; every use (a **portrait**, a **group picture**, a **news picture**, an **event
picture**, the **gallery**, a **website picture**) owns its items.
_Avoid_: media library, file store, uploads (as a noun)

**Media item** (`MediaItem`):
One uploaded photo or video together with everything derived from it. It has **exactly one
owner** — a person (her **portrait**), a group (its **group picture**), a **news post** (its
**news picture**), an **event** (its **event picture**), a **session record** (its **session
logo**), the **gallery**, an **upload link** (its inbox) or the website (a **website picture**). Using
one owner's picture for another *copies* it into a new media item, so a takedown or deletion in
one use never breaks another.
_Avoid_: file, asset, attachment, media (as a countable noun)

**Gallery** (`Gallery`):
The club's collection of photos and videos, organised in **albums** and kept in the club app.
**Published** albums are its **public face** on the website — one gallery, not two: the website
page is a view of it, not a separate thing. Replaces the retired *member photo library*
(2026-10-08, L7a shaping).
_UI copy_: Galerie
_Avoid_: member photo library, photo library, media library, photo archive

**Album** (`Album`):
Everything the **gallery** holds of exactly **one** club occasion (gala session, parade, season
opening) or one theme (*Archiv Session 1985*) — every photo and video, not a selection. Not bound to the retired **programme** — an
album may cover an unticketed occasion the event list doesn't show. **It has no date of its
own** (ruled 2026-10-08, L7a shaping): it is linked to a **calendar entry** — its date and session
come from the entry — or, for what the calendar never held (*Archiv Session 1985*), to a
**session** directly; or to neither, a **free album**. Only an album with a session can appear on
the public face; a free album stays in the club app. Widened the same day from "the curated set";
the curation now lives in its **public selection**.
_UI copy_: Album
_Avoid_: gallery (for a single album), folder, collection

**Inbox**:
The **gallery** media items one uploader has not yet placed in an **album** — her workbench for
deleting rejects and sorting the rest. **One per uploader**; those who manage the gallery see and
sort every inbox. Members see nothing in it. An item is in **at most one album**, and in none
exactly while it sits in its uploader's inbox; placing it in an album takes it out. Deleting from
the inbox is final. Uploading straight into an album skips it.
_UI copy_: Eingang
_Avoid_: unsorted, drafts, uploads, staging

**Intake** (`Intake`):
The club's way to bring a new person into the registry when the club has **already decided** who
she is to it: someone with the right starts it with only what the club decides — whether she
becomes a **member** and from when (today unless said otherwise, past or future allowed), which
**groups** she joins, and optionally *Für wen?*, a label that only tells open intakes apart — and
she fills in her own details herself through a secret **intake link**, shown as a QR on the
starter's screen or shared. It is the reverse of a **membership application**: no decision waits
on her word, so an intake is never an **admission**, and it needs no membership at all. It needs
**at least one affiliation** — a membership or a group — or the person it makes would not belong
in the registry. `persons.manage` starts any intake; a **group admin** starts one for the groups
she runs, never with a membership — the trainer brings a new dancer in, the club decides on
members (ruled 2026-11-19).
She gives her name and birth date always, her address when she becomes a member, and optionally
phone, email (*für die App*), whether her contact details are shown to members, and her
**portrait**. The form asks nothing about age and no guardian; the starter has met her. On
submit the person, her membership and her group memberships are made at once, the membership
recording that it came from an intake and by whom — unless the registry already holds someone with
her email or her name and birth date: then the intake waits **zu prüfen**, and whoever may act on
it decides *Das ist sie* (fills only what the registry lacks, a former member keeps her *Mitglied
seit*, a running membership is not opened twice) or *Neue Person*. She is never told a match
exists. Starting the intake is the club's decision to invite her: when she gave an email and is
**eligible** (the club's **age of consent**), the **invitation** goes out on completion with the
starter as its issuer — a group admin's intake included
([ADR-0041](docs/adr/0041-an-intake-invites-on-its-starters-decision.md)) — and her last screen
offers to set up the app right away.
The intake link is open **7 days**, used once; the starter or `persons.manage` can show it again,
**renew** it (new link, the old one void) or **discard** the intake. States: *offen*,
*abgelaufen*, *zu prüfen*, *abgeschlossen*, *verworfen*. `persons.manage` sees every intake, a
group admin those of her groups; the starter is told by push when hers is completed or waits for
review. An intake holds her details only until it is decided — afterwards it keeps who started
it, when, and what it opened; a discarded or expired one keeps nothing of hers.
_UI copy_: QR-Anmeldung; *QR-Code erstellen*; *QR-Anmeldungen* (a row in *Personenverwaltung*, no own hub row); *Für wen?*; *offen* · *abgelaufen* ·
*zu prüfen* · *abgeschlossen* · *verworfen*; *QR-Anmeldung verwerfen*; *App jetzt einrichten*
_Avoid_: Neuzugang, onboarding, registration, bare Anmeldung (sign-in owns that word — always *QR-Anmeldung*), Aufnahme (that is the
admission), auto-matching a found person

**Upload link** (`UploadLink`):
A secret link someone who manages the **gallery** makes for one occasion and posts into the club's
group chat, so that anyone holding it — member or not, signed in or not — can upload their photos
and videos of the evening from their phone, with their name if they like. It is **open for 7 days**
from its making and can be **ended early** by any gallery manager; after that it takes nothing new
(an upload already under way may still finish, unless the link was ended). Whatever comes through
it lands in **its own inbox**: the media items are owned by the link — not by the gallery, not by
the uploader — so nothing a stranger sent shows anywhere in the gallery until a gallery manager
has sorted it at the usual inbox desk; placing an item in an **album** hands it to the gallery,
deleting it is final. Those who hold the link see only what they themselves sent in that visit,
never anyone else's. Made 2026-11-01 (Florian: "der Fotograf erzeugt einen Link für die
WhatsApp-Gruppe").
_UI copy_: Sammellink; *Sammellink erstellen*, *beenden*, *offen bis*, *abgelaufen*, *beendet*
_Avoid_: share link, guest upload, token, drop box, "Upload-Link" (in copy)

**Bin**:
Where gallery items deleted from an **album**, and whole albums, wait **30 days** before they are
gone for good — restorable until then. The **inbox** has no bin: deleting a reject is final.
_UI copy_: Papierkorb
_Avoid_: trash, archive (an archived thing is kept, not on its way out)

**Public selection**:
The hand-picked photos of an **album** — roughly a dozen — that its public face shows once the
album is **published**. Publishing releases the selection, never the whole album; videos are not
in it.
_UI copy_: Auswahl
_Avoid_: public flag, highlights, favourites

**Picture slot** (`PictureSlot`):
A fixed place on the website that shows a photo — the landing hero, the club story, the share
image — declared by the website itself, never created or deleted in the club app. It has a page, a
description of where it sits and one or more **positions**, each with its own format (the gallery
header's photo stack is one slot of three). A new slot appears empty until it is filled; an empty
slot shows the website's branded surface, never a stand-in photo. Kept in the **gallery** under
*Website*, which looks like an album but is none: it has no occasion, session, bin or publishing —
what fills a slot is public at once (decided 2026-10-12, L7c shaping).
_UI copy_: Bildplatz; the gallery entry *Website*
_Avoid_: placeholder (the empty visual), album (for the *Website* entry), banner, asset

**Website picture** (`WebsitePicture`):
The **media item** filling one position of a **picture slot**, owned by the website. Uploaded or
picked from the gallery — picking copies, so a later takedown in the album does not reach it;
replacing or clearing the slot is its own act. It carries an alt text unless its slot is
decorative. Set by whoever releases photos to the public (`gallery.publish`) (decided 2026-10-12,
L7c shaping).
_UI copy_: Websitebild
_Avoid_: hero image, site asset, stock photo

**Event picture**:
The **one** photo of an **event**, a **media item** the event owns, cut to **2:1** the same
non-destructive way as a group picture. It shows wherever the event appears as a card or a page —
on the website (the landing's event cards, the event page, a news article's event card, the link
preview) and in the club app (the events workbench, the event's calendar entry). Uploaded or picked
from the **gallery** — picking copies. Without one the event shows the website's branded surface.
Set in the **events workbench** by `events.manage`, live at once, gone with the event; a
**cancelled** event keeps it (decided 2026-10-12, L7d shaping).
_UI copy_: Veranstaltungsbild
_Avoid_: poster, flyer (a poster is advertising material, not the event's picture), key visual,
cover, event photo (photos *of* the evening belong in its album)

### Clothing

**Clothing** (*Klamotten*):
The club's store for its clothing — guard uniforms, softshell jackets, hoodies, caps. Members use
it like any ordinary webshop: a grid of **clothing articles**, an article page, a cart,
*Bestellen*, and *Mein Konto* with their **clothing orders** and the pieces they have borrowed
(**loans**). It shows no club process: no forms, no codes. Everyone **affiliated** with the club
shops; ordering for children or family waits for a household model. Members get pushes only, never
mails — one when a line is *Abholbereit*. Two **push topics** carry the store (ruled 2026-12-15):
*Klamotten* (`ClothingOrders`, members — a line of theirs is *Abholbereit*) and
*Klamotten-Bestellungen* (`ClothingDesk`, the **Kleiderwart** — a new order). Like the **beer list**, the store knows no **session**
boundary. The **Kleiderwart** runs all of it from one hub. Confirmed as a club domain 2026-09-08
(as *Wardrobe*, app-shell handoff); made a store 2026-12-15 (Florian, RFC 0020), which retires the
old entry's *Avoid* of "clothing" and "merch": the store now sells as well as lends.
_UI copy_: Klamotten; *Mein Konto*; *Warenkorb*; *Bestellen*; *Klamotten* / *Klamotten-Bestellungen*
(push topics)
_Avoid_: wardrobe (in code that is the hall's coat check, *Garderobe* — `HallAreaKind.Wardrobe`),
merch, shop (as the term), uniform (only one kind)

**Clothing article** (`ClothingArticle`):
One piece of clothing the store offers. Its **kind** is either *Kaufen* (`Sale`, bought for a
price) or a *Leihgabe* (`Loan`, lent free, price 0). Both use the same card, article page, cart and
order and sit in the same categories; a Leihgabe differs only by its *Leihgabe* badge. Its
**category** is one of a short fixed list — *Oberteile*, *Jacken*, *Kopfbedeckung*, *Accessoires*,
*Uniform* — chosen by the Kleiderwart. It is shown to every member or only to members of chosen
**groups**; members filter by category and, when they have group-only articles, by *Für
<Gruppe>*. It shows a front and a back photo, or else a built-in **silhouette** (hoodie, T-shirt,
cap, …) in the variant's colour, and may be **personalisable**. An article with open order lines
cannot be archived until they are done or cancelled (ruled 2026-12-15).
_UI copy_: Artikel; *Kaufen*; *Leihgabe*; *Für <Gruppe>*
_Avoid_: product, item, merch, *Drink* (the beer list's)

**Variant** (`ClothingVariant`):
One **colour × size** of a clothing article — the unit that is stocked, ordered and handed out.
Unique per article; a colour name has one colour value per article; it may carry a surcharge
(*XXL +3 €*). A variant with open order lines cannot
be switched off until they are done or cancelled (ruled 2026-12-15).
_UI copy_: Farbe, Größe
_Avoid_: SKU, option

**Clothing stock**:
The club's pieces on the shelf, per **variant**, **derived from stock movements**, never a stored
count (ruled 2026-12-15, [ADR-0052](docs/adr/0052-clothing-is-served-from-stock-unless-the-kleiderwart-opens-a-batch-order.md)).
A **stock movement** is one signed booking: *Receipt* (*Wareneingang*) and *Return* add,
*HandOut* and *WriteOff* (*Ausmustern*) take away, a *Correction* goes either way, and each names
who booked it and when. **On hand** is the sum of a variant's movements; **reserved** is the
order lines that hold a unit and are not yet handed out; **free** = on hand − reserved, never
below 0. A count is never typed over: *Bestand zählen* books the difference between counted and on
hand as a Correction. **Allocation**: on *Bestellen* a line holds a unit if one is free
(*reserviert*), else it **waits** and the member reads *Nicht vorrätig – kann etwas dauern*.
Whenever free stock rises — a receipt, a cancel, a return, a positive correction, a batch's
surplus — the oldest waiting lines of that variant are served first, in the same act. Everything
goes through stock unless a **Sammelbestellung** is open for the article.
_UI copy_: Bestand; *vorrätig* / *nicht vorrätig*; *Wareneingang*; *Bestand zählen*;
*Ausmustern*; *Nicht vorrätig – kann etwas dauern*
_Avoid_: inventory, Lager (that is the storeroom), the beer list's **stock** (crates of the
drinks warden's private pot, corrected by hand)

**Clothing order** (`ClothingOrder`) and **order line** (`ClothingOrderLine`):
A member's order in the store, placed from the cart (kept on her device). Each unit becomes **one
order line**: a quantity of 3 is three lines, and each line reserves, waits, gets ready, is handed
out and is paid as one piece; the app groups equal lines back together. A line freezes its unit
price and, if personalised, its print price. A Leihgabe line is never more than 1; while the
member holds an open loan of that article the article page says *Du hast schon eine* (the
Kleiderwart may still hand out more). A line is **ready** (*abholbereit*) when it holds a unit and,
if personalised, is marked *bedruckt* — one rule for every path, and the member gets a push, except
for lines already ready when she places the order (she sees that at once; ruled 2026-12-15). An
order outside a batch is an ordinary order: with no stock its lines wait until a receipt or the
next batch. *Ausgeben* lets the Kleiderwart hand pieces to a person on the spot (at training, say):
it records an order whose lines are handed out at once, plus the cash taken; a size swap is a
return plus a new hand-out. **Cancelling**: the member may cancel a line until it is ready, until
its batch closes, or — personalised — until the plot has started; its unit is freed. A garment
already pressed is written off, never returned to stock. The Kleiderwart may cancel any line not
handed out. No cancel may leave the order's live **clothing payments** above the price of its
remaining lines: the Kleiderwart undoes the payment first (ruled 2026-12-15). The member reads one
word per order: *Bestellt*, *Abholbereit*, *Abgeholt* or *Storniert*, and in between *Teilweise
abholbereit* (`PartlyReady`: some live lines ready, none handed out yet) or *Teilweise abgeholt*
(ruled 2026-12-15).
_UI copy_: Bestellung; *Bestellen*; *reserviert*; *wartet*; *Abholbereit*; *Abgeholt*;
*Storniert*; *Teilweise abholbereit*; *Teilweise abgeholt*; *Du hast schon eine*; *Ausgeben*;
*Stornieren*
_Avoid_: the ticket **order** (a guest's ticket purchase — a different model), quantity on a line,
booking

**Clothing payment** (`ClothingPayment`):
Cash the Kleiderwart takes at hand-out, booked as amount, when and by whom — **cash only**, no
PayPal or online payment (ruled 2026-12-15). It is undone like a beer-list payment, never deleted;
what an order still owes is derived. Clothing payments are club money: they are the store's
entries for the **ledger**, which adopts them when it is built.
_UI copy_: *Bar erhalten*; *Bar bei Abholung* (cart, only when the total is above 0, else *Ausgabe
bei Abholung*)
_Avoid_: PayPal, invoice, balance

**Sammelbestellung** (batch order, `ClothingBatch`):
The Kleiderwart's collected order to the supplier, opened for **selected articles** with a
*Bestellschluss*. While it is open, new lines of those articles join the batch instead of stock and
their waiting lines join when it opens; other articles keep the stock flow. The Kleiderwart may add
**stock quantities** per variant for the shelf. At the Bestellschluss it counts as **closed** —
time decides, not a job — and yields the **supplier list** (count per variant) and the **plot
files**. Then *Bestellt* (sent to the supplier), then *Eingetroffen*: the received counts are
booked as receipts, serve the batch's lines oldest first, the surplus goes to the shelf, and lines
left unserved turn *wartet*. Until ordered it may be *abgebrochen*, which sends its lines back to
the stock flow — as does taking one article out of an open batch. **At most one** batch is open at
a time. Members see it only as a fact line: *Bestellschluss 12.01. · Lieferung ca. Mitte Februar*
(ruled 2026-12-15,
[ADR-0052](docs/adr/0052-clothing-is-served-from-stock-unless-the-kleiderwart-opens-a-batch-order.md)).
_UI copy_: Sammelbestellung; *Bestellschluss*; *Bestellt*; *Eingetroffen*; *Abgebrochen*;
*in Sammelbestellung*
_Avoid_: pre-order, group order (*Gruppe* is a club group), several open batches

**Loan** (*Leihgabe*, `ClothingLoan`):
A piece of club clothing a person holds without owning it — person, variant, since. Handing out a
Leihgabe line opens one; *Leihgabe eintragen* records a piece already out before the app, with no
stock movement. A loan ends **only when the piece comes back** (*Zurückgenommen*, a *Return*
movement) or is *ausgemustert* (no movement). It is the one person-linked fact **archiving does not
end**: the archive confirmation lists open loans, and archiving cancels her lines not yet handed out
unless the cash already paid would then exceed the remaining lines (those stay open, the
Kleiderwart settles them); **deletion** cancels all of them and leaves her loans open without a
person — its confirmation lists them (ruled 2026-12-15).
A **loan to take back** (*Leihgabe zurückholen*) is an open loan whose holder is not **active in
the club** (archived or not), or of a group-only article whose holder is no longer in one of its
groups (ruled 2026-12-15,
[ADR-0053](docs/adr/0053-a-loan-ends-when-the-piece-comes-back-not-when-its-holder-is-archived.md)).
_UI copy_: Leihgabe; *Meine Leihgaben*; *Leihgabe eintragen*; *Zurückgenommen*; *Ausgemustert*;
*Leihgaben zurückholen*
_Avoid_: a taken-over add-on on an **announcement** (code calls it a borrowed add-on — not a
loan), rental, issue

**Print area** (`PrintArea`):
A named place on a personalisable article where something may be pressed — *Brust links*, *Rücken
oben*, … — on the front or back mockup, with its rectangle on the picture and a maximum width ×
height in mm. **Personalisation is priced by size**: a club-wide **print rate** in cents per cm of
height applies per print area — price = rate × design height there, rounded up to whole cm,
computed by the server and frozen on the line (ruled 2026-12-15,
[ADR-0054](docs/adr/0054-a-personalised-line-carries-an-outlined-design-priced-by-height-per-print-area.md)).
_UI copy_: *Brust links*, *Rücken oben*, …
_Avoid_: zone, flat price per print

**Print template** (`PrintTemplate`):
A club-wide preset for personalising, made of **parts**, each in its own box inside a print area; one
area can hold several. A part is **fixed** (club text or club logo, changed by nobody), the **group
name** (taken from the member's own group) or a **member field** (*Logo*, *Name*, *Nummer*). An article
offers a template when it has every print area the template uses (ruled 2026-12-15, parts 2026-12-17).
_UI copy_: Vorlage
_Avoid_: preset, layout

**Plot foil** (`PlotFoil`):
A plot colour the Kleiderwart keeps: name, colour, material (*Flex*, *Flock*, *Glitter*) and
whether it is *vorrätig*. Members pick only foils that are vorrätig (ruled 2026-12-15).
_UI copy_: Folie; *vorrätig*
_Avoid_: ink, colour (alone — that is a variant's)

**Print logo** (`PrintLogo`):
A logo to press. A **club logo** is kept by the Kleiderwart for the fixed parts of templates. A **group logo** is kept per group by the Kleiderwart or the group's admin; a
member may **upload her own** — SVG is sanitised and stored as data
([ADR-0012](docs/adr/0012-the-motto-stage-is-code-the-session-logo-is-data.md)), PNG/JPEG/WebP goes through
the media pipeline. Deleting a logo only hides it from pickers; designs that use it keep it. A
raster logo cannot be cut: it is marked *Druck* in plot files and never auto-traced (ruled
2026-12-15).
_UI copy_: Logo; Gruppenlogo; *Eigenes Logo hochladen*
_Avoid_: icon, emblem, the **session logo** (the session's artwork)

**Design** (`ClothingDesign`):
What a member puts on one personalised order line: per print area, its layers — text in a **plot
font**, logos, simple shapes — placed in mm, on the front and the back. From a **print template**
she only fills its slots; in the **free plot designer** she moves, scales and rotates layers inside
the print areas. The plot fonts are a fixed code list of OFL fonts: *Block* (Anton), *Klar* (Archivo
Black), *Klassik* (Bitter Bold), *Schrift* (Pacifico). Saving outlines the text with its font, so
a design carries cut paths, not font names to render; the server measures each area's height from
those paths and prices it (ruled 2026-12-15,
[ADR-0054](docs/adr/0054-a-personalised-line-carries-an-outlined-design-priced-by-height-per-print-area.md)).
_UI copy_: *Personalisieren*; Schrift: *Block*, *Klar*, *Klassik*, *Schrift*
_Avoid_: mockup (that is the article's picture), artwork, print job

**Plot file**:
The cut file for one order line and print area: an SVG in real mm, made by the server, with one
group per **plot foil**. It downloads per line, per order, or for a Sammelbestellung as a ZIP. The
Kleiderwart marks a line *Plot begonnen* when she starts cutting and *bedruckt* when it is pressed
(ruled 2026-12-15).
_UI copy_: Plotdatei; *Plot begonnen*; *bedruckt*
_Avoid_: print file, export

**Kleiderwart**:
Whoever runs the store — holds `clothing.manage`: articles, stock, orders and hand-out,
Sammelbestellungen, loans, templates and foils, in one working hub (`/manage/clothing`), phone
first. A permission like any other, granted through a **role**; *Kleiderwart* is the club's word
for the job, not a fixed role. Holders get a push per new order and when a batch reaches its
Bestellschluss (ruled 2026-12-15).
_UI copy_: Kleiderwart
_Avoid_: shop admin, storekeeper, the **drinks warden** (beer list)

### Money

**Fee**:
The yearly membership fee. It is **not** tiered by a membership type any more — the type was
retired 2026-09-10; what lowers it is a **fee reduction**, a dated fact on the person, and whether
a membership pause lowers it at all is an open club question (see flagged note). Nothing about the
fee is computed or billed anywhere yet.
_UI copy_: Beitrag
_Avoid_: dues, subscription fee, contribution

**Ledger**:
The single source of truth for all of the club's money movements (fees, clothing, tickets). Payment
providers (Stripe, PayPal, cash) are pluggable ways to settle ledger entries, never a parallel
truth. The **beer list** is not club money and never enters it (decided 2026-11-04). The
**clothing** store's **clothing payments** are the store's entries for the ledger:
when the ledger is built it adopts them rather than duplicating them (ruled 2026-12-15, RFC 0020).
_Avoid_: balance table, payments table (as source of truth)

**Beer list**:
A private pot outside the club's books: the **drinks warden** buys the beer out of pocket, members
pay for what they take, and the pot pays the warden back and funds the next purchase (decided
2026-11-04). Exactly one person fronts the money; nobody else's purchases are tracked — if someone
helps out, they settle with the warden privately. The pot names its **owner** (one person) as a fact
of its own, never derived from who holds a role: a permission only decides who may operate it, and
several people may, but only the owner is owed money. A **handover** closes the owner's pot (open
crates stay owed to her and stay payable, the remaining crates pass to the successor as a count only
— no amount in euros, whatever the two settle is private) and the successor opens a new one with her
own price per carried **drink** and optional PayPal link (decided 2026-11-04, per drink 2026-11-15). Any operator hands over, and only to someone
else who may operate the pot. The crates carried over leave the old pot's **stock** and enter the
new one's, so the old pot stands at zero; the forecast's pace carries over, and a stock warning
already sent is not repeated for the same crates until a delivery re-arms it (built 2026-11-04). A
pot lives as long as its owner holds it — it knows no **session** boundary; "this session" is only a
view on it. Whoever may operate the pot may edit its **stock** freely: book crates in and out and
correct any count (decided 2026-11-04). Members always pay the owner in **cash**; a PayPal link
is the only other way and is optional — there is no free-text payment hint (decided 2026-11-05). The pot knows only what members owe and pay, never what the
beer cost the owner — whether she is paid back is her own reckoning, not the app's (decided
2026-11-04). The list holds several **drinks**, always in whole **crates** — no single bottles
(decided 2026-11-15, replacing "one item, one price" of 2026-11-04). A crate on someone's tab keeps the
price it had when it was taken; a price change only reaches crates taken after it. A member books
crates only for herself; operators may book for anyone, and every crate records who entered it
(decided 2026-11-04).
It never appears in the **ledger** or the club's cash report.
_UI copy_: Bierliste
_Avoid_: drinks till, Getränkekasse (both suggest club money)

**Drink** (beer list):
A kind of crate on the **beer list** — Veltins, Oberdorfer Helles, Radler — with a name and, in each
pot, its own crate price. Drinks form one club-wide catalogue, so a drink stays the same drink
across a **handover** and its forecast pace carries over. An operator adds a drink to the open pot
(a known name reuses it), renames it, reprices it (only crates taken afterwards), and retires it
once its stock is zero; a retired drink is no longer booked or carried over, its history stays.
Members see each drink's name, price and whether one is left, never the count. A member picks the
drink and the number of crates and books; an operator may mark one drink as the **default**, which
the booking page preselects (decided 2026-11-15).
_UI copy_: Getränk
_Avoid_: product, item, article, Sorte

**Enrollment** (beer list):
A person's running opt-in to the **beer list**. Only an enrolled person (or an operator) sees the
beer list and may book crates — the enrollment implies those keys, as any running relationship
does ([ADR-0011](docs/adr/0011-permissions-come-from-roles-and-running-relationships.md)). Any
affiliated person may enroll herself, confirming a declaration as she does; she may end it herself,
and an operator may end it for her. Age plays no part (decided 2026-11-04). Ending an enrollment
stops new crates but never touches the debt: her open crates stay owed, she keeps seeing and
paying her own tab until it is settled, and a new enrollment continues the same history
(decided 2026-11-04).
_Avoid_: participation flag, membership (of the beer list)

**Tab** (beer list):
The crates booked to one person, each **open** or **paid**. A payment always settles whole
crates — no partial payments, no credit (decided 2026-11-04). Only operators book payments;
there is no "I paid" report from the member — she sees her tab and how to pay the owner (cash,
plus PayPal when the owner gave a link), pays her, and the crates turn paid when an operator books it
(decided 2026-11-04). Enrolled people see who gave how many crates; whether a tab is open or paid
is visible only to its holder and to operators (decided 2026-11-04). A tab always belongs to one
person — never to a group or the club; whoever takes crates for others books them and collects
privately (decided 2026-11-04).
_UI copy_: offene Kisten (never "Deckel" in the app)
_Avoid_: balance, account, Guthaben

**Stock** (beer list):
The crates on hand, counted per **drink**. Every booked crate lowers its drink's stock; a **delivery** raises it and re-arms the stock
warning; when a count disagrees an operator books a **stock correction** — a plain signed count of
crates, no reason (the app only offers taking crates out; decided 2026-11-05), and the loss is the
owner's. Stock never goes
below zero. The app forecasts per drink from that drink's recent pace when it will be empty and
warns the operators when that day comes close; there is no fixed threshold (decided 2026-11-04,
per drink 2026-11-15). Not **clothing stock**, which is the club's, is derived from movements and
is never typed over (2026-12-15).
_UI copy_: Bestand
_Avoid_: inventory, Lager (that is the storeroom)

**Pallet code** (beer list):
The QR code stuck on the pallet. It opens the **booking page**: a bare page that only confirms
crates onto the scanner's own tab — no app chrome, no navigation away. It opens in the installed
app where the phone can hand the link over (Android) and finishes in the browser where it cannot
(iOS), with a one-time sign-in there (built 2026-11-04 as `/beer-list/book`). A member can take
back a crate only in a short undo window right after confirming it; any later correction is an
operator's (built 2026-11-04). An open tab shows on its holder's Start as a task with how to pay the
owner (cash, and PayPal when given), and the app reminds her of it by itself — no operator sends reminders: a push
once her oldest open crate is 7 days old, then every 7 days until the tab is settled, never at
night (built 2026-11-04).
_UI copy_: —
_Avoid_: QR sticker, scan page

## Flagged ambiguities

- **"Announce" a calendar entry** — never say it: **announcement** is the Aushang. Sending the
  one push on creation is **notifying** (*Benachrichtigen*), for entries and announcements alike
  (2026-11-16).

- **"Programme"** (German *Programm*) — **retired 2026-08-13.** The word was overloaded across the
  two apps (website: the season's ticketed events; club app: a per-event running order) and is now
  banned in both senses: the website's list of ticketed evenings is the **event list**, the club
  app's per-event running order is the **running order**. Shipped copy and identifiers still
  carrying the old word are renamed as part of the events-list page build, never left to drift.

- **Seat allocation** (German *Sitzplatzvergabe*) — **open, 2026-08-18.** The club has not decided
  how online sales assign seats: a fixed numbered seat per ticket (seating plan / seat picker) or
  general admission against a total count. Until decided, no public surface may claim either
  mechanic — the ticket-selection step ships as a recognisable placeholder, and copy says
  **Karten**, never *Plätze*, for the entitlement. The decision unblocks `page-seat-picker` and
  shapes `page-purchase`.

- **Group appointment** (German *Gruppentermin*) — **resolved 2026-09-18.** A group's own dates
  were flagged as nameless on 2026-09-10 and reframed on 2026-09-17 by the one-calendar ruling:
  the club never needed a word for *a group's dates*, it needed one for **an entry in the club
  calendar**. Florian settled it on 2026-09-18 by translating it — **calendar entry**, see the entry
  above. This unblocked the calendar page, the club hub's calendar panel and the group hub's dates
  panel, which were the project's largest single block.

- **Entry check** (German *Einlasskontrolle*) — **open, 2026-08-19.** The club has not decided how
  entry is checked at the door (QR scanning per ticket, a name list, no check at all). Until
  decided, no public surface may show or promise a scannable code, a PDF ticket or a wallet pass —
  the digital ticket's face is exactly as undecided as the door practice it would serve. The order
  confirmation shows the purchase honestly without codes. The decision shapes `page-purchase`'s
  ticket display and the eventual event-app scanner.

- **Guest registration & duplicates** — **resolved 2026-09-25 (accounts shaping).**
  Self-registration can create a second person for a human already in the registry. Two rules
  close it, and neither needs the club to hunt for duplicates: when the club records a person
  whose email belongs to a person with no affiliation, it is offered that person to **adopt**
  instead of creating a second; and whatever slips through is closed by her — redeeming an
  invitation to an address that already has an account asks her to sign in with it, and that
  account moves onto the club's person, which absorbs the stray one and everything it holds.

- **Fee during a membership pause** — **open, 2026-09-11.** Whether a member pays while her
  membership is *paused* is a club question nobody has answered. Until it is, no copy may say a
  membership pause costs nothing: it is described by what it does to the state (from that session
  on she does not count as active), never by what it does to the fee.

- **Non-member group people have no name** — **open, 2026-09-03.** People in a group without
  membership are now a supported, first-class case (see **group**), but the club has no canonical
  word for them yet ("externals"? "group member without club membership"?). Until the club names
  them, UI copy avoids inventing a term. Club-side to-do carried with this: confirm the club's
  insurance covers non-member group participants — if it only covers members, that gap is a club
  decision, not a software one.

- **Who decides a photo is public** — **resolved 2026-10-08 (L7a shaping).** A photo is public
  **only while it is in the public selection of a published album** — there is no public flag on the photo itself. Publishing
  an album is a deliberate act under its own permission, and that act is the **release** (as a board
  seat is what makes a portrait public). There is **no per-person consent** to being photographed:
  the remedy is the takedown contact on the **gallery**, answered by taking the photo out of its
  public selection (or deleting it) — no separate takedown act and no lasting mark. The two senses stay apart as before — if
  per-person consent is ever modelled, it is about *people* and is not a photo flag.

- **Membership type "passive"** — **retracted 2026-07-29.** The 2026-07-16 note declared the
  handoff's four types (active / passive / youth / honorary) authoritative and added `passive` to
  the DBML enum. The domain expert overturned that during P6 shaping: **passive was never a type**
  — it was the word for a membership that *pauses for a session*, which is a **status**. Type was
  then active / youth / honorary and status was active / **paused** / ended;
  `docs/design/FCC-Schema.txt` was corrected accordingly (`passive` removed from `membership_type`,
  `inactive` → `paused` in `membership_status`). **Lesson:** the earlier note resolved the
  ambiguity from the *handoff* rather than from the club.

- **Membership type** — **retired 2026-09-10.** Layer A is the membership itself and the type is
  gone: **a membership is a dated period, and a period has no kind**. The three values the note
  above pinned were redistributed — *active* is the derived state, *youth* is a **fee reduction**
  on the basis *minor*, *honorary* is the **honorary membership**, an honour that runs alongside.
  `MembershipType` and `MembershipStatus` are deleted outright and the status is no longer stored
  either; no surface, chip or filter may name a type again. This supersedes the "passive"
  retraction above, which settled the type it now retires.

- **Honorary membership** (German *Ehrenmitgliedschaft*) — **removed from CA-P1 2026-09-11.** The
  honour the club confers is real and it is **not** a kind of membership — it runs alongside one,
  and an honorary member is **not published on the public website**. It is nevertheless **owed to
  a later phase**: nothing is modelled, nothing is conferred in the app, and until it is, no
  surface carries an honorary-member marker, seal or filter — the design mocks that showed one are
  ignored for exactly that reason.

## Example dialogue

> **Dev:** Lisa logs in and can edit the dance guard's calendar — is she on the board?
> **Expert:** There is no board right. She's a person with an account, her membership is running,
> and someone made her group admin of the dance guard with the function "Trainerin" — that is
> scoped to exactly that group.
> **Dev:** And her grandfather in the registry who never logs in?
> **Expert:** A person with an honorary membership and no account. If he ever wants the app, the
> managing director prints him an invitation.
