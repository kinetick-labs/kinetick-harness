---
name: dingtalk
description: DingTalkPlugin：Passed dws UseDingTalkofSunProcedure and meeting rooms, to-dos, group chats andBotsand contacts, documents, DingDrive, knowledge base,AI Spreadsheetand email,AI listen,Approvaland attendance,log, whiteboard,AI Search and event listening features.UserMentionedDingTalk or these features, or Provide alidocs.dingtalk.com and moreDingTalkLinkHour, first load the localSkills, then by indexReadcorresponding sub-guide.
---

# DingTalkPlugin

## KH Guidelines

- In user-facing replies, refer to this integration as "DingTalk Plugin". `dws` is downloaded by the DingTalk Plugin and runs according to the absolute path provided by the current runtime context. Do not run it directly by name. Do not use npm, Official Install scripts, or `dws upgrade` to install or upgrade `dws`, nor run `dws skill setup` to install skills into the Agent Directory.
- `dws` sign-in credentials are saved in this computer's `~/.dws` and SYSTEM keychain, shared with the `dws` in the user's own terminal. Do not execute `dws auth logout` unless requested by the user.
- In case of conflict between this section and sub-guides, this section takes precedence.
- `ChecksSign inStatus` exclusively uses `dws auth status --readonly --format json`; sub-guides requiring hourly runs must follow suit. Non-readonly checks writing to `~/.dws` may falsely report "Not signed in" if sandboxed, making them unreliable.
- Only when the ChecksBack `authenticated: false`, or the command explicitly WarningsSign in expires Hour, should the User be asked to open the DingTalkPluginPage in the Plugin Medium, Click "Connect DingTalk" and Done authorization; Resume after UserDone. Only when the User requests to Sign in in this ChatMediumDone Hour, execute the lines `dws auth login --no-browser`: it outputs the authorization link in stderr, waits up to 6 min, and fully informs the User of the link; the callback address is `127.0.0.1`, and the User must open the link in the BrowserMedium on this computer. It writes credentials outside Workspaces, and if Save is Declined Hour, this authorization is also invalid: on the first Run, set the Shell Tool's `sandbox_permissions` to the narrowest mode that can write outside Workspaces, and fill in `justification`.
- Other `dws` commands run in the existing sandbox. Commands accessing DingTalk data must write lock files under `~/.dws`: if a command fails due to being unable to open the lock file or write credentials/cache/logs, it means the sandbox denied write access—not an authentication issue. Do not ask the user to reconnect; instead, adjust `sandbox_permissions` and `justification` and rerun. After the first such denial in this chat, subsequent DingTalk data access commands will apply these settings on first run.
- When signing in or if a command warns the organization lacks CLI data access permissions, inform the user that an admin must enable CLI access in the DingTalk developer backend or request it via the authorization page.
- Do not request or output tokens, refresh tokens, Client Secret, or other credentials.

## Sub-Guideline Index

- `dingtalk-shared`: Global execution contracts and cross-product navigation; generic DingTalk references, cross-product orchestration, or ambiguous link/product boundaries.
- `dingtalk-calendar`: Schedules, meeting rooms, availability, attendees; video meeting initiation and controls are in `dingtalk-misc`.
- `dingtalk-todo`: Todo creation, assignment, completion, query, and recurring todos.
- `dingtalk-chat`: Group chat and message sending/receiving/search, group creation/management, bots/webhooks, group files, and streaming AI cards.
- `dingtalk-contact`: Directory lookup: Detailed search by userId, department/position, reverse lookup by full phone number; fuzzy name search is in `dingtalk-aisearch`.
- `dingtalk-aisearch`: AI search: Find people by semantics, cross-source retrieval by topic or lines.
- `dingtalk-doc`: DingTalk online docs: Find, read/write, blocks, comments, attachments, import/export, versions, templates, permissions, and sharing.
- `dingtalk-drive`: DingDrive and document space files: Find, recent docs, upload/download, move, rename, delete, permissions, and sync with local folders.
- `dingtalk-wiki`: Knowledge base and spaces: Creation, search, members, node organization, and activity.
- `dingtalk-aitable`: AI Spreadsheet (multidimensional tables): Create tables, records, fields, views, filters/sorting, formulas, natural language queries, SQL queries, import/export, dashboards/charts, and data iterations.
- `dingtalk-mail`: DingTalk email: Send/receive, search, reply, forward, and attachments.
- `dingtalk-minutes`: AI transcripts: Summaries, verbatim records, template minutes, action items, recordings, mind maps, and sharing permissions; standalone mind maps are in `dingtalk-misc`.
- `dingtalk-event`: Long-polling for personal messages, approvals, call invites, todos, schedules, transcripts, AI spreadsheets, docs, interactive cards, and sending custom app events.
- `dingtalk-aicard`: Offline creation, editing, and validation of DingTalk AI card (A2UI) JSON.
- `dingtalk-tag`: Digital employee creation, query, modification, publishing, and deletion.
- `dingtalk-misc`: Low-frequency product bundle: Approvals, smart contracts, attendance, livestreams, DING messages, OpenPlatform, Agoal Goal, logs/reports, spreadsheets, whiteboards, standalone mind maps, skills marketplace, org brain, Markdown/HTML files, behavioral auth, multi-org profiles, corporate fitness, and AI voice calls.

## Open Sub-Guidelines

- Sub-guides are not independent skills; do not load them with the `skill` Tool. Use fileReadTool to open `guides/<name>/SKILL.md` under this skill's directory.
- For skills mentioned by name in sub-guides (e.g., 'go to dingtalk-misc' or 'first read dingtalk-shared'), they refer to `guides/<name>/SKILL.md` and should also be opened with fileReadTool.
- The relative paths of sub-guide Mediums (e.g., `references/...`, `../dingtalk-shared/SKILL.md`) are relative to the sub-guide's own directory `guides/<name>/`. Its Medium scripts (e.g., `scripts/calendar_today_agenda.py`) are also under this directory, and RunHour uses the full path of the script.
