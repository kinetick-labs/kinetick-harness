---
name: wecom
description: WeComPlugin：Passed wecom-cli UseWeComof the contacts,Message、SunProcedure,Onlinemeetings, to-dos, emails, cloud drive, documents,OnlineSpreadsheetand smartSpreadsheetand smart documents and PPT。UserMentionedWeCom or these features, or Provide doc.weixin.qq.com、drive.weixin.qq.com LinkHour, first load the localSkills, then by indexReadcorresponding sub-guide.
---

# WeComPlugin

## KH Guidelines

- In user-facing replies, refer to this integration as "WeCom Plugin". `wecom-cli` is installed by the WeCom Plugin and runs according to the absolute path provided by the current runtime context. Do not run it directly by name. Do not execute `npm install -g @wecom/cli`, nor use other methods to install or upgrade `wecom-cli`.
- `wecom-cli` authorization is saved in this computer's default config directory, shared with the `wecom-cli` in the user's own terminal.
- Before first running business commands, read the `wecomcli-shared` sub-guide and follow its authorization checks. In case of conflict with this section, this section prevails: Version check in its Step 1 doesn't require installation/upgrade; Initialization in its Step 3 should follow the next item instead.
- If not authorized, first ask the user to open the WeCom plugin page in the 'Plugin' section, click 'Connect WeCom', and scan the QR code to authorize. After the user completes this, check the authorization status again. Only if the user requests authorization during this chat session, run `wecom-cli auth init --noninteractive`: it will output a QR code link and wait up to 5 minutes for scanning. Share the link with the user. Credentials are written outside workspaces, and if declined, the scan becomes invalid. On first run, set `sandbox_permissions` to the minimal write access outside workspaces and fill `justification`.
- Other `wecom-cli` commands run in the existing sandbox; only adjust `sandbox_permissions` if credential, cache, or log writes are denied.
- When the command Back `errcode` 853004, which is `cli token expired` Hour, usually `wecom-cli` switched to a new token but couldn't write to the config Directory outside Workspaces, hence the original Error: authorization is not expired, nor does it need an upgrade. Do not relay the `help_message` in Back to the User, nor ask the User to reauthorize, Settings `sandbox_permissions` and `justification` rerun the same command. If it still Backs 853004 after rerunning, then ask the User to reauthorize on the WeComPluginPage.
- Do not request or output Bot Secret, tokens or other credentials.

## Sub-Guideline Index

- `wecomcli-shared`: Authorization checks and output constraints shared by all sub-guides (no exposing ID fields). Read before first running any `wecom-cli` business command.
- `wecomcli-contact`: Searches contacts by name, pinyin, English name, or alias; queries user IDs, departments, and positions.
- `wecomcli-message`: Queries message-capable sessions; sends texts/Markdown/images/files/audio/video to chats/groups.
- `wecomcli-calendar`: Handles schedules (without online meeting links), room bookings, and availability checks. When users say "meeting" or "schedule a meeting", first follow this guide or `wecomcli-meeting`'s disambiguation flow—do not create directly.
- `wecomcli-meeting`: Creates/manages online meetings with IDs/join links (creation, queries, minutes, transcripts, updates, cancellation). Follow same disambiguation rules.
- `wecomcli-todo`: Manages todo creation, completion, filtered queries, and updates.
- `wecomcli-email`: Handles email sending/receiving, search, and details. Only use for sending schedules/meeting invites when users explicitly mention email/mailbox.
- `wecomcli-disk`: Manages WeDrive (cloud storage/shared space) file listing, search, metadata, location, uploads, downloads, and renaming. Online document content I/O is handled by dedicated sub-guides.
- `wecomcli-media`: Downloads media files by `media_id` or uploads local files to get `media_id`. Only transfers files—does not parse content.
- `wecomcli-doc-manage`: Manages document search (including recently viewed), renaming, member permissions, and access rules.
- `wecomcli-smartpage`: Smart docs. Default for generic "document" requests; also imports .md files as docs.
- `wecomcli-doc`: Handles DOC files. Only use when users explicitly mention doc/docx/Word/online/Office docs or provide `doc.weixin.qq.com/doc/` links.
- `wecomcli-smartsheet`: Smart spreadsheet records, fields, views, charts, and styles. Default when users don't specify "online spreadsheet".
- `wecomcli-sheet`: Manages online spreadsheet cell I/O, subtables, rows/columns, styles, filters, version history; reads/analyzes/edits local Excel/CSV/TSV files. Use when users specify "online spreadsheet", "Excel spreadsheet", CSV/Excel imports, or provide `doc.weixin.qq.com/sheet/` links.
- `wecomcli-pptx`: Creates/edits online PPTs or imports local .ppt/.pptx as online docs. Use `wecomcli-media` for reading local PPT content only.

## Open Sub-Guidelines

- Sub-guides are not independent skills; do not load them with the `skill` Tool. Use fileReadTool to open `skills/<name>/SKILL.md` under this skill's directory.
- For skills mentioned by name in sub-guides (e.g., 'wecomcli-shared skills' or 'switch to wecomcli-meeting skills'), they refer to `skills/<name>/SKILL.md` and should also be opened with fileReadTool.
- The relative paths of sub-guide Mediums (e.g., `references/...`, `../wecomcli-calendar/...`) are relative to the sub-guide's own directory `skills/<name>/`.
