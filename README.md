# BCDS SSR lab

A Next.js 16 App Router app for checking `@bcgov/design-system-react-components` in a
server-rendered app. One codebase builds against either library entry:

| Entry | Command prefix | Port | How CSS arrives |
| --- | --- | --- | --- |
| `ssr` | `npm run …` | 3400 | `/ssr` entry + `style.css` as a `<link>` in the server HTML |
| `default` | `npm run …:default` | 3401 | The original entry injects CSS from JavaScript |

The `@ds` import alias (in `next.config.mjs`) points at the selected entry, and `@ds-styles`
points at `style.css` or an empty file.

## Setup

The design system is installed from a packed build committed in `vendor/`, so a fresh clone
works with:

```sh
npm ci
npm run build:all
```

To test a newer local build of the library, replace the tarball and reinstall:

```sh
# In packages/react-components
npm run build && npm pack --pack-destination /tmp/opencode/bcds-ssr-lab/vendor

# Here (npm caches file: tarballs by integrity, so force a fresh install)
npm i ./vendor/bcgov-design-system-react-components-0.9.1.tgz
npm run build:all
```

If the version number changes, update the file name in `package.json` and remove the old tarball.

## Human testing

```sh
npm start            # http://localhost:3400 (ssr entry)
npm run start:default  # http://localhost:3401 (default entry)
```

Open both side by side and follow the checklist on the Overview page. To see the flash, use
DevTools network throttling (Slow 4G) or disable JavaScript and reload.

| Route | What it covers |
| --- | --- |
| `/` | Header (server), Subheader nav, Footer, Callout, checklist |
| `/server` | Server-only page: Callout variants, ButtonGroup alignments, Buttons, Separator |
| `/forms` | Form with server action: TextField, NumberField, Select, DatePicker, TimeField, TextArea, CheckboxGroup, RadioGroup, Switch, ProgressCircle, InlineAlert; field states |
| `/overlays` | AlertDialog variants, Dialog with a form, Menu, single/multiple Select, Tooltip placements |
| `/feedback` | AlertBanner and InlineAlert (closeable), ProgressBar/ProgressCircle, TagGroup (removable/selectable), ToggleButton(Group), AccordionGroup |
| `/content` | Heading levels, Text sizes/colours, Link variants, icons, Separator, Calendar |
| `/streaming` | Suspense streaming: sections stream in after 1 s and 2.5 s |

## End-to-end checks

```sh
npm run build:all && npm run e2e
```

`e2e/run.mjs` starts both servers and, for each entry:

- loads every route with JavaScript disabled and checks the Header, skip link and logo are styled
- loads every route with JavaScript enabled and fails on console or hydration errors
- exercises the skip link, form validation and server action, dialogs, menu, select popover,
  tooltip, alerts, tags, accordion, streaming and client-side navigation

The default entry's no-JavaScript checks are reported as `XFAIL`: that's the flash of unstyled
content this work fixes. Screenshots go to `e2e/screenshots/`.
