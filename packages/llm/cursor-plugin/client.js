window.__ModuleLoader__.load({
  id: '@kinetick-labs/kh-cursor-plugin',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useState } = React;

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
          h('input', {
            value: config.model || '',
            disabled: busy,
            onChange: (event) => setConfig({ ...config, model: event.target.value }),
            onBlur: (event) => save({ model: event.target.value }),
            style: inputStyle,
          })),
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
            style: inputStyle,
          },
            h('option', { value: 'cloud' }, 'cloud'),
            h('option', { value: 'local' }, 'local'))),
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

    function SessionMcpSwitch(props) {
      const sessionId = props.sessionId;
      const [state, setState] = useState(null);
      const [error, setError] = useState('');

      async function reload() {
        if (!sessionId) return;
        const next = await api('/kh-cursor-plugin/session?id=' + encodeURIComponent(sessionId));
        setState(next);
      }

      useEffect(() => {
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
      }, [sessionId]);

      async function choose(mode) {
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

      if (!sessionId) return null;
      const effective = state ? (state.useMcp ? 'on' : 'off') : '';
      const label = !state
        ? 'MCP'
        : state.override === 'default'
          ? 'MCP default (' + effective + ')'
          : 'MCP ' + effective;

      return h('label', {
        title: error || label,
        style: { display: 'inline-flex', alignItems: 'center', gap: '4px', font: 'inherit', maxWidth: '100%' },
      },
        h('span', null, 'MCP'),
        h('select', {
          value: state ? state.override : 'default',
          onChange: (event) => choose(event.target.value),
          onFocus: () => { reload().catch(() => {}); },
          style: { ...inputStyle, padding: '2px 4px', maxWidth: '6.5rem' },
          'aria-label': error || label + ' for this session',
        },
          h('option', { value: 'default' }, 'Default'),
          h('option', { value: 'on' }, 'On'),
          h('option', { value: 'off' }, 'Off')));
    }

    return {
      inject: ['slots'],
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
        }, SessionMcpSwitch));
      },
    };
  },
});
