# FMRun - run animation engine

Plays a workflow run script (JSON from the Webflow CMS field "Run script") on flowmate.io workflow pages and, later, the homepage. The run script format is defined in run-script-spec.md (FlowMate 3.0 project).

## Files
- `fmrun.js`, `fmrun.css`: readable source
- `fmrun.min.js`, `fmrun.min.css`: minified files loaded by Webflow

## Releases
Every release is tagged `vX.Y.Z` (the same number as `VERSION` in fmrun.js). Webflow always loads a fixed tag via jsDelivr, never `main`, so nothing on the site changes by accident:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/FlowMateIO/FlowMate-Website-Scripts@vX.Y.Z/run-engine/fmrun.min.css">
<script src="https://cdn.jsdelivr.net/gh/FlowMateIO/FlowMate-Website-Scripts@vX.Y.Z/run-engine/fmrun.min.js" defer></script>
```

To update or roll back, change the tag in Webflow. Never move or reuse an existing tag: jsDelivr caches tagged files permanently.

## Staging checks
On *.webflow.io the engine shows a check box only when a run script check fails or warns. Add `?fmrun-check` to any page URL to see the full report.

## Changelog
- v1.3.11: the step list glides to its new position instead of snapping. The list is rebuilt on every draw, so the new list now starts where the old one stood and moves with the existing transition (visible when a long step collapses into its result line, e.g. "Writes the handover" to the Zendesk step). Respects reduced motion. Backward compatible.
- v1.3.10: SignedDoc (PandaDoc) pricing table fits the page: item, quantity and price can wrap, the total stays on one line, tighter cell padding. Before, the Total column ran past the page edge. Backward compatible.
- v1.3.9: two new components. SignedDoc (a completed contract in the signing tool: document bar with "Completed" status, the contract page with sections, pricing table and signature boxes, recipients panel; keys doc, terms, start or any section key, agreed for a FlowMate note with what the agent pulled out, signers) with a PandaDoc skin. OrgProfile (an organization created in the help desk: organization fields with notes, users with the main contact, the contact's user card; keys org, notes, contact) with a Zendesk skin. HubSpot crm-record: a keyed field with "from" shows that value before its line (lifecycle stage Opportunity, then Customer), and side panel items can carry a key and a "fromSub" (deal stage Contract sent, then Closed won). Slack card notes keep line breaks, so an email reads like an email in an approval card. Backward compatible. First used by "Hand over every new customer".
- v1.3.8: three new components. DayCalendar (a day view with events, events marked free or declined with a FlowMate "skipped" note, and a focus block as a FlowMate annotation; keys events, declined, focus) with Outlook and Google Calendar skins. TaskInbox (a person's open tasks or issues, due and overdue first with one highlight, due dates, linked records and the latest comment as a FlowMate note; keys stream, count, details, due, row-n) with Linear (My issues) and HubSpot (Tasks index) skins. MailInbox (unread email, previews, a FlowMate "Needs your answer" note; keys stream, count, details, picks, row-n) with Outlook (Focused inbox) and Gmail skins. Slack messages can carry sections (bold title with bullet items, inline when marked) and a footer line, for a brief as one message; a message with sections opens at its start and hides the tabs row. Backward compatible. First used by "Start every day with a brief".
- v1.3.7: Slack skin shows whose Slack it is: optional content.me (cast ID) puts that person's photo top right in the Slack top bar, with a green presence dot, as in Slack. Without content.me the frame looks as before. First used by "Qualify every inbound lead" (Lucia's direct message from the FlowMate app).
- v1.3.6: compact layout for phones. Below 760 px of available width the player no longer shows the scaled desktop card that had to be swiped sideways: it shows the app screen on top at full width (laid out at a narrow app width and scaled, like the hero result), the current step below (step counter, Agent/Rules badge, title, app, step lines, result at the end) and step dots to jump to a step. Fixed heights, so the page does not jump. The agent workspace frame gets a narrower skill column on narrow widths. Desktop and tablet layouts above 760 px are unchanged. No run script changes.
- v1.3.5: FormResponse component with Typeform skin (the customer's own branded form on its last question, Typeform's Results view with the new response, keys response, answers, intent), CompanyProfile component with Apollo skin (company header, Company info, optional People card, Signals card with technologies, job postings and news, keys info, signals, picks), paths in the agent workspace (key path), HubSpot crm-record with an optional company search state (keys search, record), task cards (note.kind "Task") and data-driven side panels (content.panels), task records hide the HubSpot nav and side panels in the hero, Slack direct messages from the FlowMate app (content.appDm) and a data-driven direct message list (content.dms). Backward compatible. First used by "Qualify every inbound lead".
- v1.3.4: InvoiceList component with Xero skin (invoice list with streaming rows, tab counter, one highlight around the invoices due, "Paid late" annotation pills), Outlook skin for the email frame (folders, Sent Items list with item-n keys, reading pane with "Sent" chip, app icon on a white tile), HubSpot activity timeline when a record has a note (Notes tab, light red note card, optional second entry), inputs on the Slack card (date picker, key "inputs"). First used by "Chase overdue invoices".
- v1.3.3: FlowMate Agents icon (robot) on the "Agent deciding" badge and on judgment lines, Flows icon on the "Following your rules" badge, matching the Home.
- v1.3.2: softer dark for the Linear screen (blue-gray instead of near-black), so it sits better next to the light app screens.
- v1.3.1: ticket frame with Zendesk skin, HubSpot skin for crm-record, IssueRecord component with Linear skin (dark), player fix for a freeze on the first frame, Slack buttons only on the latest app message, Slack @mentions, compact card fields for text values, numbered rules in the agent workspace.
- v1.3.0: post-list and crm-lookup frames, CampaignLeads component, Attio, Lemlist and Slack skins, hero.step, streaming lists, counters, play/pause.
- v1.2.3: first release.
