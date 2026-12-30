import { useMemo, useState } from 'react';
import { canAdd, PlayError, poemBank, poemText, POEM_MAX_WORDS, type RollRecord } from '../../play';
import { Modal } from './Modal';

interface PoemEditorProps {
  record: RollRecord;
  poem: string[];
  onChange: (poem: string[]) => void;
  onSave: (poem: string[]) => Promise<void>;
  onClose: () => void;
}

const PUNCTUATION_NAMES: Record<string, string> = { ',': 'comma', '—': 'dash', '.': 'full stop' };

/** Build a poem by tapping words. Nothing can be typed, so a poem holds only words we offer. */
export function PoemEditor({ record, poem, onChange, onSave, onClose }: PoemEditorProps) {
  const bank = useMemo(() => groupBank(record), [record]);
  const [problem, setProblem] = useState<string>();
  const [saving, setSaving] = useState(false);
  const wordCount = poem.filter((token) => !bank.punctuation.includes(token)).length;

  const save = async () => {
    setSaving(true);
    setProblem(undefined);
    try {
      await onSave(poem);
    } catch (error) {
      setProblem(
        error instanceof PlayError ? "Your poem couldn't be saved. Try again." : "This roll's poem can't be changed any more.",
      );
      setSaving(false);
    }
  };

  const wordButton = (word: string, copies = Infinity) => {
    const left = copies - poem.filter((token) => token === word).length;
    return (
      <WordButton
        key={word}
        word={word}
        left={left}
        enabled={left > 0 && canAdd(record, poem, word)}
        onAdd={() => onChange([...poem, word])}
      />
    );
  };

  return (
    <Modal title="Write a poem" onClose={onClose}>
      <div className="poem-paper">
        <p className="poem-draft" aria-live="polite" aria-atomic="true">
          {poem.length > 0 ? poemText(poem) : <span className="poem-placeholder">Tap a word to begin</span>}
        </p>
        <p className="poem-count">
          {wordCount} of {POEM_MAX_WORDS} words
        </p>
      </div>

      <div className="poem-bank">
        <WordGroup title="Little words">
          {bank.linking.map((word) => wordButton(word))}
          {bank.punctuation.map((mark) => wordButton(mark))}
        </WordGroup>
        {bank.fromRoll.length > 0 && (
          <WordGroup title="In your letters">{bank.fromRoll.map(([word, copies]) => wordButton(word, copies))}</WordGroup>
        )}
        <WordGroup title="From your badges">
          {bank.fromBadges.map(([word, copies]) => wordButton(word, copies))}
        </WordGroup>
      </div>

      <footer className="modal-foot">
        {problem && (
          <p className="problem" role="alert">
            {problem}
          </p>
        )}
        <ActionButton enabled={poem.length > 0} onClick={() => onChange(poem.slice(0, -1))}>
          Remove last
        </ActionButton>
        <ActionButton enabled={poem.length > 0} onClick={() => onChange([])}>
          Clear
        </ActionButton>
        <button type="button" className="button button-main" aria-disabled={saving} onClick={() => !saving && void save()}>
          Save
        </button>
      </footer>
    </Modal>
  );
}

function WordGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="word-buttons">{children}</div>
    </section>
  );
}

/** Stays focusable when used up, so keyboard players keep their place. */
function WordButton({ word, left, enabled, onAdd }: { word: string; left: number; enabled: boolean; onAdd: () => void }) {
  return (
    <button
      type="button"
      className="word"
      aria-label={PUNCTUATION_NAMES[word]}
      aria-disabled={!enabled}
      onClick={() => enabled && onAdd()}
    >
      {word}
      {left > 1 && left < Infinity && <small aria-hidden="true"> ×{left}</small>}
    </button>
  );
}

function ActionButton({ enabled, onClick, children }: { enabled: boolean; onClick: () => void; children: string }) {
  return (
    <button type="button" className="button button-quiet" aria-disabled={!enabled} onClick={() => enabled && onClick()}>
      {children}
    </button>
  );
}

/** The bank can repeat a word, so count the copies and show each word once. */
function groupBank(record: RollRecord) {
  const { words, linking, punctuation } = poemBank(record);
  const copies = new Map<string, number>();
  for (const word of words) {
    if (!linking.includes(word)) copies.set(word, (copies.get(word) ?? 0) + 1);
  }
  const inRoll = new Set(record.words);
  const entries = [...copies];
  return {
    fromRoll: entries.filter(([word]) => inRoll.has(word)),
    fromBadges: entries.filter(([word]) => !inRoll.has(word)),
    linking,
    punctuation,
  };
}
