import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  canAdd,
  dealHand,
  HAND_SIZE,
  PlayError,
  DayOverError,
  poemBank,
  poemText,
  POEM_MAX_WORDS,
  removeAt,
  shuffledBadgeWords,
  type RollRecord,
} from '../../play';
import { dropDraft, keepDraft, keptDraft } from '../state/poemDraft';
import { Modal } from './Modal';

interface PoemEditorProps {
  record: RollRecord;
  poem: string[];
  onChange: (poem: string[]) => void;
  onSave: (poem: string[]) => Promise<void>;
  onClose: () => void;
}

const PUNCTUATION_NAMES: Record<string, string> = { ',': 'comma', '—': 'dash', '.': 'period' };

function problemWith(error: unknown): string {
  if (error instanceof DayOverError) return 'It’s a new day, so this poem can’t be changed.';
  if (error instanceof PlayError && error.code === 'offline') {
    return 'Can’t save right now. Check your connection and try again.';
  }
  return 'Your poem couldn’t be saved. Try again.';
}

/** Build a poem by tapping words. Nothing can be typed, so a poem holds only words we offer. */
export function PoemEditor({ record, poem, onChange, onSave, onClose }: PoemEditorProps) {
  const { linking, punctuation } = useMemo(() => poemBank(record), [record]);
  const inLetters = record.words.filter((word) => !linking.includes(word));
  const [problem, setProblem] = useState<string>();
  const [saving, setSaving] = useState(false);
  const wordCount = poem.filter((token) => !punctuation.includes(token)).length;

  // Saving waits for the host, so hold the poem still until it is done.
  const change = (next: string[]) => {
    if (saving) return;
    keepDraft(record.day, next);
    onChange(next);
  };

  // Pick up where the player left off before visiting another page.
  useLayoutEffect(() => {
    const draft = keptDraft(record.day);
    if (draft && poem === record.poem) onChange(draft);
  }, []);

  const save = async () => {
    setSaving(true);
    setProblem(undefined);
    try {
      await onSave(poem);
      dropDraft();
    } catch (error) {
      setProblem(problemWith(error));
      setSaving(false);
    }
  };

  const wordButton = (word: string) => (
    <WordButton key={word} word={word} enabled={!saving && canAdd(record, poem, word)} onAdd={() => change([...poem, word])} />
  );

  return (
    <Modal title="Write a poem" onClose={() => !saving && onClose()}>
      <div className="poem-paper">
        <Draft poem={poem} onRemove={(index) => change(removeAt(poem, index))} />
        <p className="poem-count">
          <span>
            {wordCount} of {POEM_MAX_WORDS} words
          </span>
          {poem.length > 0 && <span>Tap a word to take it back.</span>}
        </p>
      </div>

      <div className="poem-bank">
        {inLetters.length > 0 && <WordGroup title="In your letters">{inLetters.map(wordButton)}</WordGroup>}
        <BadgeWords record={record} wordButton={wordButton} />
        <WordGroup title="Little words">{[...linking, ...punctuation].map(wordButton)}</WordGroup>
      </div>

      <footer className="modal-foot">
        {problem && (
          <p className="problem" role="alert">
            {problem}
          </p>
        )}
        <ActionButton enabled={poem.length > 0} onClick={() => change(removeAt(poem, poem.length - 1))}>
          Remove last
        </ActionButton>
        <ActionButton enabled={poem.length > 0} onClick={() => change([])}>
          Clear
        </ActionButton>
        <button type="button" className="button button-main" aria-disabled={saving} onClick={() => !saving && void save()}>
          {saving ? 'Saving' : 'Save'}
        </button>
      </footer>
    </Modal>
  );
}

/** The poem so far. Each word can be tapped to take it back. */
function Draft({ poem, onRemove }: { poem: string[]; onRemove: (index: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const removed = useRef<number>(undefined);

  // The pressed word has gone, so move focus to the one now in its place, or the last one.
  useLayoutEffect(() => {
    if (removed.current === undefined) return;
    const words = box.current!.querySelectorAll('button');
    (words[Math.min(removed.current, words.length - 1)] ?? box.current!).focus();
    removed.current = undefined;
  }, [poem]);

  return (
    <div ref={box} className="poem-draft" role="group" aria-label="Your poem" tabIndex={-1}>
      {poem.length === 0 && <p className="poem-placeholder">Tap a word to begin</p>}
      {poem.map((token, i) => (
        <button
          key={i}
          type="button"
          className="word"
          aria-label={`Remove ${PUNCTUATION_NAMES[token] ?? token}`}
          onClick={() => {
            removed.current = i;
            onRemove(i);
          }}
        >
          {token}
        </button>
      ))}
      <p className="visually-hidden" aria-live="polite" aria-atomic="true">
        {poem.length > 0 ? poemText(poem) : 'No words yet'}
      </p>
    </div>
  );
}

/** A dealt hand of words, because all of them at once is a lot to read. */
function BadgeWords({ record, wordButton }: { record: RollRecord; wordButton: (word: string) => ReactNode }) {
  const words = useMemo(() => shuffledBadgeWords(record), [record]);
  const [turn, setTurn] = useState(0);
  const [all, setAll] = useState(false);
  if (words.length === 0) return null;
  return (
    <WordGroup
      title="From your badges"
      actions={
        words.length > HAND_SIZE && (
          <>
            {!all && (
              <button type="button" className="button button-quiet" onClick={() => setTurn(turn + 1)}>
                New words
              </button>
            )}
            <button type="button" className="button button-quiet" onClick={() => setAll(!all)}>
              {all ? 'Show fewer' : 'Show all'}
            </button>
          </>
        )
      }
    >
      {(all ? words : dealHand(words, turn)).map(wordButton)}
    </WordGroup>
  );
}

function WordGroup({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="word-buttons">{children}</div>
      {actions && <div className="word-actions">{actions}</div>}
    </section>
  );
}

/** Stays focusable when used up, so keyboard players keep their place. */
function WordButton({ word, enabled, onAdd }: { word: string; enabled: boolean; onAdd: () => void }) {
  return (
    <button
      type="button"
      className="word"
      aria-label={PUNCTUATION_NAMES[word]}
      aria-disabled={!enabled}
      onClick={() => enabled && onAdd()}
    >
      {word}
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
