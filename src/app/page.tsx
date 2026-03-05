'use client';

import { useState, useCallback } from 'react';
import { Persona, PersonaResponse } from '@/types';
import { defaultPersonas } from '@/data/defaultPersonas';

// ─── Theme ────────────────────────────────────────────────────────────────────
const T = {
  red: '#D0021B', redLight: '#E8364F', redPale: '#FFF0F2',
  redBorder: '#F5C0C7', white: '#FFFFFF', offWhite: '#FAFAFA',
  surface: '#F5F5F5', border: '#E8E8E8', borderMid: '#D4D4D4',
  text: '#1A1A1A', textMid: '#444444', textSub: '#777777', textMute: '#AAAAAA',
};

const PRESET_TOPICS = [
  { topic: 'Polytechnic vs Junior College', prompt: 'Is the polytechnic pathway a better choice than Junior College for students who want real-world skills and career readiness?' },
  { topic: 'Professional Pathway Value', prompt: 'Does early industry exposure through a Professional Pathway give students a genuine advantage in today\'s job market?' },
  { topic: 'Fear of Irreversible Decisions', prompt: 'Should students at 16 or 17 feel pressured to choose an educational path that defines their entire career?' },
  { topic: 'Degree vs. Diploma', prompt: 'In Singapore today, is a university degree still necessary for a successful and stable career, or can a polytechnic diploma be equally valuable?' },
];

const EMOJI_OPTIONS = ['👤','👩','👨','👵','👴','👩‍💼','👨‍💼','👩‍🎓','🧑‍💻','🧑‍⚕️','🧑‍🎨','👷','🏃‍♀️','🧑‍🍳','🧑‍🏫'];
const COLOR_OPTIONS = ['#D0021B','#B00016','#E8364F','#C41E3A','#A8001A','#FF4D6D','#8B0000','#F04E5E','#CC2233','#E0192A'];

const POSITIONS = [
  { x: 18, y: 24 }, { x: 38, y: 16 }, { x: 62, y: 16 }, { x: 82, y: 24 },
  { x: 18, y: 76 }, { x: 38, y: 84 }, { x: 62, y: 84 }, { x: 82, y: 76 },
  { x: 50, y: 92 },
];

