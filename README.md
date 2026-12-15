# FEED VISWAROOPAM V4 — React + Vite

This is the FEED VISWAROOPAM V4 demo portal (`FEED_VISWAROOPAM_V4.html`), rebuilt as a
React + Vite project. It looks and works **exactly** like the original single HTML file,
except for the improvements listed under "Changes made after the port" below.

It is still a demo: it runs only in the browser, keeps its data in the browser (localStorage),
has no server, and sends no real SMS.

## Run it

You need Node.js (version 20 or newer).

```powershell
npm install        # first time only
npm run dev        # start it, then open http://localhost:5173
```

Other commands:

| Command           | What it does                                                |
| ----------------- | ----------------------------------------------------------- |
| `npm run build`   | Makes the finished website in the `dist` folder             |
| `npm run preview` | Opens that finished website locally to check it             |
| `npm run lint`    | Checks the code for mistakes                                |
| `npm run format`  | Tidies the code layout (does not change what the code does) |

### Open it on another device (same Wi-Fi)

`npm run dev` also opens the app to other devices on the same Wi-Fi. The terminal shows the
address as **Network: http://192.168.x.x:5173/**. Anyone on the same Wi-Fi can type that
address into a browser (phone or laptop) while `npm run dev` keeps running on this computer.

- Use the address that starts with **192.168**. An address starting with 172 is Windows' own
  internal network (WSL) and does not work from other devices.
- The address can change when the router restarts; the terminal always shows the current one.
- If another device cannot open it: both must be on the same Wi-Fi (guest Wi-Fi often keeps
  devices apart), and Windows Firewall must allow Node.js (on this computer it already does).
- `npm run build` and then `npm run preview` share the finished website the same way, on
  port 4173.
- Each person gets their own demo: the data is kept in each browser, not shared.

Demo logins are shown on the login page. Tap one: you go straight to the OTP step with both
codes already filled in, so you only press **Verify & enter**.

## How it is put together

```
index.html                  page head (title, fonts) and the spot React draws into
src/main.jsx                starts React and loads the stylesheets
src/App.jsx                 draws the page frame, then hands over to the V4 engine
src/components/
  LoginScreen.jsx           login page: role, mobile, password, then the two OTPs
  PortalShell.jsx           frame after login: top bar, side menu, Back button, title, main area
  Toast.jsx                 the small pop-up message box
  SvgDefs.jsx               shared colour gradients used by the icons
src/legacy/v4-engine.js     the original V4 app code (draws all the screens)
src/lib/qrcode.js           QR code maker (Kazuhiko Arase, MIT licence)
src/data/taxonomy.json      16 divisions, 223 categories, 3,075 tags
src/styles/v4.css           main stylesheet from V4
src/styles/v4-v33.css       the V3.3 additions stylesheet from V4
src/styles/viewtabs.css     tabs on the merged menus: Approvals, Database, Documents, Reports, Inbox
src/styles/menu.css         side menu section headings (and the same groups on "Who sees what")
src/styles/back.css         the Back button row
                            (these three were added after the port)
src/map/                    the Map screen, written in React (added after the port)
  FarmerMap.jsx             the screen ("India Crop Insights"): header, crop chips, map with
                            its cards, Analytics, Reports and Insights
  engines.js                the map itself (free Esri map, or Google Maps with a key): farm
                            icons, crop pins with info cards, labels, farmer card
  icons.js                  which picture and colour each crop gets, and the farm icon
  img/                      the 3D crop pictures (see img/LICENSE.txt)
  data.js                   the sample farmers, crop status and number formats
  map.css                   its styles
  mount.js                  puts the screen into the page when the Map menu is opened
```

**Who does what:** React draws the login page and the page frame. The original V4 code
(`src/legacy/v4-engine.js`) then fills in the frame and draws every screen, the same way it
did in the HTML file. It is kept as one file because all its parts share the same data
(people, approvals, logs, settings); splitting it should happen screen by screen as each
screen moves into React. The Map screen (section 9) is the first screen written in React.

