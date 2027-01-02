# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.8.1] - unreleased

### Changed

- Dependencies updated for security alerts: `ws`, and the development tools `js-yaml` and `minimatch`. The remaining alerts are for `html-webpack-plugin`, which is used only while building the client and has no fix yet.

## [2.8.0] - 2027-01-02

Release together with sealog-server 2.8.0, which fixes serious security problems. Earlier clients get no live updates from it. This version also works with sealog-server 2.6.0 or later.

### Added
- **Conventions page** (System Management → Conventions, admins): set what new cruise IDs follow, and patterns for values in events. They are kept on the server, so they apply to every client. Patterns only warn: anything can still be saved. The edit dialog has a short guide to writing one. Needs sealog-server 2.8.0
- **New cruises can take their IDs from a sequence.** The form fills in the next ID, which can still be edited, and warns when a typed one skips numbers
- **Text options in event templates can be checked against a pattern** ("Check against"). The logging dialog warns about values that don't match, with the pattern's hint and example

`SEALOG_CRUISE_ID_REGEX` and `SEALOG_CRUISE_ID_PLACEHOLDER` keep working. They apply while nothing is set for cruise IDs on the Conventions page, and will be removed in 3.0.

### Changed
- **Cruise managers editing a cruise** no longer send the fields only admins can change, such as the dates. The cruise form resets the stop time to the end of the day, which the server now refuses from cruise managers
- **Cruise managers' user management** matches what the server allows them: creating users, resetting passwords, and adding or removing the Cruise Manager, Template Manager and Event Logger roles. The other roles and other users' names are shown but locked, and deleting, disabling and editing admins are hidden
- Dependencies updated for security alerts: `axios` 1.23.0, `postcss-selector-parser` 7.2.1 and `semver`