// ─── StanceTag ────────────────────────────────────────────────────────────────
function StanceTag({ stance }: { stance: string }) {
  const cfg = ({
    agree:    { label: 'Agrees',    bg: '#E8F5E9', color: '#2E7D32', border: '#A5D6A7' },
    neutral:  { label: 'Neutral',   bg: '#FFF8E1', color: '#F57F17', border: '#FFE082' },
    disagree: { label: 'Disagrees', bg: '#FFEBEE', color: '#C62828', border: '#EF9A9A' },
  } as Record<string, { label: string; bg: string; color: string; border: string }>)[stance]
    || { label: 'Neutral', bg: '#FFF8E1', color: '#F57F17', border: '#FFE082' };
  return (
    <span style={{ fontSize: 10, padding: '2px 9px', borderRadius: 999, background: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}`, fontWeight: 700, letterSpacing: '0.04em' }}>
      {cfg.label}
    </span>
  );
}

// ─── Avatar ───────────────────────────────────────────────────────────────────
function Avatar({ persona, isThinking, isActive, isSelected, position, onClick }: {
  persona: Persona; isThinking: boolean; isActive: boolean;
  isSelected: boolean; position: { x: number; y: number }; onClick: () => void;
}) {
  return (
    <button onClick={onClick} title={persona.name} style={{
      position: 'absolute', left: `${position.x}%`, top: `${position.y}%`,
      transform: 'translate(-50%,-50%)', display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 4, background: 'none', border: 'none',
      cursor: 'pointer', opacity: isSelected ? 1 : 0.3, transition: 'opacity 0.3s', zIndex: 2,
    }}>
      <div style={{
        width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: 22,
        border: `2.5px solid ${isSelected ? persona.color : T.border}`,
        background: isSelected ? `${persona.color}18` : T.surface,
        boxShadow: isThinking
          ? `0 0 0 4px ${persona.color}33, 0 4px 16px ${persona.color}44`
          : isActive ? `0 0 0 3px ${persona.color}22` : '0 1px 6px rgba(0,0,0,0.07)',
        animation: isThinking ? 'avatarBounce 0.7s ease-in-out infinite' : 'none',
        transition: 'all 0.3s',
      }}>{persona.emoji}</div>
      {isThinking && (
        <div style={{ display: 'flex', gap: 3 }}>
          {[0, 0.2, 0.4].map((d, i) => (
            <span key={i} style={{ width: 5, height: 5, borderRadius: '50%', background: persona.color, animation: `thinking 1.4s ${d}s infinite` }} />
          ))}
        </div>
      )}
      <span style={{
        fontSize: 9, color: isSelected ? T.textMid : T.textMute,
        background: isSelected ? 'rgba(255,255,255,0.92)' : 'transparent',
        padding: '1px 6px', borderRadius: 4, whiteSpace: 'nowrap',
        boxShadow: isSelected ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
        fontWeight: 600, transition: 'all 0.2s',
      }}>{persona.name}</span>
    </button>
  );
}

// ─── SimulationRoom ───────────────────────────────────────────────────────────
function SimulationRoom({ personas, selectedIds, results, isRunning, currentIdx, topic, onPersonaClick }: {
  personas: Persona[]; selectedIds: Set<string>; results: PersonaResponse[];
  isRunning: boolean; currentIdx: number; topic: string; onPersonaClick: (p: Persona) => void;
}) {
  const selected = personas.filter(p => selectedIds.has(p.id));
  const thinkingId = isRunning && currentIdx >= 0 ? selected[currentIdx]?.id : null;
  return (
    <div style={{
      position: 'relative', width: '100%', paddingBottom: '56.25%',
      background: 'linear-gradient(160deg, #FFFFFF 0%, #FFF5F6 50%, #FFF0F2 100%)',
      border: `1.5px solid ${T.redBorder}`, borderRadius: 20, overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: `radial-gradient(circle, ${T.redBorder} 1px, transparent 1px)`, backgroundSize: '28px 28px', opacity: 0.55 }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: `linear-gradient(90deg, transparent, ${T.red}, transparent)` }} />
      <div style={{
        position: 'absolute', top: 12, left: '50%', transform: 'translateX(-50%)',
        padding: '4px 16px', background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)',
        border: `1px solid ${T.redBorder}`, borderRadius: 999,
        fontSize: 10, color: T.red, letterSpacing: '0.14em', textTransform: 'uppercase',
        whiteSpace: 'nowrap', fontWeight: 700, zIndex: 3,
      }}>Education Forum Room</div>
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: '42%', paddingBottom: '26%',
        border: `1.5px solid ${T.redBorder}`, background: 'rgba(255,255,255,0.88)',
        borderRadius: '50%', zIndex: 1, boxShadow: `0 2px 20px ${T.redBorder}`,
      }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 5, padding: '0 18px' }}>
          {topic ? (
            <>
              <div style={{ fontSize: 9, color: T.red, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}>Discussion Topic</div>
              <p style={{ fontSize: 11, color: T.textMid, textAlign: 'center', lineHeight: 1.5, margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' as const }}>{topic}</p>
            </>
          ) : (
            <>
              <span style={{ fontSize: 26, opacity: 0.2 }}>🎓</span>
              <p style={{ fontSize: 10, color: T.textMute, textAlign: 'center', margin: 0 }}>Enter an education topic to discuss</p>
            </>
          )}
        </div>
      </div>
      {personas.map((p, i) => (
        <Avatar key={p.id} persona={p} position={POSITIONS[i % POSITIONS.length]}
          isThinking={thinkingId === p.id} isActive={results.some(r => r.personaId === p.id)}
          isSelected={selectedIds.has(p.id)} onClick={() => onPersonaClick(p)}
        />
      ))}
      {isRunning && (
        <div style={{
          position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)',
          padding: '5px 18px', background: 'rgba(208,2,27,0.07)', backdropFilter: 'blur(6px)',
          border: `1px solid ${T.redBorder}`, borderRadius: 999,
          fontSize: 11, color: T.red, fontWeight: 700, animation: 'pulse-red 1.5s infinite',
          whiteSpace: 'nowrap', zIndex: 3,
        }}>Discussion in progress…</div>
      )}
    </div>
  );
}

// ─── PersonaCard ──────────────────────────────────────────────────────────────
function PersonaCard({ persona, isSelected, onToggle, onEdit, onDelete }: {
  persona: Persona; isSelected: boolean; onToggle: () => void; onEdit: () => void; onDelete?: () => void;
}) {
  return (
    <div onClick={onToggle} className="persona-card-row" style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
      borderRadius: 10, cursor: 'pointer',
      border: `1px solid ${isSelected ? T.redBorder : T.border}`,
      background: isSelected ? T.redPale : T.white, transition: 'all 0.18s',
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
        border: `1.5px solid ${isSelected ? persona.color : T.border}`,
        background: isSelected ? `${persona.color}12` : T.surface,
      }}>{persona.emoji}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ fontSize: 13, fontWeight: 600, color: T.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{persona.name}</span>
          <span style={{ fontSize: 10, color: T.textMute }}>({persona.age})</span>
        </div>
        <p style={{ fontSize: 11, color: T.textSub, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{persona.shortDescription}</p>
      </div>
      <div className="card-actions" style={{ display: 'flex', gap: 2, opacity: 0, transition: 'opacity 0.15s', flexShrink: 0 }}>
        <button onClick={e => { e.stopPropagation(); onEdit(); }} style={{ padding: '2px 5px', borderRadius: 5, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }}>✏️</button>
        {onDelete && <button onClick={e => { e.stopPropagation(); onDelete(); }} style={{ padding: '2px 5px', borderRadius: 5, background: 'none', border: 'none', cursor: 'pointer', fontSize: 12 }}>🗑️</button>}
      </div>
      <div style={{
        width: 16, height: 16, borderRadius: 4,
        border: `1.5px solid ${isSelected ? T.red : T.borderMid}`,
        background: isSelected ? T.red : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 10, color: '#fff', flexShrink: 0, transition: 'all 0.18s',
      }}>{isSelected ? '✓' : ''}</div>
    </div>
  );
}

// ─── ResponseCard ─────────────────────────────────────────────────────────────
function ResponseCard({ result, index }: { result: PersonaResponse; index: number }) {
  return (
    <div style={{
      background: T.white, border: `1px solid ${T.border}`, borderRadius: 14, padding: 16,
      display: 'flex', flexDirection: 'column', gap: 12,
      animation: `fadeSlide 0.4s ${index * 80}ms both`,
      boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 20 }}>{result.personaEmoji}</span>
          <span style={{ fontSize: 14, fontWeight: 700, color: T.text }}>{result.personaName}</span>
        </div>
        <StanceTag stance={result.stance} />
      </div>
      <p style={{ fontSize: 13, color: T.textMid, lineHeight: 1.7, margin: 0 }}>{result.response}</p>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 10, color: T.textMute, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Engagement</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: T.red }}>{result.engagementLevel}/10</span>
        </div>
        <div style={{ height: 5, background: T.surface, borderRadius: 999, overflow: 'hidden' }}>
          <div style={{ height: '100%', borderRadius: 999, background: `linear-gradient(90deg, ${T.red}, ${T.redLight})`, width: `${result.engagementLevel * 10}%`, transition: 'width 0.6s ease' }} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, padding: '9px 11px', background: T.redPale, borderRadius: 9, border: `1px solid ${T.redBorder}` }}>
        <span style={{ fontSize: 13 }}>💡</span>
        <p style={{ fontSize: 12, color: T.textMid, lineHeight: 1.55, margin: 0 }}>{result.keyInsight}</p>
      </div>
    </div>
  );
}

// ─── PersonaModal ─────────────────────────────────────────────────────────────
function PersonaModal({ persona, isOpen, onClose, onSave }: {
  persona: Persona | null; isOpen: boolean; onClose: () => void;
  onSave: (data: Omit<Persona, 'id' | 'isDefault'>) => void;
}) {
  const [form, setForm] = useState({ emoji: '👤', name: '', age: 30, occupation: '', shortDescription: '', personality: '', values: '', background: '', color: T.red });

  const handleOpen = useCallback(() => {
    if (persona) {
      setForm({ emoji: persona.emoji, name: persona.name, age: persona.age, occupation: persona.occupation, shortDescription: persona.shortDescription, personality: persona.personality, values: persona.values, background: persona.background, color: persona.color });
    } else {
      setForm({ emoji: '👤', name: '', age: 30, occupation: '', shortDescription: '', personality: '', values: '', background: '', color: T.red });
    }
  }, [persona]);

  if (!isOpen) return null;

  const set = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));
  const canSave = form.name.trim() && form.occupation.trim();
  const iStyle: React.CSSProperties = { width: '100%', background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8, padding: '8px 12px', fontSize: 13, color: T.text, fontFamily: 'inherit', outline: 'none' };
  const lStyle: React.CSSProperties = { fontSize: 11, color: T.textSub, marginBottom: 4, display: 'block', fontWeight: 600 };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(4px)' }} />
      <div style={{
        position: 'relative', background: T.white, border: `1px solid ${T.border}`,
        borderRadius: 20, width: '100%', maxWidth: 480,
        maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14,
        boxShadow: 'rgba(208,2,27,0.1) 0px 20px 60px',
      }}>
        <div style={{ height: 4, background: T.red, borderRadius: '20px 20px 0 0' }} />
        <div style={{ padding: '0 24px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: T.text }}>{persona ? 'Edit Panelist' : 'Add New Panelist'}</h2>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: T.textSub, fontSize: 18, cursor: 'pointer' }}>✕</button>
          </div>
          <div>
            <label style={lStyle}>Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {EMOJI_OPTIONS.map(e => (
                <button key={e} onClick={() => set('emoji', e)} style={{ width: 36, height: 36, borderRadius: 8, fontSize: 17, background: form.emoji === e ? T.redPale : T.surface, border: `1.5px solid ${form.emoji === e ? T.red : 'transparent'}`, cursor: 'pointer' }}>{e}</button>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}><label style={lStyle}>Name *</label><input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. Ahmad" style={iStyle} /></div>
            <div style={{ width: 72 }}><label style={lStyle}>Age</label><input type="number" value={form.age} onChange={e => set('age', Number(e.target.value))} min={10} max={100} style={iStyle} /></div>
          </div>
          <div><label style={lStyle}>Occupation *</label><input value={form.occupation} onChange={e => set('occupation', e.target.value)} placeholder="e.g. Teacher, Student" style={iStyle} /></div>
          <div><label style={lStyle}>Brief Description</label><input value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} placeholder="e.g. Concerned about pathway choices" style={iStyle} /></div>
          <div><label style={lStyle}>Personality</label><textarea value={form.personality} onChange={e => set('personality', e.target.value)} rows={2} placeholder="e.g. Pragmatic, caring, analytical" style={{ ...iStyle, resize: 'none' }} /></div>
          <div><label style={lStyle}>Core Values</label><textarea value={form.values} onChange={e => set('values', e.target.value)} rows={2} placeholder="e.g. Equity, skill-building, stability" style={{ ...iStyle, resize: 'none' }} /></div>
          <div><label style={lStyle}>Background</label><textarea value={form.background} onChange={e => set('background', e.target.value)} rows={3} placeholder="Detailed persona background…" style={{ ...iStyle, resize: 'none' }} /></div>
          <div>
            <label style={lStyle}>Theme Colour</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {COLOR_OPTIONS.map(c => (
                <button key={c} onClick={() => set('color', c)} style={{ width: 26, height: 26, borderRadius: '50%', background: c, border: `2.5px solid ${form.color === c ? T.text : 'transparent'}`, cursor: 'pointer', transform: form.color === c ? 'scale(1.25)' : 'scale(1)', transition: 'all 0.15s' }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, paddingTop: 4 }}>
            <button onClick={onClose} style={{ flex: 1, padding: '10px 0', borderRadius: 10, border: `1px solid ${T.border}`, background: 'none', color: T.textSub, cursor: 'pointer', fontSize: 13, fontFamily: 'inherit' }}>Cancel</button>
            <button onClick={() => canSave && onSave(form as Omit<Persona, 'id' | 'isDefault'>)} disabled={!canSave} style={{ flex: 1, padding: '10px 0', borderRadius: 10, border: 'none', background: canSave ? T.red : T.surface, color: canSave ? '#fff' : T.textMute, fontWeight: 700, cursor: canSave ? 'pointer' : 'not-allowed', fontSize: 13, fontFamily: 'inherit' }}>Save</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Home() {
  const [personas, setPersonas] = useState<Persona[]>(defaultPersonas);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set(defaultPersonas.map(p => p.id)));
  const [topic, setTopic] = useState('');
  const [discussionPrompt, setDiscussionPrompt] = useState('');
  const [results, setResults] = useState<PersonaResponse[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<Persona | null>(null);

  const togglePersona = (id: string) => setSelectedIds(prev => {
    const n = new Set(prev); n.has(id) ? n.delete(id) : n.add(id); return n;
  });

  const runSimulation = useCallback(async (singlePersona: Persona | null = null) => {
    if (!topic.trim() || !discussionPrompt.trim()) return;
    const targets = singlePersona ? [singlePersona] : personas.filter(p => selectedIds.has(p.id));
    if (!targets.length) return;
    setIsRunning(true); setCurrentIdx(0); setError(null);
    const accumulatedResponses: PersonaResponse[] = [];
    if (!singlePersona) setResults([]);

    for (let i = 0; i < targets.length; i++) {
      setCurrentIdx(i);
      try {
        const res = await fetch('/api/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ persona: targets[i], topic, discussionPrompt, previousResponses: accumulatedResponses }),
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || `HTTP ${res.status}`);
        }
        const data = await res.json();
        const r: PersonaResponse = {
          personaId: targets[i].id, personaName: targets[i].name, personaEmoji: targets[i].emoji,
          stance: data.stance || 'neutral', response: data.response || '',
          engagementLevel: data.engagementLevel || 5, keyInsight: data.keyInsight || '',
          timestamp: Date.now(),
        };
        accumulatedResponses.push(r);
        setResults(prev => [...prev.filter(x => x.personaId !== targets[i].id), r]);
        if (i < targets.length - 1) await new Promise(res => setTimeout(res, 300));
      } catch (err) {
        setError(`Failed for ${targets[i].name}: ${err instanceof Error ? err.message : 'Error'}`);
      }
    }
    setIsRunning(false); setCurrentIdx(-1);
  }, [personas, selectedIds, topic, discussionPrompt]);

  const savePersona = useCallback((data: Omit<Persona, 'id' | 'isDefault'>) => {
    if (editingPersona) {
      setPersonas(prev => prev.map(p => p.id === editingPersona.id ? { ...p, ...data } : p));
    } else {
      const id = `p-custom-${Date.now()}`;
      setPersonas(prev => [...prev, { ...data, id, isDefault: false }]);
      setSelectedIds(prev => new Set([...prev, id]));
    }
    setModalOpen(false); setEditingPersona(null);
  }, [editingPersona]);

  const deletePersona = (id: string) => {
    const p = personas.find(x => x.id === id); if (p?.isDefault) return;
    setPersonas(prev => prev.filter(x => x.id !== id));
    setSelectedIds(prev => { const n = new Set(prev); n.delete(id); return n; });
  };

  const canStart = selectedIds.size > 0 && topic.trim() && discussionPrompt.trim() && !isRunning;
  const sentiment = (() => {
    if (!results.length) return null;
    const agree = results.filter(r => r.stance === 'agree').length;
    const dis = results.filter(r => r.stance === 'disagree').length;
    if (agree / results.length >= 0.6) return { label: 'Mostly in Agreement', color: '#2E7D32' };
    if (dis / results.length >= 0.6) return { label: 'Mostly Disagreeing', color: '#C62828' };
    return { label: 'Mixed Opinions', color: '#F57F17' };
  })();
  const avgEng = results.length ? (results.reduce((s, r) => s + r.engagementLevel, 0) / results.length).toFixed(1) : null;

  const inputStyle: React.CSSProperties = {
    width: '100%', background: T.surface, border: `1px solid ${T.border}`,
    borderRadius: 10, padding: '10px 14px', fontSize: 13, color: T.text,
    resize: 'none', outline: 'none', lineHeight: 1.6, fontFamily: 'inherit',
  };

  return (
    <div style={{ minHeight: '100vh', background: T.offWhite }}>
      {/* Header */}
      <header style={{ background: T.white, borderBottom: `3px solid ${T.red}`, padding: '0 24px', boxShadow: '0 2px 12px rgba(208,2,27,0.06)' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14, height: 62 }}>
          <div style={{ width: 42, height: 42, borderRadius: '50%', background: T.red, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 2px 10px ${T.red}44`, flexShrink: 0 }}>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 14, letterSpacing: '-0.5px' }}>SG</span>
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 900, letterSpacing: '0.08em', color: T.red }}>SG FORUM</h1>
            <p style={{ margin: 0, fontSize: 11, color: T.textSub }}>Education Pathways · AI Discussion Simulator</p>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 20, borderRadius: 3, overflow: 'hidden', display: 'flex', flexDirection: 'column', border: `1px solid ${T.border}`, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', flexShrink: 0 }}>
              <div style={{ flex: 1, background: T.red, display: 'flex', alignItems: 'center', paddingLeft: 4, gap: 2 }}>
                <span style={{ fontSize: 7, color: '#fff' }}>☽</span>
                <span style={{ fontSize: 5, color: '#fff', letterSpacing: 1 }}>★★★★★</span>
              </div>
              <div style={{ flex: 1, background: '#fff' }} />
            </div>
            <span style={{ fontSize: 11, color: T.textSub, fontWeight: 600, letterSpacing: '0.06em' }}>SINGAPORE</span>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{ maxWidth: 1400, margin: '0 auto', padding: 20, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {/* Left */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <SimulationRoom personas={personas} selectedIds={selectedIds} results={results}
            isRunning={isRunning} currentIdx={currentIdx} topic={topic}
            onPersonaClick={p => { if (topic.trim() && discussionPrompt.trim()) runSimulation(p); }}
          />
          {error && (
            <div style={{ padding: '10px 14px', background: '#FFEBEE', border: '1px solid #EF9A9A', borderRadius: 10, fontSize: 13, color: '#C62828' }}>⚠️ {error}</div>
          )}
          {results.length > 0 && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <h2 style={{ margin: 0, fontSize: 13, fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: T.text }}>Forum Responses</h2>
                  <span style={{ fontSize: 10, background: T.redPale, color: T.red, padding: '2px 8px', borderRadius: 999, fontWeight: 700, border: `1px solid ${T.redBorder}` }}>{results.length} panelists</span>
                </div>
                {results.length >= 2 && sentiment && (
                  <div style={{ display: 'flex', gap: 14, fontSize: 12, alignItems: 'center' }}>
                    <span style={{ color: sentiment.color, fontWeight: 600 }}>{sentiment.label}</span>
                    {avgEng && <span style={{ color: T.textSub }}>Avg Engagement: <strong style={{ color: T.red }}>{avgEng}/10</strong></span>}
                  </div>
                )}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 12 }}>
                {results.map((r, i) => <ResponseCard key={r.personaId} result={r} index={i} />)}
              </div>
            </div>
          )}
        </div>

        {/* Right: Control Panel */}
        <aside style={{ width: 340, flexShrink: 0, position: 'sticky', top: 20, alignSelf: 'flex-start' }}>
          <div style={{ background: T.white, border: `1px solid ${T.border}`, borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 20px rgba(208,2,27,0.07)' }}>
            <div style={{ height: 4, background: T.red }} />
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Panelists */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.text }}>Panelists</span>
                    <span style={{ fontSize: 10, background: T.redPale, color: T.red, padding: '2px 8px', borderRadius: 999, fontWeight: 700, border: `1px solid ${T.redBorder}` }}>{selectedIds.size}/{personas.length}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 2 }}>
                    {[['All', () => setSelectedIds(new Set(personas.map(p => p.id)))], ['None', () => setSelectedIds(new Set())]] .map(([lbl, fn]) => (
                      <button key={lbl as string} onClick={fn as () => void} style={{ fontSize: 10, padding: '2px 8px', borderRadius: 6, background: 'none', border: 'none', color: T.textSub, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600 }}>{lbl as string}</button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 300, overflowY: 'auto', paddingRight: 4 }}>
                  {personas.map(p => (
                    <PersonaCard key={p.id} persona={p} isSelected={selectedIds.has(p.id)}
                      onToggle={() => togglePersona(p.id)}
                      onEdit={() => { setEditingPersona(p); setModalOpen(true); }}
                      onDelete={!p.isDefault ? () => deletePersona(p.id) : undefined}
                    />
                  ))}
                </div>
                <button onClick={() => { setEditingPersona(null); setModalOpen(true); }} style={{
                  width: '100%', marginTop: 8, padding: '8px 0',
                  border: `1.5px dashed ${T.redBorder}`, borderRadius: 8,
                  background: 'none', color: T.red, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700,
                }}>+ Add Panelist</button>
              </div>
              <div style={{ height: 1, background: T.border }} />
              {/* Topic */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.textMid, marginBottom: 6, display: 'block' }}>Discussion Topic</label>
                <textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Polytechnic vs JC, diploma value, career pathways…" rows={3} style={inputStyle} />
              </div>
              {/* Prompt */}
              <div>
                <label style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: T.textMid, marginBottom: 6, display: 'block' }}>Discussion Prompt</label>
                <textarea value={discussionPrompt} onChange={e => setDiscussionPrompt(e.target.value)} placeholder="e.g. Is a polytechnic diploma as valuable as a degree today?" rows={2} style={inputStyle} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                  {PRESET_TOPICS.map(pt => (
                    <button key={pt.topic} onClick={() => { setTopic(pt.topic); setDiscussionPrompt(pt.prompt); }} style={{
                      fontSize: 10, padding: '4px 10px', borderRadius: 999,
                      border: `1px solid ${T.redBorder}`, background: T.redPale,
                      color: T.red, cursor: 'pointer', fontFamily: 'inherit', fontWeight: 600, transition: 'all 0.15s',
                    }}>{pt.topic}</button>
                  ))}
                </div>
              </div>
              {/* Actions */}
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => canStart && runSimulation()} disabled={!canStart} style={{
                  flex: 1, padding: '13px 0', borderRadius: 12, border: 'none',
                  background: canStart ? T.red : T.surface,
                  color: canStart ? '#fff' : T.textMute,
                  fontWeight: 800, fontSize: 13, letterSpacing: '0.05em',
                  cursor: canStart ? 'pointer' : 'not-allowed', fontFamily: 'inherit',
                  boxShadow: canStart ? `0 4px 14px ${T.red}44` : 'none',
                  transition: 'all 0.2s',
                  animation: isRunning ? 'pulse-red 1.5s infinite' : 'none',
                }}>{isRunning ? 'Discussing…' : 'Start Discussion'}</button>
                <button onClick={() => setResults([])} style={{
                  padding: '13px 14px', borderRadius: 12, border: `1px solid ${T.border}`,
                  background: T.white, color: T.textSub, cursor: 'pointer', fontSize: 16,
                }} title="Clear results">🗑️</button>
              </div>
              <p style={{ fontSize: 11, color: T.textMute, textAlign: 'center', margin: 0 }}>
                Click any avatar to hear from that panelist individually
              </p>
            </div>
          </div>
        </aside>
      </main>

      <PersonaModal
        persona={editingPersona} isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingPersona(null); }}
        onSave={savePersona}
      />
    </div>
  );
}