## What changed compared with the HTML file

Only the packaging. What the app does is unchanged.

1. The single HTML file was split into the files listed above.
2. The V4 app code now starts from React (`startV4()` in `App.jsx`) instead of on page load.
   A guard makes sure it starts only once.
3. The category data is now a normal JSON file instead of being hidden inside the page.
4. The QR code maker is imported instead of being a page-wide global. Its last lines were
   changed from the "UMD" wrapper to `export default qrcode;`. Its code is otherwise as published.
5. The code was re-laid-out for reading (line breaks and spacing only). A checker confirmed the
   app code has exactly the same structure as the original, and the stylesheets have the same
   1,904 rules and settings.

## Changes made after the port

### 1. "Approvals": Pending approval + Rejected / returned merged into one menu

For Super Admin and Admin, the two menus "Pending approval" and "Rejected / returned" are now
one menu, **Approvals**. Its counter shows how many entries are waiting for a decision.
(Data Entry Operators never had these menus. Their "My entries" already shows their pending,
returned and approved entries together, so it is unchanged.)

The Approvals screen has three tabs, each with its count:

| Tab                         | What it holds                                          | What you can do                                                   |
| --------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------- |
| **Pending**                 | New entries and change requests waiting for a decision | Approve, return for correction, or reject (as before)             |
| **Returned for correction** | Entries sent back to the Data Entry Operator           | View only; the operator corrects and resends them from My entries |
| **Rejected**                | Closed entries that were not added to the database     | View only                                                         |

Nothing was lost from the two old screens. Each tab uses the same list and details panel as
before: system checks, duplicate check, approve / return / reject buttons, and Action, Reason
and Action by.

Small improvements:

- The old screen mixed returned and rejected entries in one list. They now have separate tabs.
- Each returned or rejected row shows its reason in the list itself. Its label reads
  "Returned" (amber) or "Rejected" (red) instead of the internal word "Rejection".
- Breadcrumb: Stakeholders › Approvals › (tab name). "Approvals" in it goes back to Pending.

Everything that used to open the old screens still works:

- the dashboard tile (now named "Approvals") opens Pending;
- "Back to approval list" after an approval opens Pending;
- the "Rejected / returned" bar in Reports › Charts opens the Returned tab (or Rejected if
  nothing is returned).

**Permissions:** "Who sees what" and the RBAC table in "API & security spec" now show one
row, **Approvals**. Turning it on or off for Admin controls all three tabs together.

On phones the three tabs sit in one compact row.

Code: `aprView()` and `actTxt()` in `src/legacy/v4-engine.js`, plus small changes to `go()`,
`ITEMS` and `lists()`. Styles are in `src/styles/viewtabs.css`.

### 2. A Back button on every screen

The original app had no way to go back except finding the screen again in the side menu.
Now every screen after login has a **← Back** button to the left of the breadcrumb.

- **It returns to exactly where you were:** the previous screen, the same tab (for example
  Approvals › Rejected), the same drill-down level (for example Database › By category › AG › AG01),
  the same open record, and the same scroll position.
- **It is always in reach.** The Back row stays pinned under the orange top bar while you
  scroll, on computers and phones.
- **The browser's own Back and Forward buttons do the same thing**, so the phone back
  gesture and the mouse back button also work. (Before, they left the app.)
- **Hover over Back to see where it goes**, for example "Back to Approvals".
- **At the first screen after login it is greyed out.** History starts fresh at each login.

Sensible rules:

- **Forms are not reopened by Back.** After you send or save a form, Back goes to the screen
  before the form, not to an empty copy of it.
- **Typed work is protected.** If you have typed into a form and press Back, the app asks
  "Leave this form? What you have typed will be lost." before leaving.

Code: the "Back button + browser Back / Forward" section in `src/legacy/v4-engine.js`
(`navNote()` runs after every screen is drawn), the button in
`src/components/PortalShell.jsx`, and styles in `src/styles/back.css`.

### 3. Four more menus merged, CSV removed, and the side menu grouped into sections

