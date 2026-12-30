---
kind: upgrade-guide
description: "The shipped composition no longer mounts the first-party Kinetick Account and Kinetick API model routes, and the Models settings plugin takes no configuration."
---

# First-party model routes unmounted and onboarding switch removed

## Change

The `kh-base` bundle mounted two first-party model routes: `llm-deepseek` (`@kinetick-labs/kh-llm-deepseek-api-key`, provider id `deepseek-official`, displayed as "Kinetick API") and `llm-deepseek-account` (`@kinetick-labs/kh-llm-deepseek-account`, provider id `deepseek-account`, displayed as "Kinetick Account"). The shipped profiles no longer mount either route, and the model picker no longer orders or renames those provider groups: groups render in directory order. The first-run API-key onboarding dialog is removed, and the `ui-settings-models` plugin Config takes no fields: the `credentialOnboarding` switch is gone.

Profiles that relied on the default-mounted routes for their models are affected, and so are overlays that set `credentialOnboarding`. The route packages themselves remain installable, and the web search, speech recognition, and chat import services keep their own mounting.

## Migration

1. If a profile still expects the routes, mount them in its `cordis.patch.yml`:

   ```yaml
   - id: llm-deepseek
     name: '@kinetick-labs/kh-llm-deepseek-api-key'
   - id: llm-deepseek-account
     name: '@kinetick-labs/kh-llm-deepseek-account'
   ```

2. Remove every `credentialOnboarding` key from entries targeting `ui-settings-models` (for example a patch `config: { credentialOnboarding: false }`); the schema now rejects unknown fields.
3. API keys previously stored for these routes remain in `$KH_HOME/.credentials.yaml` and apply again as soon as the routes are mounted.
4. Confirm the migration: `kh --profile <name> --dump-config` composes without a validation error.
