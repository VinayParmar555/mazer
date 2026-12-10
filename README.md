# Mazer Dashboard: Customized

A customized version of [Mazer](https://github.com/zuramai/mazer), the free and open-source Bootstrap 5 admin dashboard template (MIT). The goal of this project was to take an existing real-world codebase, adapt its UI to a supplied layout and style, and make the components display data from an external JSON source.

The original 3D scroll effects (glowing ribbon, rise and sink animations, drifting background) were kept exactly as they were. All new cards use the same effects.

## Screenshots

**Desktop**

| Dark mode | Light mode |
| --- | --- |
| ![Dark mode](docs/screenshots/dashboard-dark.png) | ![Light mode](docs/screenshots/dashboard-light.png) |

**Tablet and mobile**

<table>
  <tr>
    <th align="center">Tablet (768px)</th>
    <th align="center">Mobile (about 400px)</th>
  </tr>
  <tr>
    <td valign="top" align="center"><img src="docs/screenshots/dashboard-tablet.png" alt="Tablet view" width="480"></td>
    <td valign="top" align="center"><img src="docs/screenshots/dashboard-mobile.png" alt="Mobile view" width="260"></td>
  </tr>
</table>

## What was changed

### UI and layout (`src/index.html`, `src/layouts/sidebar.html`, `src/assets/scss/components/_sidebar.scss`)

- **Header:** a "Good morning" pill (changes with the time of day), a large "Welcome back, Vinay!" with a purple gradient name, a search box with a Ctrl/Cmd+K hint, a notification bell with a red dot, and an avatar.
- **Stat cards:** four cards (Profile Views, Followers, Following, Saved Post) with an icon, a large value, a green/red trend with an up/down arrow, and a full-width sparkline along the bottom.
- **Profile Analytics chart:** an area chart with two series (Views and Visitors), range buttons, a calendar button and a formatted tooltip.
- **Right column:** a user card, a Recent Messages card with a "Start Conversation" button, and a Pro promo card.
- **New row:** Top Performing Content (with sparklines) and Quick Actions tiles.
- **Visits by Region:** one row per region with a flag, a coloured progress bar, the share in percent and the visit count (for example `32.5%` and `1.2K`).
- **Visitors Profile:** a donut ring (a CSS `conic-gradient` built from the data, so it always fits the card) with the total in the centre (`1.2M Total Visitors`), a legend with each share and count, and a trend panel (`+12.8% vs. previous period`) with a sparkline. The shares, the total and the compact numbers are calculated from the raw counts in `data.json`.
- **Sidebar:** an "Upgrade to Pro" card and a user footer pinned to the bottom, on every page.
- **Theme:** a purple/indigo dark theme, with light mode supported. The glow ribbon is hidden in light mode.

### Data binding (`src/assets/static/data.json`, `src/assets/static/js/pages/dashboard.js`)

All dashboard content is loaded from `data.json` with `fetch` and rendered with small template functions. Nothing is hardcoded in the HTML.

### Interactions (client-side only, no backend)

- **Search:** filters Recent Messages, Latest Comments and Top Performing Content as you type, shows a result count, and clears with Esc. Ctrl/Cmd+K focuses the box.
- **Bell:** opens a dropdown of notifications from `data.json`. Opening it clears the red dot. It closes on an outside click or Esc.
- **Start Conversation:** opens a form with a recipient list built from the messages in `data.json`. Sending adds the message to the top of the list (text is HTML-escaped).
- **Chart range buttons:** switch the chart between the 1D, 7D, 30D and 12M series in `data.json`.

### Responsive and theme polish

- Checked on phone and tablet widths, in both dark and light mode.
- The Ctrl K hint is hidden on phones, where there is no keyboard.
- The sidebar Upgrade card is hidden on short screens so the menu doesn't need to scroll.
- Chart grid lines use a translucent colour that works in both themes.

## Commit history

| Commit | Description |
| --- | --- |
| `feat: add scroll-driven glowing line behind dashboard cards` | `glow-line.js`: the 3D glow ribbon |
| `feat: update dashboard charts with sparklines and range toggle` | Chart rewrite with sparklines and range buttons |
| `feat: redesign dashboard layout and dark theme` | New dashboard layout and dark theme |
| `feat: add upgrade card and user footer to sidebar` | Sidebar Upgrade card and user footer |
| `feat: bind dashboard to data.json with fetch and render new widgets` | Data layer: `data.json` and render functions |
| `feat: redesign dashboard header, cards, chart and promo layout` | Header, stat cards, chart card and promo layout |
| `feat: add working search, notifications dropdown and compose box` | Search, bell and compose box |
| `fix: stop search icon overlapping placeholder text` | Search icon spacing |
| `fix: hide Ctrl K shortcut hint on phones` | Mobile polish |
| `fix: hide sidebar upgrade card on short screens` | Short-screen polish |
| `fix: make chart grid lines readable in light mode` | Light mode polish |
| `feat: add region percentages, flags and visitor totals to data.json` | New data shape for regions and Visitors Profile |
| `feat: redesign region, visitors and stat cards` | Render functions and markup for Visits by Region, Visitors Profile and the stat cards, plus a guard for other layout pages |
| `docs: add README and screenshots` | This README and the dark, light, tablet and mobile screenshots |

## How the data flows

```
data.json  ->  fetch()  ->  renderHeader / renderLists / renderCharts  ->  wireInteractions
```

1. `src/assets/static/data.json` holds all content. At build time it is copied to `dist/assets/static/data.json`.
2. `dashboard.js` fetches it from `DATA_URL` (`assets/static/data.json`) in `loadDashboard()`.
3. If the request fails, an error message is shown on the page instead of an empty dashboard.
4. `renderHeader` sets the greeting, welcome name and avatar. `renderLists` builds the stat cards, messages, comments, regions, the Visitors Profile donut, legend and trend, top content and quick actions. `renderCharts` creates the ApexCharts (the sparklines and the main area chart). `wireInteractions` attaches search, the bell and the compose box.
5. Every value is escaped (`esc()`) before it goes into HTML.

`data.json` sections: `stats`, `visits` (12M / 1D / 30D / 7D), `regions`, `comments`, `viewer`, `topContent`, `notifications`, `quickActions`, `user`, `messages`, `visitors`.

**Switching to a real API:** change `DATA_URL` in `dashboard.js` to an endpoint that returns JSON in the same shape. No other code needs to change.

## Setup

Requirements: a current Node.js LTS release.

```sh
git clone https://github.com/VinayParmar555/mazer
cd mazer
npm install
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`).