The side menu is now grouped under section headings, each with its own colour and icon (see
section 6). Super Admin sees all of it; the other roles see only what they are allowed to.

| Section             | Menus                                                                                           |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| (top, no heading)   | Dashboard · New entry · My entries · Inbox                                                      |
| Stakeholders        | Approvals · Database · Global Trade                                                             |
| Checks & compliance | Documents · Similar persons · Relations · Land & Farmer ID · ECGC · DPDP · Consent & rights     |
| Insights            | Reports · Map                                                                                   |
| Administration      | Team & access · Designation lists · Person / organisation rules · LGD master · Security & audit |

Number of menus: Super Admin 28 → 19, Admin 22 → 16, Data Entry Operator 4 → 3 (New entry,
My entries, Inbox). The counts include the removal of QR verification (section 5), the
Security & audit merge (section 6) and the Team & access merge (section 8).

**The merged menus.** Each is one screen with tabs that look like the Approvals tabs:

| New menu      | Tabs                                                                                | Replaces                                      |
| ------------- | ----------------------------------------------------------------------------------- | --------------------------------------------- |
| **Database**  | All records · By category                                                           | Database · Database view (by category)        |
| **Documents** | Verification (number waiting) · Expiry dates (number expired or due within 30 days) | Document verification · Documents with expiry |
| **Reports**   | Charts · MIS tables                                                                 | Visual reports · MIS reports                  |
| **Inbox**     | Messages (number unread) · Reminders (number open)                                  | Messages · Reminders                          |

Nothing was lost. Each tab is the old screen in full, with all its filters, sub-tabs, charts,
tables and buttons. A line under the tabs says what the current tab is for. The menu counter
adds up the tabs' numbers.

**CSV removed completely:**

- the "CSV export" menu, its screen, its download and its export log;
- the "CSV export" tile on the dashboard;
- the "Download MIS CSV" button;
- the Super Admin's "Load CSV" upload and template download on LGD master;
- the CSV line in "API & security spec", and the "Export" column of the masking table on Security.

Texts that mentioned the export were reworded: a DPDP copy request now reads "Copy of details
provided", and a record on hold now says that no messages can be sent to the person.

**Other details:**

- Breadcrumbs start with the menu section, for example Checks & compliance › Documents ›
  Verification. The menu name in the breadcrumb goes back to the first tab.
- "Who sees what" lists the menus in the same sections. Each merged menu is one switch.
  Reminders (inside Inbox) are for Admin and Super Admin only, as before.
- Permission settings saved before this change are carried over: a merged menu is shown if
  any of its old parts was shown.
- Every old link still works and opens the right tab: the dashboard tiles (documents waiting,
  documents expiring, reminders), a reminder's "Open" button, a chart bar (opens Database ›
  By category at that division), and "View profile" (opens Database › All records).
- Inside Inbox › Messages, the first sub-tab is now "My messages (n unread)", so the word
  "Inbox" is not used twice.
- On phones the menu is one scrolling row, and each section starts with its coloured icon.

Code: the "Merged menus" section (`tabBar()`, `dbView()`, `docView()`, `reportsView()`,
`inboxView()`) in `src/legacy/v4-engine.js`, plus `ITEMS`, `SECS`, `SAITEMS`, `MERGED`,
`can()`, `permFold()`, `side()` and `go()`. Styles are in `src/styles/viewtabs.css` and
`src/styles/menu.css`.

### 4. Quicker demo login

Tapping a demo login (Super Admin, Admin or Data Entry Operator) goes straight to the OTP
step, with both OTP boxes already filled in. You only press **Verify & enter**. The codes are
also filled in after typing a number and password and pressing "Send OTP", and after "Resend".
This works only because the demo has no server. A real system sends the codes by SMS and email.

### 5. QR verification removed

