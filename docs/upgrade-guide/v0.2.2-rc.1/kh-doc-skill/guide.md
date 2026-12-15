---
kind: upgrade-guide
description: "Creator mode replaces its four skills with one `kh-doc` skill, and the repository documentation skill becomes `kh-doc-writing`."
---

# `kh-doc` replaces the Creator mode skills

English | [中文](guide.zh.md)

## Change

Creator mode offered four skills from `@kinetick-labs/kh-agent-preset`: `cordis-plugin-development`, `editing-cordis-compositions`, `cordis-composition-reference`, and `agent-experience`. It now offers one skill, `kh-doc`. Its former content is in files that `kh-doc` reads on demand, under `skills/kh-doc/references/` and `skills/kh-doc/templates/` of that package. The old skill names no longer appear in the skill catalog, and loading one by name fails.

In a KH source checkout, the documentation-writing skill `.agents/skills/kh-doc` is now `.agents/skills/kh-doc-writing`, named `kh-doc-writing`.

This affects Creator mode users whose prompts, saved instructions, or own skills name an old skill, and compositions or scripts that read files at the old paths.

## Migration

1. Replace each old skill name in prompts, instructions, and skills with `kh-doc`; for the source checkout documentation skill, use `kh-doc-writing`.
2. Replace file paths under `@kinetick-labs/kh-agent-preset/skills/` as follows:

   | Old path | New path |
   |---|---|
   | `cordis-plugin-development/SKILL.md` | `kh-doc/references/plugin-development.md` |
   | `cordis-plugin-development/references/<file>` | `kh-doc/references/<file>` |
   | `cordis-plugin-development/templates/<name>/` | `kh-doc/templates/<name>/` |
   | `editing-cordis-compositions/SKILL.md` | `kh-doc/references/compositions.md` |
   | `cordis-composition-reference/SKILL.md` | `kh-doc/references/composition-reference.md` |
   | `cordis-composition-reference/references/packages.md` | `kh-doc/references/packages.md` |
   | `agent-experience/SKILL.md` | `kh-doc/references/tool-design.md` |

3. A composition that sets `customSkillDirs` to the package's `skills` directory needs no change.
4. Rename or remove a skill named `kh-doc` in a project's `.kh/skills/` or `.agents/skills/`: project skills take precedence and would hide the packaged one. In a KH source checkout, update the checkout to a revision that contains this change, which renames the repository skill.
5. Start a new Creator mode session with an installation or revision that contains this change, and confirm that the skill catalog lists `kh-doc` and none of the four skills this package shipped before.
