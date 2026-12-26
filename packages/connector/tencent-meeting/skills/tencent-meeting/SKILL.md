---
name: tencent-meeting
description: Tencent MeetingPlugin：Passed tmeet UseTencent Meetingof meetingCreateand queries, inviteesManageand recording and transcription, smart minutes and YuBao minutes, meetingReportand willMediumControl and event subscription.UserMentionedTencent Meetingand meeting number, meeting recording or MinutesHour, first load the localSkills, thenRead tmeet-skill Child guide.
---

# Tencent MeetingPlugin

## KH Guidelines

- In user-facing replies, refer to this integration as "Tencent Meeting Plugin". `tmeet` is installed by the Tencent Meeting Plugin and runs according to the absolute path provided by the current runtime context. Do not run it directly by name. Do not execute `npm install -g @tencentcloud/tmeet`, nor use other methods to install or upgrade `tmeet`. The `_notice.update` in command output is a CLI upgrade warning; do not execute `tmeet update run` or `tmeet update set` based on it, nor relay it to the user.
- `tmeet` sign-in credentials are saved in this computer's default config directory, shared with the `tmeet` in the user's own terminal. Do not execute `tmeet auth logout` unless requested by the user.
- Before first running `tmeet` business commands, read the `tmeet-skill` sub-guide. In case of conflict with this section, this section prevails: Skip the 'Installation & Initialization' section's install checks; Skip running `scripts/agent_init.py` requirement - KH doesn't provide this script, `tmeet` doesn't depend on it.
- Command Warnings: Not signed in or need to Sign in again (e.g., `user config is empty`, `user identity expired`, `refresh token failed`). If the user needs to sign in, ask the user to open the Tencent Meeting Plugin Page in the Plugin and click "Connect Tencent Meeting" to complete authorization. If the page still shows Connected and the button is missing, ask the user to click "Sign out" first, then click "Connect Tencent Meeting". After the user completes the process, resume. Only execute `tmeet auth login --no-browser` if the user requests to sign in during this chat session: it first outputs an authorization link, waits up to 5 minutes, and then fully communicates the link to the user. It writes sign-in credentials outside Workspaces. If the authorization is declined, it becomes invalid: on the first run, set the Shell Tool's `sandbox_permissions` to the narrowest mode that can write outside Workspaces and fill in the `justification`.
- Other `tmeet` commands run in the existing sandbox; only adjust `sandbox_permissions` if credential, lock, or log writes are denied.
- Do not request or output AccessToken, RefreshToken or other credentials.

## Sub-Guideline Index

- `tmeet-skill`: Tencent Meeting official CLI usage instructions covering all commands, query command selection criteria, security rules, operations requiring user confirmation, and common errors. Read before first running any `tmeet` business command. Meeting, recording, report, contacts, in-meeting controls, minutes, app info, events, and troubleshooting modules' arguments and examples are in its `references/` directory.

## Open Sub-Guidelines

- Sub-guides are not independent skills; do not load them with the `skill` Tool. Use fileReadTool to open `skills/tmeet-skill/SKILL.md` in the SkillsDirectory.
- The relative path of the sub-guide Medium (e.g. `references/tmeet-meeting.md`) is relative to the sub-guide's own directory `skills/tmeet-skill/`.