To build and preview the production version:

```sh
npm run build
npm run preview
```

Open the preview through `npm run preview`, not by double-clicking `dist/index.html`. The dashboard loads `data.json` with `fetch`, which does not work from a `file://` address.

## Known limitations

- **UI-only placeholders:** the calendar button, the Quick Actions tiles, the "View all" links, "View Profile", "Upgrade to Pro" and the three-dot icon on Visitors Profile do not do anything yet.
- **Dummy data:** all names, numbers and messages in `data.json` are sample data. Messages sent from the compose box are not saved and disappear on refresh.
- **Placeholder thumbnails:** the Top Performing Content thumbnails are gradients, not images.
- **Windows build message:** `npm run build` may end with `No files matching the pattern: "'dist/*.html'"` from the Prettier step. This is a quoting problem in the original template's `prettify` script on Windows. The build output in `dist/` is complete.
- The `type="module"` warnings printed during the build come from the original template's pages and are harmless.

## Tech stack

Bootstrap 5.3.3, SCSS, vanilla JavaScript (ES6, async/await, `fetch`), ApexCharts, Bootstrap Icons, Vite 5 and Nunjucks templates.

## Credits and license

Based on [Mazer](https://github.com/zuramai/mazer) by [Saugi](https://saugi.me) (`zuramai`), released under the [MIT License](./LICENSE). The customizations in this repository are also shared under the MIT License.