The **QR verification** menu, its screen (type or scan a card's QR / FEED ID to check it) and
its dashboard tile were removed for all roles, along with its switch on "Who sees what".
Permission settings saved before this change are cleaned up when the app loads.

Kept on purpose, because they are not the verification option:

- the QR code printed on every FEED ID card;
- the QR code shown when setting up 2-step login (Security & audit › Security);
- the public verification line (`/v1/verify/{qr}`) in "API & security spec". It describes how
  outsiders would check a card's QR in the real system, not a screen in this app.

### 6. "Security & audit", and section headings that stand out

**Security & audit** replaces three Administration menus. It has three tabs:

| Tab                     | What it holds (unchanged)                                              | Who sees it                       |
| ----------------------- | ---------------------------------------------------------------------- | --------------------------------- |
| **Security**            | Log integrity check, 2-step verification (TOTP) sample, mobile masking | Super Admin                       |
| **Login & change log**  | Every login and change, newest first, each sealed to the one before it | Super Admin                       |
| **API & security spec** | The proposed API and security rules, with download buttons             | Super Admin, and Admin if allowed |

These are the same people who could see each part before. An Admin who is allowed opens
Security & audit straight onto the API & security spec, with no tabs. On "Who sees what" the
old "API & security spec" switch is now the "Security & audit" switch. A saved setting is
carried over. On the Super Admin dashboard, the "Security" and "Login & change log" tiles are
now one tile, **Security & audit**. The "Log chain" health tile opens its Security tab.

**Section headings.** Each section of the side menu is a category, and now looks like one.
The heading is a coloured band with an icon, and the section's menus sit under it, indented,
with a line in the same colour:

| Section             | Colour  | Icon        |
| ------------------- | ------- | ----------- |
| Stakeholders        | blue    | people      |
| Checks & compliance | green   | clipboard ✓ |
| Insights            | magenta | bar chart   |
| Administration      | purple  | gear        |

"Who sees what" uses the same colours and icons for its group rows. On phones, each section
starts with its coloured icon in the scrolling menu row.

Code: `secAuditView()`, `SECS`, `secHead()` and `side()` in `src/legacy/v4-engine.js`;
styles in `src/styles/menu.css`.

### 7. Refreshing the page no longer logs you out

Before, a refresh (F5, or pulling down on a phone) always went back to the login page. Now:

- You stay logged in, on the same screen, at the same scroll position. Tabs, drill-down
  level, open record and an edit form's details are kept too.
- The Back button and the browser's Back and Forward keep working through the screens you
  opened before the refresh.
- A "Sent for approval" or new-ID-card screen shows again after a refresh. If its entry no
  longer exists, the New entry screen opens instead.
- **Logout, closing the browser tab, or "Reset demo data" still ends the login.** A new tab
  asks you to log in.
- If the account was suspended or its role changed in the meantime, the refresh goes to the
  login page.

How: the login is kept in the browser tab's own short-term storage (`sessionStorage`), which
the browser deletes when the tab closes. Only the user's FEED number and the list of screens
are kept, never a password or OTP. A real system would use a secure server session instead.

Code: the "Stay logged in after a page refresh" section (`sessSave()`, `navPack()`,
`navUnpack()`, `sessEnd()`) and the resume step at the end of `src/legacy/v4-engine.js`.

### 8. "Team & access": FEED Team + Who sees what

Both are Super Admin screens about the people who use the portal, so they are now one menu,
**Team & access**, with two tabs:

| Tab               | What it holds (unchanged)                                                                    |
| ----------------- | -------------------------------------------------------------------------------------------- |
| **FEED team**     | The team list, adding a team member, and deactivating one. The tab shows how many there are. |
| **Who sees what** | The switches for which menus Admin and Data Entry Operator can see                           |

Only the Super Admin sees it, as before. The two dashboard tiles ("Users & roles" and "Who
sees what") are now one tile, **Team & access**. Every old link opens the right tab. A screen
kept from before this change (after a refresh, or in the Back history) opens as the matching
tab.

Code: `teamAccessView()` and the `ALIAS` list of merged menus in `src/legacy/v4-engine.js`.

### 9. "Map": the India farmer map, in React (replaces District map)

The old **District map** (a drawing of district dots for Andhra Pradesh and Telangana) is
gone. In its place, under Insights, is **Map**: the India Farmer Map from
`FEED_India_Farmer_Map_GoogleMaps.html`, rebuilt in React. The same people see it as before:
Super Admin, and Admin when allowed on "Who sees what" (the switch is now called "Map").

**All its data is kept.** The same 662 sample farmers in 30 districts, 22 states / UTs and 137
villages, each with FEED ID, name, village, district, state, location, acres, crop, crop
start date and expected harvest date. A check run against the original file found every
farmer identical, including crop status.

**The screen is laid out as "India Crop Insights"**, following a picture of a dashboard the
user liked. Top to bottom:

1. The "sample data" notice.
2. **Header** (dark green): the title, four views (**Crop Map**, **Analytics**, **Reports**,
   **Insights**) and two pickers:
   - **Place** (India ▾): choose a state, then a district.
   - **Month** (Dec 2026 ▾): see the crop status in another month, from two months back to
     five months ahead. Other months show the status on the 15th, worked out from each crop's
     sowing and harvest dates; future months say "Expected status on …".
3. **Crop chips** with 3D crop pictures: **All Crops ▾** (every crop, with how many farms),
   the six crops grown by the most farms (tap to show only that crop, tap again to show all),
   **Others ▾** for the rest, the crop status being shown (with ✕), search (farmer, village,
   crop or FEED ID), and **Clear all** with "N of 662 farms" when something is filtered. The
   chips stay at the top in all four views.
4. **Crop Map**: a satellite map filling the card, with these on top of it:
   - **Three summary cards** (left): Total crop area in acres (with acres per farm), FEED farms
     (with villages and districts) and Harvest in 30 days (with acres). Each has small bars
     drawn from the real numbers: the biggest places from smallest to biggest, and the
     harvests in each of the next six months.
   - **Crop Status Overview** (bottom left): the share of farms that are Sowing planned,
     Growing, Harvest soon and Harvested, with bars and counts. Tap a stage to show only those
     farms. The footer gives the date the status is for and the source (sample data).
   - **Big crop pins**: zoomed out, one pin per state (zoomed in a little, one per district)
     for the crop most of its farmers grow, with the crop's picture and a glow at the tip. Its
     info card gives the crop, **Sowing** (from the first sowing date), **Growing** (days since
     sowing, for the middle farmer of the group; or "Not sown yet" / "Harvested"),
     **Harvest** (by the last harvest date), and the place and number of farmers. Pins and
     cards never overlap each other or the panels; a card moves to the left of its pin when
     the right has no room. Tap a pin to zoom in to those farms.
   - **One icon per farm** (see "Farm icons" below), and place names as dark pills that change
     with the zoom: state → district → village → farmer names. Tapping a state or district
     name filters to it.
   - **Map buttons** (right): zoom in and out, show all farms, map settings (Satellite or
     Street, colour the farm outlines by crop status or land size, Google Maps key) and
     **Full screen**.
   - **Crop Legend** (bottom right): the six main crops with picture, colour and count (tap to
     filter), and how many farms grow the other crops. Under it: "Smart Farming. Prosperous
     India."
5. **Analytics**: four status tiles; **farms by state → district → village** with ranking,
   bars and acres (tap to look inside; "All India › State › District" goes back up; a village
   opens on the map); and **crops grown**, with picture, bar, farms and acres (tap to filter).
6. **Reports**: the farmer table (up to 500 rows) with crop pictures and status labels. Tap a
   row to see the farm on the map. On phones each farm shows as a small card.
7. **Insights**: key findings in plain words, worked out from the farms in view (the main
   crop, the place with the most farms, harvests due and where, the first sowing coming up,
   how many have already harvested); expected harvests by month, as a bar chart; and lists of
   the next harvests and the next sowings (tap one to see it on the map, or "See all in
   Reports").
8. The DPDP privacy note.

Clicking a farm opens a **farmer card**: the farm icon, the farmer's name and FEED ID, place,
crop (with its picture), land, crop start and expected harvest dates, status with days left
and a progress bar, and a link to open the farm in Google Maps. It moves clear of the cards on
the map, and closes when the filters or the month change.

**Full screen** (button on the map) shows the whole dashboard on the whole screen. The button
again, or the Esc key, goes back to the same place on the page (Esc first closes an open
menu). Where the browser cannot do full screen (for example Safari on iPhone), it covers the
browser window instead.

**On smaller screens** (below about 1,000 px for the dashboard itself) the cards come off the
map: summary cards above it, status and legend below it. On phones the chips and summary cards
scroll sideways and everything else stacks.

**Crop pictures.** 3D pictures from Microsoft Fluent Emoji (MIT licence, kept in
`src/map/img/LICENSE.txt`), saved inside the project, so they need no internet. Cotton,
sugarcane and mustard have no Fluent picture, so they were drawn for this app in the same
style.

| Crop                                  | Picture                   |
| ------------------------------------- | ------------------------- |
| Paddy, wheat, millets (ragi, bajra…)  | sheaf of rice             |
| Maize                                 | corn                      |
| Cotton                                | cotton boll (drawn)       |
| Chilli                                | hot pepper                |
| Turmeric                              | ginger root               |
| Black gram, Bengal gram               | beans                     |
| Soybean                               | pea pod                   |
| Groundnut                             | peanuts                   |
| Sugarcane                             | sugarcane (drawn)         |
| Mustard                               | yellow flowers (drawn)    |
| Banana, potato, onion, tomato, grapes | their own picture         |
| Tobacco                               | herb leaves               |
| Vegetables                            | carrot                    |
| Any other crop                        | a seedling (mango: mango) |

**Farm icons.** Each farm is a round icon with its crop's picture, so one look tells **what** is
grown and **how far** it has got. The status is shown in more than one way, so it can be read
even without telling colours apart:

| Status             | Icon                                | Ring                       | Badge (zoomed in) |
| ------------------ | ----------------------------------- | -------------------------- | ----------------- |
| Sowing planned     | dashed brown outline, picture faded | empty                      | calendar          |
| Growing            | green                               | fills up as the crop grows | arrow up          |
| Harvest in 30 days | gold, with a soft pulse             | nearly full                | clock             |
| Harvested          | orange                              | full                       | tick              |

- **Size follows the zoom**: small icons for the whole country, then icons with the ring, then
  with the ring and the corner badge. Farms due for harvest are drawn on top.
- **Land size view**: the outline colour shows the land size (small, medium, large), the ring
  and badge still show the crop status, and the legend adds the land-size counts.
- Pointing at an icon shows the farmer's name, crop, status, village and acres.
- For people who turn off animations on their computer or phone, the pulse and glow stay still.

**Only real numbers.** The picture the design came from had made-up figures ("2.45 Lakh Ha",
"↑12%", "Real-time", "Source: Agri-India Portal"). This screen shows only numbers worked out
from the farm data, with no invented trends, and names its source as FEED sample data. Mango
is in the picture but not in the sample data, so it appears only if a mango farm is added.

**Simplified compared with the HTML file:**

- The three header buttons are gone. The Google Maps key is set from the map settings button.
- "Average land" is shown inside the total land card instead of a card of its own.
- "Reset filters" shows only when there is something to clear.
- **No CSV**: "Load farmer CSV" and "CSV template" were left out, because CSV was removed
  from the whole app (section 3). In the real system the farmers would come from the FEED
  server.

**Google Maps (optional).** Without a key, the map uses a free Esri satellite / street map.
With a Google Maps API key (saved in this browser only), it runs on Google Maps. A bad key
falls back to the free map with a message. Changing to a different key refreshes the page
(you stay logged in).

**Other details:**

- The filters, view, month, map style and colour choice are kept while you move around and
  when the page is refreshed. Logout clears them.
- The layout follows the space the screen actually has (beside the menu), so it fits
  laptops, tablets and phones.
- The map's code is loaded only when the Map menu is opened, so other screens stay fast.
- The map tiles come from Esri over the internet, so the map needs an internet connection.
  Leaflet (the free map library) is now part of the app, not loaded from a website.

Code: `src/map/` (see the file list above), and `mapScreen()` / `mapClose()` in
`src/legacy/v4-engine.js`.

## How it was checked

Side by side with the original HTML file in the same browser, before the changes above:

- Login page: all 93 parts identical (position, size, colour, font, text).
- Every menu screen for all three roles is identical: Super Admin 29 of 29,
  Admin 23 of 23, Data Entry Operator 4 of 4.
- QR codes are identical to the original's.
- No errors on any screen.
- Saving works and survives a page reload. Tested: a Data Entry Operator adds a new person,
  the Super Admin approves it, a FEED ID is issued and the ID card shows its QR code.

The Approvals merge was then tested for Super Admin, Admin and Data Entry Operator:

- Return and reject both work, and the tab counts update.
- Approve, then "Back to approval list", returns to Pending.
- Every old link lands on the right tab, and the permission screen shows one Approvals row.
- The Data Entry Operator still sees the returned entry with "Correct & resend".
- Phone layout checked. No errors.

The Back button was then tested:

- Back and Forward through screens and Approvals tabs, using both the in-app button and the
  browser's own Back and Forward.
- Database › By category drill-down, then opening a person and going Back to the same level.
- The Database list keeps the open record and scroll position.
- A half-typed form asks before leaving: "Stay" keeps the text.
- Back after sending a form goes to the category list; Back after an approval goes to Approvals.
- History is fresh after each login.
- The Back row stays pinned while scrolling, on computers and phones.
- No errors.

The menu merge, the CSV removal and the quicker demo login were then tested:

- All three demo logins reach the OTP step with both codes filled in, and "Verify & enter"
  logs in. A typed login and "Resend" fill the codes too.
- Super Admin has 23 menus in four headed sections, Admin 17, and the Data Entry Operator 4
  (their Inbox shows messages only).
- Every menu screen and tab was opened (29 in all). None mentions CSV, and LGD master has no
  upload.
- Database: both tabs, the drill-down breadcrumbs, opening a record from the category table,
  and Back through every level.
- Documents, Reports and Inbox: tabs and counts. Dashboard tiles, a reminder's "Open" and a
  chart bar each land on the right tab.
- Old saved permission settings are carried over correctly.
- Phone layout: nothing spills sideways. Format check, lint and build pass. No errors.

After QR verification was removed: Super Admin has 22 menus, Admin 16 and the Data Entry
Operator 3. None of them, nor the dashboard or "Who sees what", shows QR verification. ID cards
still show their QR code. An old saved setting that had it switched on is cleaned up.

Security & audit, the section headings and staying logged in were then tested:

- Super Admin: three tabs, each showing its old screen in full. The dashboard tile and the
  "Log chain" tile open the Security tab. Admin sees only the API & security spec, with no
  tabs. An Admin whose old "API & security spec" switch was off does not get the menu. The
  Data Entry Operator does not see it.
- Super Admin had 20 menus (19 after section 8), Admin 16 and the Data Entry Operator 3.
- Headings fit on one line. "Who sees what" uses the same colours and icons.
- Refresh deep inside Database › By category › AG, scrolled down: still logged in, same place,
  same scroll position. Back went through the earlier screens, and Forward worked.
- A refresh also kept the new-ID-card screen (same FEED ID and QR), an edit form (with the
  record's details) and a "Sent for approval" screen. When the entry was gone, New entry
  opened instead.
- Logout then refresh, a suspended account, and "Reset demo data" all go to the login page.
- Phone layout: nothing spills sideways. Format check, lint and build pass. No errors.

Team & access was then tested:

- Super Admin has 19 menus. Both tabs show their old screens in full, and a permission switch
  still saves. Opening a team member, switching tab and pressing Back works. The dashboard
  tile opens the FEED team tab.
- Admin (16 menus) and the Data Entry Operator (3) do not see it.
- Refresh on a screen saved under the old names: it opens the matching tab, and Back and
  Forward go through the older screens correctly.
- Phone layout: the two tabs sit side by side, nothing spills sideways. Format check, lint and
  build pass. No errors.

The Map was then tested:

- All 662 farmers are identical to the original file's (every field, dates and crop status).
- Summary numbers, every filter, search, Clear filters, the empty result, colour by crop
  status and land size, and the legend counts.
- Clicking a state label, then a district, then a village; the places list and its
  "All India › State" path; zoom levels showing state, district, village and farmer names.
- Clicking a table row zooms to the farmer and opens the farmer card.
- The Google Maps key window opens, and "Remove key" switches back to the free map.
- Refresh, and leaving then pressing Back, return to the same filters. Logout clears them.
- Super Admin and Admin see Map; the Data Entry Operator does not.
- Wide screen (1440 px), the app's normal width and a phone: nothing spills sideways, and the
  farmer card fits on the phone map. Format check, lint and build pass. No errors.

The crop icons were then tested:

- Every crop picture was checked large, and four that were unclear were redrawn (turmeric,
  soybean, banana, mustard).
- All four statuses at all three sizes, in both colour choices.
- 662 icons for all of India, then a state, a village, and farmer names beside the icons.
- Clicking an icon opens the right farmer card, with the crop icon at the top.
- Tapping a status or a crop in the legend filters the map and tapping again clears it; the
  filter boxes follow; the counts stay correct while filtered.
- The table shows the crop icons and status symbols.
- Phone: the legend and crop list sit under the map and fit the screen. Format check, lint
  and build pass. No new errors.
- Not tested: Google Maps (it needs a key). The icons there use the same drawing code.

The Full screen button was then tested:

- Desktop and phone: the map fills the screen; on the phone the legend sits under the map.
- Clicking a state label and opening a farmer card work in full screen.
- Exit full screen and the Esc key both go back, to the same place on the page.
- The Google Maps key window opens on top of the full-screen map; Esc there closes only
  that window.
- Leaving the Map page while in full screen gives the page its scrolling back.
- The preview browser used for testing does not allow real full screen, so the
  cover-the-window mode was tested there. Real full screen (Chrome, Edge, Firefox) uses the
  same layout. Format check, lint and build pass. No errors.

The "India Crop Insights" layout was then tested:

- Every crop picture was checked large; the three drawn ones (cotton, sugarcane, mustard) sit
  well with the downloaded ones.
- Wide screen and full screen at 1,280 px: the cards float on the map, India fits between
  them, 7 to 8 crop pins show with their info cards, and nothing overlaps.
- Tapping a pin zooms to its farms; tapping a farm opens its farmer card clear of the cards.
- Place picker (state, then district), month picker (January 2027 shows the expected status),
  All Crops and Others menus, crop chips, status stages, the legend, Satellite / Street and
  land-size colours all filter and update the numbers.
- A crop with no farms left under the other filters keeps its chip. Menus open above the
  cards. Esc closes a menu first, then leaves full screen.
- Analytics, Reports and Insights: tiles, rankings with drill-down, the table, the findings,
  the month chart, and tapping a farm in a list opens it on the map.
- Refresh keeps the view, filters and month.
- Phone (375 px): everything stacks, chips and summary cards scroll sideways, and the page
  does not spill sideways. Format check, lint and build pass. No errors.
- Not tested: Google Maps (it needs a key) and the browser's real full screen (the preview
  browser does not allow it; the cover-the-window mode was tested).

## Settings worth knowing

- `.prettierrc.json` has `"quoteProps": "preserve"`. Keep it: without it, the tidy-up tool
  changes some quoted names in the V4 code.
- `eslint.config.js` relaxes a few style rules for `src/legacy` and `src/lib` only, so the
  original code is not rewritten. It still checks them for real mistakes, such as a name
  used without being declared.
- `vite.config.js` uses `base: './'`, so the built `dist` folder works from any web folder,
  and `host: true` for `npm run dev` and `npm run preview`, so other devices on the same Wi-Fi
  can open the app (see "Open it on another device").
