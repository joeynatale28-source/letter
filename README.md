# Letter: mail web app

A dark, monochrome mail client. Signed out, it runs on built-in data (`data.js`, `.example` domains). Signed in as the owner, it shows real Gmail and Outlook mail through Letter's Supabase backend (project **Letter Mail**, ref `ojgyapkemxsinqvvhcvu`; never Daylight's project).

## Run it

No build step. Open `index.html` in a browser, or serve the folder:

```sh
npx serve .        # or: python3 -m http.server
```

## What's here

- `index.html`: app shell (54px header, three columns)
- `styles.css`: design tokens and all component styles (dark theme, Inter, pills)
- `app.js`: rendering and interactions (vanilla JS, no dependencies)
- `data.js`: sample accounts, folders, tags, messages, threads and AI summaries

Screens: sidebar (accounts, mailboxes, custom folders, tags, profile), message list (date groups, avatars, unread dots, stars, attachment icons, tag chips, AI "Summary" and "Needs reply / Needs action" badges, All/Unread/Flagged filter, Compose), reading pane (AI summary card, collapsible; "Summarize" on long emails; threads; attachments; bottom action bar), compose sheet (recipient chips with suggestions, Cc/Bcc, attach, autosave to Drafts with a "Saved" indicator), search across all accounts with highlighting and filters, and Settings (Profile, Accounts, Appearance, Notifications, Tags, AI, About). Below 860px it becomes one column at a time with back navigation.

Empty and loading states: Spam and Trash are empty by default; Settings → About → Preview states shows an empty Inbox and the loading skeletons. Deleting all tags shows "No tags yet".

## Where real features will plug in

- Accounts: `SAMPLE.accounts` and the Settings → Accounts "Connect" rows
- AI: each message's `ai` field (`summary`, `needs`, `kind: reply | action | none`) drives the card and badges
- Search: `visible()` in `app.js`

## Backend (Supabase "Letter Mail")

Copied from Daylight's patterns (MCP server, grants, anti-escalation SQL, banners, Admin):

- `supabase/sql/` — run in order: core (owner, `mail_accounts`, OAuth state, Vault token helpers), MCP (`mcp_grants`, `mcp_audit`, `mcp_send_requests`, scoped RPC `mcp_mail_tool_begin/finish`), banners + Admin RPCs. RLS on every table; OAuth (assistant) tokens are refused on every table by restrictive policies; owner actions are re-checked by `letter_is_owner()`.
- `supabase/functions/mail-oauth` — Gmail / Outlook sign-in: start (owner session), callback, code exchange with PKCE. Tokens go straight into Supabase Vault.
- `supabase/functions/mail` — the only way Letter's UI reaches mail. Decrypts the token at the moment of use, refreshes it server-side, marks the account "Reconnect" if the provider rejects it. Refuses assistant tokens.
- `supabase/functions/mcp` — MCP server for Claude / Muse (Daylight's `index.ts` + `protocol.js` shape). Every tool call is authorized and audited by the database. Assistants can draft and *ask* to send (`request_send`); only Joey sends, from Settings → Admin → Send approvals. No permanent delete, settings, filters, forwarding, delegation or grant tools exist.
- Gmail scopes: `gmail.readonly`, `gmail.modify`, `gmail.send` (never `https://mail.google.com/`). Outlook: `Mail.Read`, `Mail.ReadWrite`, `Mail.Send`, `offline_access`, plus `User.Read` for the account name.

Edge Function secrets (Supabase dashboard → Edge Functions → Secrets, never in this repo): `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, optional `MS_TENANT` (default `common`), optional `LETTER_APP_URL`. Provider redirect URI: `https://ojgyapkemxsinqvvhcvu.supabase.co/functions/v1/mail-oauth`. MCP URL for assistants: `https://ojgyapkemxsinqvvhcvu.supabase.co/functions/v1/mcp`.

The browser only holds the public project URL and publishable key (same as Daylight's site).

## Tests

```sh
npm test                                   # MCP protocol + no-secrets checks (node --test)
VENDOR=/path/to/node_modules npm run test:ui   # Playwright smoke test against a mocked backend
```
