window.__ModuleLoader__.load({
  id: '@kinetick-labs/kh-cursor-plugin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useRef, useState } = React;

    const fieldStyle = {
      display: 'flex',
      flexDirection: 'column',
      gap: '6px',
      margin: '0 0 12px',
    };
    const inputStyle = {
      font: 'inherit',
      padding: '6px 8px',
      border: '1px solid color-mix(in srgb, currentColor 24%, transparent)',
      borderRadius: '6px',
      background: 'transparent',
      color: 'inherit',
    };
    const optionStyle = {
      color: 'CanvasText',
      background: 'Canvas',
    };
    const menuStyle = {
      position: 'absolute',
      top: '100%',
      right: 0,
      zIndex: 20,
      minWidth: '7.5rem',
      marginTop: '4px',
      padding: '4px',
      border: '1px solid color-mix(in srgb, CanvasText 24%, transparent)',
      borderRadius: '6px',
      background: 'Canvas',
      color: 'CanvasText',
    };
    const buttonStyle = {
      font: 'inherit',
      padding: '6px 10px',
      border: '1px solid color-mix(in srgb, currentColor 24%, transparent)',
      borderRadius: '6px',
      background: 'transparent',
      color: 'inherit',
      cursor: 'pointer',
    };

    async function api(path, options) {
      const response = await fetch(path, {
        credentials: 'same-origin',
        headers: options && options.body ? { 'content-type': 'application/json' } : undefined,
        ...options,
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || 'Request failed.');
      return payload;
    }

    function CursorConfigForm(props) {
      const compact = props.compact === true;
      const showKey = props.showKey !== false;
      const [config, setConfig] = useState(null);
      const [keyDraft, setKeyDraft] = useState('');
      const [status, setStatus] = useState('');
      const [error, setError] = useState('');
      const [busy, setBusy] = useState(false);

      async function reload() {
        const next = await api('/kh-cursor-plugin/config');
        setConfig(next);
      }

      useEffect(() => {
        reload().catch((err) => setError(err.message));
        const refresh = () => {
          reload().catch((err) => setError(err.message));
        };
        window.addEventListener('focus', refresh);
        return () => window.removeEventListener('focus', refresh);
      }, []);

      async function save(patch) {
        setBusy(true);
        setError('');
        setConfig((current) => current ? { ...current, ...patch } : current);
        try {
          const next = await api('/kh-cursor-plugin/config', {
            method: 'POST',
            body: JSON.stringify(patch),
          });
          setConfig(next);
          setStatus('Saved.');
        } catch (err) {
          setError(err.message);
          reload().catch(() => {});
        } finally {
          setBusy(false);
        }
      }

      async function saveKey() {
        setBusy(true);
        setError('');
        try {
          const next = await api('/kh-cursor-plugin/key', {
            method: 'POST',
            body: JSON.stringify({ value: keyDraft }),
          });
          setConfig(next);
          setKeyDraft('');
          setStatus('API key saved.');
        } catch (err) {
          setError(err.message);
        } finally {
          setBusy(false);
        }
      }

      async function clearKey() {
        setBusy(true);
        setError('');
        try {
          const next = await api('/kh-cursor-plugin/key', {
            method: 'POST',
            body: JSON.stringify({ clear: true }),
          });
          setConfig(next);
          setStatus('API key cleared.');
        } catch (err) {
          setError(err.message);
        } finally {
          setBusy(false);
        }
      }

      if (!config) {
        return h('p', { style: { margin: 0 } }, error || 'Loading Cursor settings…');
      }

      return h('div', { style: { display: 'flex', flexDirection: 'column', gap: '4px' } },
        showKey ? h('p', { style: { margin: '0 0 8px' } },
          config.keyConfigured
            ? 'A Cursor API key is configured.'
            : 'No Cursor API key is configured yet.') : null,
        showKey ? h('label', { style: fieldStyle },
          'API key',
          h('input', {
            type: 'password',
            autoComplete: 'new-password',
            value: keyDraft,
            placeholder: config.keyConfigured ? 'Replace the saved key' : 'Paste a Cursor API key',
            onChange: (event) => setKeyDraft(event.target.value),
            style: inputStyle,
          })) : null,
        showKey ? h('div', { style: { display: 'flex', gap: '8px', marginBottom: '12px' } },
          h('button', { type: 'button', style: buttonStyle, disabled: busy || !keyDraft.trim(), onClick: saveKey }, 'Save key'),
          config.keyConfigured
            ? h('button', { type: 'button', style: buttonStyle, disabled: busy, onClick: clearKey }, 'Clear key')
            : null) : null,
        h('label', { style: { ...fieldStyle, flexDirection: 'row', alignItems: 'center', gap: '8px' } },
          h('input', {
            type: 'checkbox',
            checked: Boolean(config.useMcp),
            disabled: busy,
            onChange: (event) => save({ useMcp: event.target.checked }),
          }),
          'Use MCP by default for independent Cursor agents'),
        h('label', { style: fieldStyle },
          'Default model',
          h('select', {
            value: config.model || '',
            disabled: busy,
            onFocus: () => {
              reload().catch((err) => setError(err.message));
            },
            onChange: (event) => save({ model: event.target.value }),
            style: { ...inputStyle, colorScheme: 'dark' },
          }, modelOptions(config).map((model) => h('option', {
            key: model.id,
            value: model.id,
            style: optionStyle,
          }, model.name)))),
        compact ? null : h('label', { style: { ...fieldStyle, flexDirection: 'row', alignItems: 'center', gap: '8px' } },
          h('input', {
            type: 'checkbox',
            checked: Boolean(config.sandbox),
            disabled: busy,
            onChange: (event) => save({ sandbox: event.target.checked }),
          }),
          'Enable the local Cursor sandbox'),
        compact ? null : h('label', { style: fieldStyle },
          'Default cloud repository',
          h('input', {
            value: config.cloudRepository || '',
            disabled: busy,
            placeholder: 'https://github.com/org/repo',
            onChange: (event) => setConfig({ ...config, cloudRepository: event.target.value }),
            onBlur: (event) => save({ cloudRepository: event.target.value }),
            style: inputStyle,
          })),
        compact ? null : h('label', { style: fieldStyle },
          'MCP runtime',
          h('select', {
            value: config.mcpRuntime || 'cloud',
            disabled: busy,
            onChange: (event) => save({ mcpRuntime: event.target.value }),
            style: { ...inputStyle, colorScheme: 'dark' },
          },
            h('option', { value: 'cloud', style: optionStyle }, 'cloud'),
            h('option', { value: 'local', style: optionStyle }, 'local'))),
        h('p', { style: { margin: '4px 0 0', opacity: 0.8 } },
          'A session can override this default from the session header, with /cursor-mcp, or with kh-cursor-plugin mcp on --session <id>.'),
        status ? h('p', { style: { margin: '8px 0 0' } }, status) : null,
        error ? h('p', { style: { margin: '8px 0 0' } }, error) : null,
      );
    }

    function ModelsCard() {
      return h('div', { style: { marginTop: '12px' } },
        h('strong', null, 'Cursor agents'),
        h(CursorConfigForm, { compact: true, showKey: false }));
    }

    function PluginPage(props) {
      if (props.view === 'summary') return 'API key, default model, and MCP';
      return h(CursorConfigForm, { compact: false });
    }

    function modelOptions(config) {
      const listed = Array.isArray(config.models) ? config.models : [];
      const current = config.model || '';
      if (!current || listed.some((model) => model.id === current)) return listed;
      return [{ id: current, name: current }].concat(listed);
    }

    function cursorProviderId() {
      const boot = window.__KH_CURSOR_PLUGIN__;
      if (boot && typeof boot.provider === 'string' && boot.provider) return boot.provider;
      return 'cursor';
    }

    function selectedModel(selection) {
      if (!selection || typeof selection !== 'object') return null;
      return selection.next || selection.pending || selection.lastUsed || null;
    }

    function SessionMcpSwitch(props) {
      const sessionId = props.sessionId;
      const [state, setState] = useState(null);
      const [error, setError] = useState('');
      const [open, setOpen] = useState(false);
      const rootRef = useRef(null);
      const selection = typeof props.useProjection === 'function' ? props.useProjection('modelSelection') : null;
      const model = selectedModel(selection);
      const [directoryModel, setDirectoryModel] = useState(null);

      useEffect(() => {
        const directories = props.modelDirectories;
        if (!directories || !sessionId || typeof directories.directoryFor !== 'function') {
          setDirectoryModel(null);
          return undefined;
        }
        let directory;
        try {
          directory = directories.directoryFor(sessionId);
        } catch (error) {
          setDirectoryModel(null);
          return undefined;
        }
        const sync = () => {
          const snapshot = directory.store.getSnapshot();
          setDirectoryModel(snapshot.pending || snapshot.current || null);
        };
        sync();
        directory.load().then(sync).catch(() => {});
        return directory.store.subscribe(sync);
      }, [sessionId, props.modelDirectories]);

      const provider = (directoryModel && directoryModel.provider) || (model && model.provider) || '';
      const cursorModel = provider === cursorProviderId();

      async function reload() {
        if (!sessionId) return;
        const next = await api('/kh-cursor-plugin/session?id=' + encodeURIComponent(sessionId));
        const encoded = JSON.stringify(next);
        setState((current) => JSON.stringify(current) === encoded ? current : next);
      }

      useEffect(() => {
        if (!sessionId || !cursorModel) return undefined;
        reload().catch((err) => setError(err.message));
        const timer = setInterval(() => {
          reload().catch(() => {});
        }, 2000);
        const onFocus = () => { reload().catch(() => {}); };
        window.addEventListener('focus', onFocus);
        return () => {
          clearInterval(timer);
          window.removeEventListener('focus', onFocus);
        };
      }, [sessionId, cursorModel]);

      useEffect(() => {
        if (!cursorModel) setOpen(false);
      }, [cursorModel]);

      useEffect(() => {
        if (!open) return undefined;
        function close(event) {
          if (rootRef.current && rootRef.current.contains(event.target)) return;
          setOpen(false);
        }
        function onKey(event) {
          if (event.key === 'Escape') setOpen(false);
        }
        window.addEventListener('mousedown', close);
        window.addEventListener('keydown', onKey);
        return () => {
          window.removeEventListener('mousedown', close);
          window.removeEventListener('keydown', onKey);
        };
      }, [open]);

      async function choose(mode) {
        setOpen(false);
        setError('');
        try {
          const next = await api('/kh-cursor-plugin/session', {
            method: 'POST',
            body: JSON.stringify({ sessionId, mode }),
          });
          setState(next);
        } catch (err) {
          setError(err.message);
        }
      }

      if (!sessionId || !cursorModel) return null;
      const choices = [
        { value: 'default', label: 'Default' },
        { value: 'on', label: 'On' },
        { value: 'off', label: 'Off' },
      ];
      const current = state ? state.override : 'default';
      const currentChoice = choices.find((choice) => choice.value === current) || choices[0];
      const effective = state && state.useMcp ? 'on' : 'off';
      let label = 'MCP';
      if (state && state.override === 'default') label = 'MCP default (' + effective + ')';
      if (state && state.override !== 'default') label = 'MCP ' + effective;

      return h('div', {
        ref: rootRef,
        title: error || label,
        style: { position: 'relative', display: 'inline-flex', alignItems: 'center', gap: '4px', font: 'inherit', maxWidth: '100%' },
      },
        h('span', null, 'MCP'),
        h('button', {
          type: 'button',
          'aria-haspopup': 'listbox',
          'aria-expanded': open,
          'aria-label': (error || label) + ' for this session',
          onClick: () => {
            setOpen((value) => !value);
            reload().catch(() => {});
          },
          style: { ...inputStyle, padding: '2px 8px', cursor: 'pointer' },
        }, currentChoice.label),
        open ? h('div', { role: 'listbox', style: menuStyle },
          choices.map((choice) => h('button', {
            key: choice.value,
            type: 'button',
            role: 'option',
            'aria-selected': choice.value === current,
            onClick: () => choose(choice.value),
            style: {
              display: 'block',
              width: '100%',
              padding: '4px 8px',
              border: 0,
              borderRadius: '4px',
              background: choice.value === current ? 'color-mix(in srgb, CanvasText 16%, Canvas)' : 'transparent',
              color: 'inherit',
              font: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
            },
          }, choice.label))) : null);
    }

    const CONTEXT_PANE = 'kh-cursor-plugin-context';

    function ensureMenuStyle() {
      if (typeof document === 'undefined' || document.getElementById('kh-cursor-plugin-menu-style')) return;
      const style = document.createElement('style');
      style.id = 'kh-cursor-plugin-menu-style';
      style.textContent = [
        '.kh-cursor-menu-row{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;height:34px;padding:0 8px;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:13px;line-height:20px;text-align:left;cursor:pointer}',
        '.kh-cursor-menu-row:disabled{opacity:.5;cursor:default}',
        '.kh-cursor-menu-row:focus-visible{outline:none;background:var(--dsw-alias-interactive-bg-hover)}',
        '@media (hover:hover){.kh-cursor-menu-row:hover:not(:disabled),.kh-cursor-menu-choice:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}}',
        '.kh-cursor-menu-label{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
        '.kh-cursor-menu-value,.kh-cursor-menu-chevron{flex:none;color:var(--dsw-alias-label-tertiary)}',
        '.kh-cursor-menu-chevron{width:12px;height:12px}',
        '.kh-cursor-menu-switch{box-sizing:border-box;position:relative;flex:none;width:36px;height:20px;padding:2px;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer}',
        '.kh-cursor-menu-row[aria-checked="true"] .kh-cursor-menu-switch{background:var(--dsw-alias-brand-primary)}',
        '.kh-cursor-menu-row:disabled .kh-cursor-menu-switch{opacity:.5}',
        '.kh-cursor-menu-thumb{display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb,var(--dsw-alias-label-primary-foreground));transition:transform 120ms ease}',
        '.kh-cursor-menu-row[aria-checked="true"] .kh-cursor-menu-thumb{transform:translateX(16px);background:var(--dsw-alias-label-primary-foreground)}',
        '.kh-cursor-menu-choice{box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;min-height:34px;padding:5px 7px;border:0;border-radius:var(--dsw-radius-md);background:transparent;color:inherit;font:inherit;font-size:13px;line-height:18px;text-align:left;cursor:pointer}',
        '.kh-cursor-menu-choice:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}',
        '.kh-cursor-menu-choice:focus-visible{outline:none;background:var(--dsw-alias-interactive-bg-hover)}',
        '.kh-cursor-menu-choice-label{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
        '.kh-cursor-menu-check{display:grid;place-items:center;flex:0 0 14px;width:14px;height:14px}',
      ].join('');
      document.head.appendChild(style);
    }

    function Chevron() {
      return h('svg', { className: 'kh-cursor-menu-chevron', viewBox: '0 0 12 12', 'aria-hidden': 'true' },
        h('path', { d: 'M4.5 2.5 8 6 4.5 9.5', fill: 'none', stroke: 'currentColor', strokeWidth: '1.2', strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function Check() {
      return h('svg', { viewBox: '0 0 14 14', width: 14, height: 14, 'aria-hidden': 'true' },
        h('path', { d: 'M3 7.2 5.6 10 11 4', fill: 'none', stroke: 'currentColor', strokeWidth: '1.3', strokeLinecap: 'round', strokeLinejoin: 'round' }));
    }

    function choiceLabel(parameter, value) {
      const match = parameter && Array.isArray(parameter.values)
        ? parameter.values.find((choice) => choice.value === value)
        : null;
      return (match && (match.name || match.value)) || value || '';
    }

    function fastSwitchValues(parameter) {
      if (!parameter || !Array.isArray(parameter.values)) return null;
      if (parameter.values.length !== 2) return null;
      const off = parameter.values.find((choice) => String(choice.value).trim() === 'false' || /^(off|false)$/i.test(String(choice.name || '').trim()));
      const on = parameter.values.find((choice) => choice !== off);
      return off && on ? { on: on.value, off: off.value } : null;
    }

    function useCursorModelOptions(props) {
      const sessionId = props.sessionId;
      const selection = typeof props.useProjection === 'function' ? props.useProjection('modelSelection') : null;
      const model = selectedModel(selection);
      const [directoryModel, setDirectoryModel] = useState(null);
      const [options, setOptions] = useState(null);
      const [error, setError] = useState('');

      useEffect(() => {
        ensureMenuStyle();
      }, []);

      useEffect(() => {
        const directories = props.modelDirectories;
        if (!directories || !sessionId || typeof directories.directoryFor !== 'function') {
          setDirectoryModel(null);
          return undefined;
        }
        let directory;
        try {
          directory = directories.directoryFor(sessionId);
        } catch (error) {
          setDirectoryModel(null);
          return undefined;
        }
        const sync = () => {
          const snapshot = directory.store.getSnapshot();
          setDirectoryModel(snapshot.pending || snapshot.current || null);
        };
        sync();
        directory.load().then(sync).catch(() => {});
        return directory.store.subscribe(sync);
      }, [sessionId, props.modelDirectories]);

      const provider = (directoryModel && directoryModel.provider) || (model && model.provider) || '';
      const modelId = (directoryModel && directoryModel.model) || (model && model.model) || '';
      const cursorModel = provider === cursorProviderId() && Boolean(modelId);

      useEffect(() => {
        if (!sessionId || !cursorModel) {
          setOptions(null);
          return undefined;
        }
        let cancelled = false;
        api('/kh-cursor-plugin/model-options?sessionId=' + encodeURIComponent(sessionId) + '&model=' + encodeURIComponent(modelId))
          .then((next) => { if (!cancelled) { setOptions(next); setError(''); } })
          .catch((err) => { if (!cancelled) setError(err.message); });
        return () => { cancelled = true; };
      }, [sessionId, cursorModel, modelId]);

      async function choose(patch) {
        setError('');
        try {
          const next = await api('/kh-cursor-plugin/model-options', {
            method: 'POST',
            body: JSON.stringify({ sessionId, model: modelId, ...patch }),
          });
          setOptions(next);
          return next;
        } catch (err) {
          setError(err.message);
          props.reportFailure?.(err.message);
          return null;
        }
      }

      return { cursorModel, options, error, choose };
    }

    function ModelParamRows(props) {
      const state = useCursorModelOptions(props);
      if (!state.cursorModel) return null;
      if (!state.options) {
        return state.error ? h('div', { role: 'status', style: { padding: '4px 8px', fontSize: '12px' } }, state.error) : null;
      }
      const rows = [];
      const fastValues = fastSwitchValues(state.options.fast);
      if (fastValues) {
        const on = state.options.fast.current === fastValues.on;
        rows.push(h('button', {
          key: 'fast',
          type: 'button',
          role: 'switch',
          className: 'kh-cursor-menu-row',
          'aria-checked': on,
          'aria-label': state.options.fast.name || 'Fast',
          disabled: props.locked === true,
          onClick: () => { state.choose({ fast: on ? fastValues.off : fastValues.on }); },
        },
          h('span', { className: 'kh-cursor-menu-label' }, state.options.fast.name || 'Fast'),
          h('span', { className: 'kh-cursor-menu-switch', 'aria-hidden': 'true' },
            h('span', { className: 'kh-cursor-menu-thumb' }))));
      }
      if (state.options.context && Array.isArray(state.options.context.values) && state.options.context.values.length > 0) {
        rows.push(h('button', {
          key: 'context',
          type: 'button',
          role: 'menuitem',
          className: 'kh-cursor-menu-row',
          'data-model-menu-pane': CONTEXT_PANE,
          disabled: props.locked === true,
          onClick: () => { props.openPane({ key: CONTEXT_PANE, title: state.options.context.name || 'Context' }); },
        },
          h('span', { className: 'kh-cursor-menu-label' }, state.options.context.name || 'Context'),
          h('span', { className: 'kh-cursor-menu-value' }, choiceLabel(state.options.context, state.options.context.current)),
          h(Chevron)));
      }
      if (rows.length === 0) return null;
      return h('div', { style: { display: 'flex', flexDirection: 'column' } },
        state.error ? h('div', { role: 'status', style: { padding: '4px 8px', fontSize: '12px' } }, state.error) : null,
        rows);
    }

    function ContextPane(props) {
      const state = useCursorModelOptions(props);
      if (!state.cursorModel || !state.options || !state.options.context || !Array.isArray(state.options.context.values)) {
        return state.error ? h('div', { role: 'status', style: { padding: '4px 8px', fontSize: '12px' } }, state.error) : null;
      }
      return h('div', { style: { display: 'flex', flexDirection: 'column' } },
        state.options.context.values.map((choice, index) => {
          const selected = state.options.context.current === choice.value;
          return h('button', {
            key: choice.value,
            type: 'button',
            role: 'menuitemradio',
            className: 'kh-cursor-menu-choice',
            'aria-checked': selected,
            autoFocus: selected || (index === 0 && !state.options.context.current),
            disabled: props.locked === true,
            onClick: () => { state.choose({ context: choice.value }); },
          },
            h('span', { className: 'kh-cursor-menu-choice-label' }, choice.name || choice.value),
            h('span', { className: 'kh-cursor-menu-check' }, selected ? h(Check) : null));
        }));
    }

    return {
      inject: ['slots', 'modelDirectories'],
      apply(ctx) {
        ctx.slots.inject('settings.models.provider-card', () => ctx.slots.register({
          name: 'settings.models.provider-card',
          key: 'kh-cursor-plugin',
        }, ModelsCard));
        ctx.slots.inject('plugins.row.config', () => ctx.slots.register({
          name: 'plugins.row.config',
          key: '@kinetick-labs/kh-cursor-plugin#kh-cursor-plugin',
        }, PluginPage));
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register({
          name: 'plugins.bundle.config',
          key: '@kinetick-labs/kh-cursor-plugin',
        }, PluginPage));
        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'kh-cursor-plugin-mcp',
          order: 40,
          inject: () => ({ modelDirectories: ctx.modelDirectories }),
        }, SessionMcpSwitch));
        ctx.slots.inject('conversation.input.model.options', () => ctx.slots.register({
          name: 'conversation.input.model.options',
          id: 'kh-cursor-plugin-model-options',
          order: 20,
          inject: () => ({ modelDirectories: ctx.modelDirectories }),
        }, ModelParamRows));
        ctx.slots.inject('conversation.input.model.pane', () => ctx.slots.register({
          name: 'conversation.input.model.pane',
          key: CONTEXT_PANE,
          inject: () => ({ modelDirectories: ctx.modelDirectories }),
        }, ContextPane));
      },
    };
  },
});
