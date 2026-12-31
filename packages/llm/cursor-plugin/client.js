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

    function ModelParamRows(props) {
      const sessionId = props.sessionId;
      const selection = typeof props.useProjection === 'function' ? props.useProjection('modelSelection') : null;
      const model = selectedModel(selection);
      const [directoryModel, setDirectoryModel] = useState(null);
      const [options, setOptions] = useState(null);
      const [error, setError] = useState('');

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
          .then((next) => { if (!cancelled) setOptions(next); })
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
        } catch (err) {
          setError(err.message);
          props.reportFailure?.(err.message);
        }
      }

      if (!cursorModel) return null;
      if (!options) {
        return error ? h('div', { role: 'status', style: { padding: '4px 8px', fontSize: '12px' } }, error) : null;
      }
      const rows = [];
      if (options.context && Array.isArray(options.context.values)) {
        rows.push(h('div', { key: 'context', style: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '4px 0' } },
          h('div', { style: { padding: '0 8px', fontSize: '12px', opacity: 0.72 } }, options.context.name || 'Context'),
          options.context.values.map((choice) => h('button', {
            key: choice.value,
            type: 'button',
            role: 'menuitemradio',
            'aria-checked': options.context.current === choice.value,
            disabled: props.locked === true,
            onClick: () => { choose({ context: choice.value }); },
            style: {
              display: 'block',
              width: '100%',
              padding: '6px 8px',
              border: 0,
              borderRadius: '6px',
              background: options.context.current === choice.value ? 'color-mix(in srgb, currentColor 12%, transparent)' : 'transparent',
              color: 'inherit',
              font: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
            },
          }, choice.name || choice.value))));
      }
      if (options.fast && Array.isArray(options.fast.values)) {
        rows.push(h('div', { key: 'fast', style: { display: 'flex', flexDirection: 'column', gap: '2px', padding: '4px 0' } },
          h('div', { style: { padding: '0 8px', fontSize: '12px', opacity: 0.72 } }, options.fast.name || 'Fast'),
          options.fast.values.map((choice) => h('button', {
            key: choice.value,
            type: 'button',
            role: 'menuitemradio',
            'aria-checked': options.fast.current === choice.value,
            disabled: props.locked === true,
            onClick: () => { choose({ fast: choice.value }); },
            style: {
              display: 'block',
              width: '100%',
              padding: '6px 8px',
              border: 0,
              borderRadius: '6px',
              background: options.fast.current === choice.value ? 'color-mix(in srgb, currentColor 12%, transparent)' : 'transparent',
              color: 'inherit',
              font: 'inherit',
              textAlign: 'left',
              cursor: 'pointer',
            },
          }, choice.name || choice.value))));
      }
      if (rows.length === 0) return null;
      return h('div', { style: { display: 'flex', flexDirection: 'column' } },
        error ? h('div', { role: 'status', style: { padding: '4px 8px', fontSize: '12px' } }, error) : null,
        rows);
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
      },
    };
  },
});
