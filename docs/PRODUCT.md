# Recall — product and design contract

## Core promise
Memory should be one action away across devices. Capture without sorting. Retrieve with minimal effort, even offline where locally available. Show the original item and context, not an invented answer. Day → memory → capture: a day is a timeline of small memories, each may contain multiple captures without losing individual time/source/device.

## Experience

| Area | Scope |
|---|---|
| Capture | Intentional share of text, link, photo, screenshot, file, video reference or voice. New memory by default, today's existing memories directly available to append. Quick voice and lightweight shortcut. Preserve available provenance and individual timestamps. |
| Today | Quick glance by time/type, visual previews, time rail, day/device filters and chronology. Compact memory overview with focused capture view; no unbounded stacked panels. |
| Search | One default search bar for exact/fuzzy keywords and OCR/transcripts; voice and image example as shortcuts, semantic retrieval when qualified. Date/time ordering, source evidence. |
| Reminders | Explicit time, device, location, event, activity or person context when supported and authorized; no ambient tracking. |
| Memory detail | Multiple attachments, annotations, video timecodes, decisions and chain comparison, reading progress, session continuation. |
| Data & privacy | Account/device separation, authorized sources only, temporary review state (not arbitrary auto-delete), selectable offline packs, user-controlled export/restore and deletion. |
| Insights & Patterns | Local evidence-linked recurring themes, relationships and patterns across significant days and distinct memories. Graph opens supporting originals, no personal behavioral diagnosis. Sparse history has an honest empty state. |

Memory aids must feel like one coherent product, not independent mini apps. Keep core UI direct. Use the same semantic button/row hierarchy, desktop/mobile adaptations, one clear main action, compact single-row controls where possible and native interaction conventions. Keep nonessential actions secondary. No unnecessary pop-ups, duplicate definitions, labels or technical jargon. Respect keyboard/touch/screen reader focus and return paths.

## Platform and privacy commitments
Native apps for Mac, Windows and Android; web hub equally important; iPhone via web/user-driven Shortcut if cost prevents native distribution. Browser extensions for Chrome, Brave, Edge and Firefox, with Safari deferred. Desktop paired extension sends directly into native library, otherwise explicitly chosen web-only account route; no duplicate permanent extension database, never re-route queued event on failure. No cloud AI or passive surveillance. Default intelligence local; external agent access not implemented. Optional personal web agent report integration deferred and requires explicitly scoped user-authorized disclosure; never raw library or keys.

## Scope discipline
No full implementation is implied by prototype. Native capture, cross-device sync, inference engines, notifications, real account security, storage and production qualification have separate gates. Shared spaces and separate private vault are deferred. Every additional feature must justify user value and have an agreed acceptance criterion. Track change in STATE and maintain architecture boundary.


## Design detail from review
The reference style is a premium native-feeling, calm experience: quick glance summary before interface controls; time and content type visible, not just item count. Prioritize essential actions at top and place less-used controls beneath. Avoid unrelated labels or equally loud elements. Give selected content a dedicated bounded view on mobile instead of rendering unbounded details below a full-page list. One consistent padding/spacing system, type, icon and button hierarchy; settings should not present arbitrary horizontal scrolling or random buttons. Show one direct search across recall modes, one direct list of today's memories on sharing, and one clear action row where possible. Keep Patterns level with other core navigation rather than a floating unrelated modal. Refine minor inconsistencies without redesigning functioning flows.

See [observable acceptance matrix](REQUIREMENTS.md), [decision register](DECISIONS.md) and [prototype metrics](../prototype/docs/DESIGN_SYSTEM.md). Later agreed concepts remain staged: feature coverage in a mock does not mean readiness or a commitment to include everything in the first release.
