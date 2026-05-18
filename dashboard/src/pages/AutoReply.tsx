import { useEffect, useMemo, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useRole } from '../hooks/useRole';
import { useSessionsQuery, useAutoReplyConfigQuery, useUpsertAutoReplyConfigMutation } from '../hooks/queries';
import { PageHeader } from '../components/PageHeader';
import { useToast } from '../components/Toast';
import type { AutoReplyConfig } from '../services/api';
import './AutoReply.css';

const types: Array<AutoReplyConfig['type']> = ['text', 'image', 'document'];

export function AutoReply() {
  useDocumentTitle('Auto Reply');
  const toast = useToast();
  const { canWrite } = useRole();

  const { data: sessions = [], isLoading: loadingSessions } = useSessionsQuery();
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    if (!sessionId && sessions.length > 0) {
      setSessionId(sessions[0].id);
    }
  }, [sessionId, sessions]);

  const { data: config, isLoading: loadingConfig } = useAutoReplyConfigQuery(sessionId);
  const upsertMutation = useUpsertAutoReplyConfigMutation();

  const initial = useMemo(() => {
    const defaults: AutoReplyConfig = {
      sessionId,
      enabled: false,
      ignoreGroups: true,
      cooldownSeconds: 30,
      matchRegex: null,
      type: 'text',
      text: null,
      mediaUrl: null,
      mimetype: null,
      filename: null,
      caption: null,
    };

    return config ?? defaults;
  }, [config, sessionId]);

  const [enabled, setEnabled] = useState(false);
  const [ignoreGroups, setIgnoreGroups] = useState(true);
  const [cooldownSeconds, setCooldownSeconds] = useState(30);
  const [matchRegex, setMatchRegex] = useState('');
  const [type, setType] = useState<AutoReplyConfig['type']>('text');
  const [text, setText] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [filename, setFilename] = useState('');
  const [caption, setCaption] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    setEnabled(Boolean(initial.enabled));
    setIgnoreGroups(initial.ignoreGroups ?? true);
    setCooldownSeconds(typeof initial.cooldownSeconds === 'number' ? initial.cooldownSeconds : 30);
    setMatchRegex(initial.matchRegex || '');
    setType(initial.type);
    setText(initial.text || '');
    setMediaUrl(initial.mediaUrl || '');
    setFilename(initial.filename || '');
    setCaption(initial.caption || '');
  }, [initial, sessionId]);

  const handleSave = async () => {
    if (!sessionId) return;
    try {
      await upsertMutation.mutateAsync({
        sessionId,
        data: {
          enabled,
          ignoreGroups,
          cooldownSeconds,
          matchRegex: matchRegex.trim() || null,
          type,
          text: text.trim() || null,
          mediaUrl: mediaUrl.trim() || null,
          filename: filename.trim() || null,
          caption: caption.trim() || null,
        } as Omit<AutoReplyConfig, 'sessionId'>,
      });
      toast.success('Saved', 'Auto-reply configuration updated');
    } catch (e) {
      toast.error('Save failed', e instanceof Error ? e.message : 'Unknown error');
    }
  };

  const disableSave = !canWrite || upsertMutation.isPending || !sessionId;

  if (loadingSessions) {
    return (
      <div className="auto-reply-page auto-reply-loading">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="auto-reply-page">
      <PageHeader title="Auto Reply" subtitle="Configure automatic responses per session" />

      <div className="auto-reply-card">
        <div className="auto-reply-grid">
          <div className="form-group">
            <label>Session</label>
            <select value={sessionId} onChange={e => setSessionId(e.target.value)}>
              {sessions.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.status})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group inline">
            <label>Enabled</label>
            <input type="checkbox" checked={enabled} onChange={e => setEnabled(e.target.checked)} />
          </div>

          <div className="form-group inline">
            <label>Ignore groups</label>
            <input type="checkbox" checked={ignoreGroups} onChange={e => setIgnoreGroups(e.target.checked)} />
          </div>

          <div className="form-group">
            <label>Cooldown (seconds)</label>
            <input
              type="number"
              min={0}
              value={cooldownSeconds}
              onChange={e => setCooldownSeconds(parseInt(e.target.value || '0', 10))}
            />
          </div>

          <div className="form-group full">
            <label>Match regex (optional)</label>
            <input
              type="text"
              value={matchRegex}
              onChange={e => setMatchRegex(e.target.value)}
              placeholder="hola|buenas|precio"
            />
          </div>
        </div>

        <div className="type-toggle">
          {types.map(tpe => (
            <button
              key={tpe}
              className={type === tpe ? 'active' : ''}
              onClick={() => setType(tpe)}
              disabled={!canWrite}
            >
              {tpe}
            </button>
          ))}
        </div>

        {loadingConfig ? (
          <div className="auto-reply-loading-inline">
            <Loader2 className="animate-spin" size={18} />
          </div>
        ) : (
          <>
            {type === 'text' && (
              <div className="form-group">
                <label>Text</label>
                <textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder="Your reply..." />
              </div>
            )}

            {type !== 'text' && (
              <>
                <div className="form-group">
                  <label>Media URL</label>
                  <input
                    type="text"
                    value={mediaUrl}
                    onChange={e => setMediaUrl(e.target.value)}
                    placeholder="https://example.com/file.jpg"
                  />
                </div>
                {type === 'image' && (
                  <div className="form-group">
                    <label>Caption (optional)</label>
                    <input type="text" value={caption} onChange={e => setCaption(e.target.value)} />
                  </div>
                )}
                {type === 'document' && (
                  <div className="form-group">
                    <label>Filename (optional)</label>
                    <input type="text" value={filename} onChange={e => setFilename(e.target.value)} />
                  </div>
                )}
              </>
            )}
          </>
        )}

        <button className="save-btn" onClick={handleSave} disabled={disableSave}>
          {upsertMutation.isPending ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
          {upsertMutation.isPending ? 'Saving...' : canWrite ? 'Save' : 'View only'}
        </button>
      </div>
    </div>
  );
}