### Fixed
- **Power Loggers** can log events without also being Event Loggers. Admin-only event templates are offered to them by servers that support the role
- **Live updates** send the user's login when connecting, as sealog-server 2.8.0 requires. It was left out by mistake, and earlier servers didn't check
- **Dates and times can be typed by hand.** The fields no longer rewrite the text on each keystroke, and a half-typed date can't be submitted (#209)
- **Saving, logging in or importing while the server is unreachable** now shows an error (#210)
- **Images without a filename** no longer blank the page. They are left out (#211)

### If you have your own version of this client
You can keep it and copy two small changes. Both also work with sealog-server 2.6.0 and 2.7.x, so make them before upgrading the server.

1. **Needed: send the login with live updates** (3643c21). Otherwise new events only show after a reload once the server is 2.8.0. Add the missing `()` in `src/utils.js` and `src/components/execute_modal.js`, and anywhere else you find it:

   ```diff
   -    await client.connect({ auth: authorizationHeader })
   +    await client.connect({ auth: authorizationHeader() })
   ```

2. **Needed if you use the Cruise Manager role: send only the fields cruise managers can edit** (2919a28). Otherwise the server can refuse their changes to a cruise. The change is in `src/components/cruise_form.js`.

To copy them with git, run `git cherry-pick 3643c21 2919a28` with this repository as a remote. If `CHANGELOG.md` conflicts, keep your own. Conventions and the other additions are optional, and `.env` settings keep working.

## [2.7.0] - 2026-11-30

Works with sealog-server 2.6.0 or later.

### Added
- **Duplicate cruise ID warning**: the cruise form warns "A cruise with this ID already exists" when the ID matches another cruise. It's only a warning, so saving still works (#180)

### Fixed
- The cruise, user and event template forms validate the record they load. Opening a record for editing no longer keeps the empty form's "Required" errors, and going back to a new form no longer counts the empty form as valid. A new user or template form also shows its required fields as missing from the start (#182)

## [2.6.0] - 2026-11-29

Requires sealog-server 2.6.0: events logged from templates send `event_template_id`, which a 2.5.0 server rejects.

### Added
- **Sequence picked by condition** — a sequence option can list "Use sequence … when …" entries (e.g. `ctd_cast` for profiles, `tow-yo` for tow-yos), with an optional "Otherwise" sequence. The options dialog pre-fills the picked sequence's next or current ID and switches when the controlling option changes; when no entry applies, the field explains there's no ID (#167)
- **Static text picked by condition** — a static text option can list values (or vocabulary terms) to show when conditions on other options are met, e.g. a different Cast ID label for tow-yos (#169)
- **Placeholders in text and static text** — defaults can hold `{seq:name}`, `{cruise_id}` and the event's UTC date (`{yyyy}` `{yy}` `{mm}` `{dd}` `{doy}`) with text around them, e.g. `{seq:ctd_cast}.hex`. The options dialog shows them filled in for the event's time and cruise, follows the template's own sequence field, and notes when there's nothing to fill in. Untouched fields are sent as the template's default so the server fills in the ID the event is saved with. The template editor explains the placeholders and flags unknown sequences (#161, #163, #171)
- **Template ID sent with events** — logging from a template (one click or through the options dialog) sends the template's ID, so the server fills in IDs, placeholders and vocabulary IDs by that template rather than one with the same event value and option names (#173)

### Fixed
- **Template edits lost after a rejected save** — the editor reset to the stored template (or emptied, for Add); it now keeps your edits to fix and resend (#165)
- **Vocabulary labels containing `,` or `;`** (e.g. L22 `N200 - Kemp et al. (1929); Marr (1938)`) can be checkbox defaults, are pre-ticked in the options dialog and meet conditions (#174)
- **Footer Aux Data showed `Disabled`** when the cruise lookup briefly failed; it now keeps its last state (#152)
- **Template editor re-ran validation on every render** (#152)
- **Options dialog previewed the wrong sequence or static text** for a dropdown label containing `; X` with a condition on `X`; it now splits values the way the server does (#177)
- **Saving a template with the server unreachable** threw instead of showing "Unable to reach server"; the edits are kept (#177)
- **Template editor allowed static text with more than one term of its own**, which the server rejects; it's flagged now (#177)
- **Switching a static text option's vocabulary** kept the old vocabulary's terms by condition; they're cleared so new ones are picked (#177)
- Dependencies updated for Dependabot alerts (#159)

## [2.5.0] - 2026-11-26

Requires sealog-server 2.5.0 for the vocabulary and sequence features.

### Added
- **Vocabularies page** (System Management → Vocabularies) — lists the server's cached NVS, imported, URL-sourced and local vocabularies. From here they can be refreshed from their source, exported and imported, added from a URL (admins), or created as local vocabularies. The details page links the URL a vocabulary was downloaded from (#96, #101, #102)
- **Vocabulary terms page** — choose which terms this install shows, either "hide the ones I hide" or "show only the ones I select", with search and category filters. Local vocabularies have their terms added, edited and deleted here. Deleting a vocabulary or term that events still record reports the terms that were kept, marked deprecated (#97, #98, #117, #121, #123)
- **Vocabulary-backed template options** — dropdown, radio buttons, checkboxes and static text options can take their values from a vocabulary, using all its shown terms or a ticked list. The editor has a term picker with a category filter, flags deprecated or hidden terms (with "Switch to" a replacement), and shows a preview of the values (#100)
- **ID sequences**
  - **Sequences page** (System Management → Sequences, admins) — create, edit and delete sequences with a live example ID; import and export them.
  - **Counters** — show the cruise in progress, where its next number can be set, with past cruises as read-only history.
  - **Template editor** — a `sequence` option type, with optional "Take a new ID when" conditions so an option can reuse the current ID (e.g. a CTD cast ID) until the conditions are met.
  - **Options dialog** — sequence fields are pre-filled with the next or current ID and can be edited. A typed ID that skips numbers asks for confirmation, and a duplicate keeps the dialog open with the server's message. Templates whose options are only static text and sequences log in one click (#124–#140)
- **Visibility conditions picked from the template** — a "show if" or "hide if" condition picks the other option from a dropdown and its values from checkboxes. Renames are followed, values the option no longer offers are flagged, and circular conditions are warned about (#104)

### Changed
- **More compact template editor** — options collapse to a one-line summary headed by the option's name, and Name, Type and Required share a row. The header puts Button Color beside Template Categories, puts the switches on one line, and moves the Button Name note into a tooltip (#106, #114)
- **Button Color** shows "Default (\<color\>)" in the default color until a custom color is chosen, and choosing Default clears it (#115)
- **Template import log** names each rejected template, e.g. one whose vocabulary isn't installed (#119)
- **Footer Aux Data** shows `Disabled` when no cruise is active (#89)

### Fixed
- **Event history missed updates to its oldest event** — e.g. the first event's options, sent after the event was created (#112)
- **Template editor crash while the form re-initializes** ("option is undefined") (#130)
- **Stale vocabulary terms in the template editor** until a hard refresh, after changing a vocabulary elsewhere (#142)
- **Event filter reset after a search with no results** (#90)
- **The draft event created when the options dialog opens** is sent without options, so the server doesn't assign it sequence IDs. A failed submit keeps the dialog open and can be retried (#128)

## [2.4.18] - 2026-10-05

### Added
- **Missing aux data warning** — optional `SEALOG_REQUIRED_AUX_DATA_SOURCES` setting lists the aux data sources (e.g. `vesselRealtimeNavData,framegrabber`) expected on every event logged during a cruise. When set, each new event is checked after a grace period (`SEALOG_REQUIRED_AUX_DATA_GRACE_PERIOD`, default 10s), or sooner once every required source has arrived. The footer shows `Aux Data: OK` or `Aux Data: Missing` (missing sources in a hover tooltip), and a warning toast lists the missing sources, at most once per `SEALOG_REQUIRED_AUX_DATA_TOAST_COOLDOWN` (default 300s) unless the set of missing sources changes. Clicking `Missing` re-shows the toast. The last result and cooldown persist in `localStorage` (scoped by `ROOT_PATH`) across page refreshes. Disabled by default, with no extra API/WebSocket traffic when unset (#77)

### Changed
- **Default basemaps in `map_tilelayers.js.dist`** — the Carto Dark and Carto Voyager layers are replaced with Esri Dark Gray, Esri Light Gray and Esri Ocean, with Esri Ocean as the default base layer. Esri Ocean Labels is added as an optional overlay. `maxNativeZoom` is set per layer (11 for the gray layers, 10 for Ocean and Ocean Labels) so Leaflet upscales the last real tiles instead of showing Esri's "Map data not yet available" placeholder in open water. Existing deployments must update their own `src/map_tilelayers.js` to pick this up

### Fixed
- **Email logins dropped the email address** — the login form sent email addresses in a field the login action ignored, so the request went out without them; email addresses are now passed through the `username` field expected by the login action and server
- **Long static event option values were clipped** — static options rendered as disabled single-line inputs; they now render as wrapping output fields that preserve newlines and grow vertically
- **Bursts of redundant requests from aux data updates** — every aux data WebSocket notification (up to one per data source per event, including hidden ASNAP events) reloaded the event history and the displayed event. Aux data notifications now refresh only the displayed event, debounced to 200 ms with a 1 s maximum wait (#75)

### Security
- Bumped `moment` from 2.30.1 to 2.31.0, which fixes CVE-2026-17495 (GHSA-4p3w-j4w9-5jqw)

## [2.4.17] - 2026-09-15

### Added
- **`SEALOG_HEADER_TITLE`** — the title bar text (previously hardcoded as "Sealog for Vessels v\<package version\>") can now be overridden via `.env` like the other site-customization settings

### Fixed
- **Browser tab title was never set** — `HtmlWebpackPlugin`'s `title` option (`HEADER_TITLE`) had no effect because the custom `index.html` template had no `<title>` tag or interpolation for it to fill in, regardless of `HEADER_TITLE`/`SEALOG_HEADER_TITLE`
- **Favicon was never shown** — `favicon.ico` was copied into the build by `CopyPlugin` but never referenced from `index.html`, so a browser's default `/favicon.ico` request 404'd; now linked via `HtmlWebpackPlugin`'s `favicon` option, which resolves correctly under `SEALOG_ROOT_PATH`
- **Docker build warning** — `Dockerfile.dist` used `FROM node:lts-alpine as build` (lowercase `as`), which BuildKit flags with `FromAsCasing`; changed to `AS` to match `FROM`'s casing

## [2.4.16] - 2026-09-09

### Added
- **Deployment configuration via `.env`** — server hostname/port, vessel name, cruise ID regex, default event-template button color, and other per-deployment `client_settings.js` settings now read from a `.env` file (`SEALOG_*` keys) at build time instead of requiring `client_settings.js` itself to be hand-edited. `.env.dist` ships fully commented out, so the default build needs no edits; a deployment only uncomments and sets the settings it wants to change

### Fixed
- **Review Gallery search silently overrode the "Hide ASNAP" toggle** — the search term and ASNAP exclusion were combined into one `fulltext` filter with OR instead of AND semantics, so typing a search term re-showed ASNAP events even with the toggle active; the same gap meant Review Map/Replay never picked up a Gallery search term, since the search handler didn't call `eventUpdateReviewReplay()` the way the ASNAP toggle did

### Security
- Pinned `qs` (pulled in transitively via `webpack-dev-server`'s `express` dependency, dev-server only) to `^6.16.0` via `overrides`, resolving 2 moderate-severity advisories (GHSA-x5fp-wj9c-mxmx, GHSA-4mjr-xmp4-gh2g) that `npm audit fix` couldn't reach because `express@4.22.2` pins `qs` below the patched version

### Internal
- Removed unused dependencies: `jquery`, `eslint-plugin-import`, `eslint-plugin-react-hooks`, `@fortawesome/fontawesome-common-types`, `@fortawesome/fontawesome-free`
- Declared `prop-types` and `history` as explicit dependencies — both were imported directly throughout the app but only ever resolved transitively via other packages
- Moved `@babel/runtime`, `@fontsource/open-sans`, `@fortawesome/fontawesome-svg-core`, `@fortawesome/free-solid-svg-icons`, and `@fortawesome/react-fontawesome` from `devDependencies` to `dependencies`, since they ship in and run from the production bundle rather than being build-only tooling

## [2.4.15] - 2026-09-08

No functional changes. Version bump only, to keep release numbering aligned with `sealog-client-vehicle` (whose 2.4.15 fixes were already included here as part of [2.4.14](#2414---2026-09-08)).

## [2.4.14] - 2026-09-08

### Fixed
- **Event Management filter form didn't filter events** — `fetchEvents()` read the retired `eventFilter.value` field instead of `eventFilter.fulltext`, and spread `author`/`datasource` as unsplit comma-joined strings instead of arrays, so filtering by full text, author, or datasource had no effect
- **Event History search box didn't filter events** — `buildEventQuery()` and `event_history.js`'s event-export fallback query still sent the search term under the retired `value` query param instead of `fulltext`, so search terms had no effect on the server
- **Export dropdown produced an empty file when the event filter form had values** — `export_dropdown.js` still referenced the retired `eventFilter.value` field and spread `fulltext`/`author`/`datasource` as raw comma-joined strings instead of arrays, so filtered exports matched zero events on the server
- **Review Gallery "Hide ASNAP" toggle didn't filter images** — `initCruiseImages()` sent the ASNAP exclusion under the retired `value` query param instead of merging it into `fulltext` alongside the search box's term, so the server never applied it and ASNAP-tagged images stayed visible regardless of the toggle
- **Review Gallery's full-text filter wasn't retained when navigating from Review Map/Replay** — the gallery's search box kept its term in local component state, disconnected from the shared `eventFilter` Redux state that Review Map/Replay read and wrote via `EventFilterForm`, so a filter set on one page was silently lost when switching to the gallery

## [2.4.13] - 2026-09-08

### Added
- **Warning that button name isn't stored** — a note beside the Button Name and Event Value fields in the event template form clarifies that the button label isn't part of the saved event data or exports

### Fixed
- **Deleted event attachments not removed from other clients' view** — the server publishes a `deleteEventAuxData` websocket event when an aux_data record is deleted, but `EventHistory` only subscribed to the `new`/`update` variants, so a deleted attachment lingered in the UI for other connected clients until they manually refreshed
- **Event timestamp validation used the obsolete `event_ts` field** — the event-options modal stores a manually adjusted timestamp in `ts`, but its validator still read/wrote `event_ts`, so an invalid manual timestamp reached the server unvalidated
- **Failed attachment deletion could still remove its metadata** — `handle_image_file_delete` passed its callback into the file-delete helper's `id` argument, so the caller removed the aux_data record without waiting for the file request to complete, letting a failed physical file delete still remove the attachment from Sealog while the file remained on disk
- **Pressing Enter cleared gallery searches** — the gallery search field lived in a form with no submit handler, so Enter reloaded the page and cleared the active search even though results already update live as you type
- **Imported template categories bypassed case normalization** — templates imported from JSON skipped the lowercasing the form applies on save, letting mixed-case categories (e.g. imported `ROV` alongside form-edited `rov`) split what should be one category
- **Gallery attachment keys could collide for events with multiple images** — gallery items were keyed only by data source and event id, so an event with more than one attachment in the same source could get duplicate React keys, letting the wrong thumbnail be reused on re-render; the key now also includes the attachment's filepath
- **Template JSON import dropped visibility/styling fields** — exported templates carry `admin_only`, `disabled`, and `event_button_color`, but re-importing them silently reset `admin_only`/`disabled` to `false` and dropped `event_button_color`
- **Long custom vocabulary could crash clipboard export** — cruise clipboard formatting right-pads labels to a fixed column width sized for the default "Cruise" wording; a longer `CUSTOM_CRUISE_NAME` made the padding count go negative, and `String.repeat()` throws on a negative count
- **`SERVER_TLS` missing from `client_settings.js.dist` export** — the variable was defined but never exported, so any deployment configured off the `.dist` template had `SERVER_TLS` come through as `undefined`
- **Duplicated event template name prepended "Copy of"** — `handleEventTemplateDuplicate` now appends " Copy" to the button name instead

### Internal
- Updated `axios`, `css-loader`, `html-webpack-plugin`, `prettier`, `sass`, `webpack`, and `webpack-cli` to their latest versions within existing semver ranges

## [2.4.12] - 2026-08-18

### Added
- **Toast on failed event submission** — `createEvent`/`updateEvent` previously swallowed REST failures silently, so an event that never reached the server (or was rejected) was indistinguishable from a successful submission; failures now surface as a transient toast
- **Websocket connection status in footer** — the footer now shows "Server: Connected"/"Disconnected", reflecting the status of the websocket connection used for live status updates

### Security
- Bumped `nanoid` to 3.3.18 to fix an indefinite-loop DoS advisory (GHSA-2v37-7h3g-55p8)

## [2.4.10] - 2026-08-06

### Fixed
- **System users table pagination expanded instead of paginating** — the users table's row slicing always used the non-system table's page state for the start index regardless of which table was being paged, so paging the system users table grew the visible range instead of moving to the next page, and paging the non-system table could make the system table appear to show 0 records
- **Non-system user count used the wrong filtered list** — the displayed count for non-system users read from the system users' filtered list instead of its own

## [2.4.9] - 2026-08-06

### Fixed
- **Event template CSV validation** — comma-separated option/default values in event templates were split without trimming whitespace, causing valid defaults to fail validation and all but the first checkbox default to go unchecked

## [2.4.8] - 2026-07-30

### Fixed
- **CSS output filename** — `MiniCssExtractPlugin`'s `filename` option had a duplicated leading bracket, producing CSS asset files with a literal `[` in the name and a broken, URL-encoded `href` in `index.html` that failed to load in production
- **Self-hosted fonts** — removed a leftover live `@import` of Open Sans from `fonts.googleapis.com` in `_bootswatch.scss`; the font is already bundled and served from the same origin via `@fontsource/open-sans`, so the external request broke styling on network-restricted deployments

### Security
- Added an explicit `fast-uri` override (`^3.1.4`) to guard against Dependabot alert #86 regressing

## [2.4.7] - 2026-07-25

### Added
- **Full text search in the review gallery** — a debounced search field filters images by event tag, free text, and event option values via the server's `fulltext` query param

### Security
- Resolved 5 npm audit findings (1 low, 4 high) in transitive build-tooling dependencies (`body-parser`, `brace-expansion`, `fast-uri`, `immutable`, `postcss`) via `npm audit fix`

## [2.4.6] - 2026-07-16

### Added
- **Color-coded button color picker** — the event template "Button Color" field now renders as a dropdown where each option is shown in its own Bootstrap variant color, previewing what the button will look like

### Security
- Pinned `uuid` to `11.1.1` to resolve Dependabot alert #75 (transitively pulled in via `webpack-dev-server` → `sockjs`)

## [2.4.5] - 2026-07-14

### Added
- **Duplicate button for event templates** — a copy icon on each row in both the System and non-system event template tables creates a new template identical to the original with "Copy of " prepended to the event name
- **Per-template event button color** — event templates can set an `event_button_color` field to override the button's Bootstrap variant in the event logging UI, falling back to the new `DEFAULT_EVENT_TEMPLATE_BUTTON_COLOR` client setting (defaults to `primary`, preserving prior behavior) when unset

### Internal
- Updated `axios`, `@babel/*`, `concurrently`, `eslint-plugin-prettier`, `prettier`, `sass`, `webpack`, `webpack-cli`, and `webpack-dev-server`

## [2.4.4] - 2026-05-21

### Added
- **Gallery view with Attached Images tab** — new Review Gallery fetches all configured image aux data sources across the cruise; `eventFileAttachments` are grouped under a single "Attached Images" tab while other sources (e.g. framegrabber) are tabbed by camera name; includes an ASNAP toggle, per-page image count selector, and keyboard navigation

### Changed
- Event file attachments now store FilePond's server-returned `serverId` (prefixed with `{event_id}_`) instead of the local filename in aux_data records
- `eventFileAttachments` aux_data now stores a `source` (original filename) + `filename` (prefixed) pair instead of `camera_name`, so the original filename displays as the label in the event comment modal and image preview title while the prefixed name is used for the image URL

### Fixed
- Attachment delete in the event comment modal now removes `source`+`filename` pairs by position rather than matching on `data_value`, which broke once the two entries held different values

### Docs
- Rewrote README with full feature documentation
- Rewrote INSTALL.md with accurate and complete instructions

### Internal
- Removed dead `event_files` code path from `updateEventRequest` (unreachable — no component ever set it)
- Updated `axios`, `webpack`, `webpack-dev-server`, and other dependencies to latest patch versions

## [2.4.3] - 2026-04-11

### Changed
- Icons and action buttons across event history, event management, cruises, users, review map, and replay now render with `role="button"` and a pointer cursor
- Clickable text throughout the app shows a pointer cursor instead of the default cursor
- Event list items' clickable area now spans the full row width (up to the comment icon) rather than just the text length
- Event image cards show a pointer cursor and dim on hover to signal interactivity
- Active event list items show white text; hovered items show primary-colour text
- Removed underline-on-hover from `.clickable` elements

### Internal
- Upgraded `babel-loader` to v10, `eslint-config-prettier` to v10, `sass-loader` to v16, `webpack-cli` to v7
- Updated `webpack.config.js.dist`: sass-loader modern API, suppressed Dart Sass deprecation warnings from Bootstrap (`quietDeps`, `silenceDeprecations`), disabled bundle size hints
- Updated build scripts to use `--config-node-env` flag (webpack-cli v7)

## [2.4.2] - 2026-04-10

### Added
- **Event file attachments** — events can now have files attached via the event template options modal; attached files are stored as `eventFileAttachments` aux data records
- **Attachment previews in comment modal** — file attachments are displayed as thumbnail image previews with filename and delete controls in the event comment modal
- **Login via email** — users can now log in using either their username or email address
- **POWER_LOGGER user role** — new role added for users who need elevated event logging permissions
- **WebSocket live updates in Event Management** — the event list now updates in real time as events are created, modified, or deleted

### Fixed
- **Newest event not displaying** — race condition in event history caused the most recent event to not appear on load
- **Event history card stability** — the newest event card no longer changes when navigating to older pages; it always reflects the most recent event
- **Review replay stale state** — playback controls (play, fast-forward, reverse, start, end) were advancing to the wrong event due to stale state reads after `setState`; all fixed
- **Review replay timer leak** — slider debounce timer was stored in component state, preventing proper cleanup on unmount
- **Gallery tab timer** — pagination debounce timer moved from component state to instance variable, eliminating stale state reads
- **Event management pagination** — page number now adjusts correctly after an event is deleted
- **WebSocket disconnect** — execute modal now properly disconnects its WebSocket client on unmount

### Security
- Resolved all npm audit vulnerabilities
- Upgraded `@hapi/nes` to v14

### Internal
- Extracted shared utilities (`resolveStartTS`, `connectWSClient`, `buildEventQuery`) into `src/utils.js`; adopted across event history, event management, event template list, and footer
- Removed unused `lowering_dropdown.js` component
- Removed pointless `connect(null, null)` Redux wrappers from `CustomPagination` and `ExportDropdown`
- Eliminated state-mirroring-props pattern in `ExportDropdown`; extracted triplicated query building into `buildQuery()`
- Extracted repeated `findCurrentCruise()` helper in `CruiseMenu`
- Removed empty constructor and unused import in `EventLogging`
- Removed unused `replayEventIndex` state and dead code branch in `ReviewGallery`
- Updated `prettier`, `concurrently`, and `sass` to latest
