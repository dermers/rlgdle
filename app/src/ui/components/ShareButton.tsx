import { useId, useLayoutEffect, useRef, useState } from 'react';
import { shareText, type RollRecord } from '../../play';
import { shareRoll } from '../share';
import { Icon } from './Icon';
import { Modal } from './Modal';

interface ShareButtonProps {
  record: RollRecord;
  /** Whether it is the main thing to do next. */
  main: boolean;
  notify: (message: string) => void;
}

export function ShareButton({ record, main, notify }: ShareButtonProps) {
  const [manual, setManual] = useState<string>();

  const share = async () => {
    const text = shareText(record);
    const outcome = await shareRoll(text);
    if (outcome === 'copied') notify('Copied. Paste it anywhere.');
    if (outcome === 'manual') setManual(text);
  };

  return (
    <>
      <button type="button" className={`button ${main ? 'button-main' : ''}`} onClick={() => void share()}>
        <Icon name="share" />
        Share
      </button>
      {manual !== undefined && <ManualCopy text={manual} onClose={() => setManual(undefined)} />}
    </>
  );
}

function ManualCopy({ text, onClose }: { text: string; onClose: () => void }) {
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  // The dialog is already open by now, because a child's effects run first.
  useLayoutEffect(() => {
    field.current!.focus();
    field.current!.select();
  }, []);

  return (
    <Modal title="Share your roll" onClose={onClose}>
      <label htmlFor={id}>Copy this text and paste it anywhere.</label>
      <textarea id={id} ref={field} className="copy-field" readOnly rows={text.split('\n').length} value={text} />
    </Modal>
  );
}
