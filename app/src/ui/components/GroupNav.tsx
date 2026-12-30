import { useEffect, useRef, useState } from 'react';

export interface GroupLink {
  id: string;
  name: string;
  found: number;
  total: number;
}

/** Stays in view while the collection scrolls, and marks the group being looked at. */
export function GroupNav({ groups }: { groups: readonly GroupLink[] }) {
  const bar = useRef<HTMLDivElement>(null);
  const [current, choose] = useCurrentGroup(groups);

  useEffect(() => {
    const button = bar.current?.querySelector<HTMLElement>('[aria-current]');
    // Scrolls only the bar. scrollIntoView would move the page as well.
    if (button) bar.current!.scrollLeft = button.offsetLeft - (bar.current!.clientWidth - button.offsetWidth) / 2;
  }, [current]);

  const jumpTo = (id: string) => {
    choose(id);
    const heading = document.getElementById(`group-${id}`);
    heading?.scrollIntoView();
    heading?.focus({ preventScroll: true });
  };

  return (
    <div ref={bar} className="group-nav" role="group" aria-label="Jump to a group">
      {groups.map(({ id, name, found, total }) => (
        <button key={id} type="button" aria-current={id === current || undefined} onClick={() => jumpTo(id)}>
          {name}
          <span className="visually-hidden">,</span>{' '}
          <small>
            {found}/{total}
          </small>
        </button>
      ))}
    </div>
  );
}

const JUMP_MS = 1000;

/** The group being looked at. A chosen group wins while the page scrolls to it. */
function useCurrentGroup(groups: readonly GroupLink[]): [current: string | undefined, choose: (id: string) => void] {
  const [current, setCurrent] = useState<string>();
  const jumpingUntil = useRef(0);
  const ids = groups.map(({ id }) => id).join(' ');

  useEffect(() => {
    // Watches a thin line just below the bar. Whichever group crosses it is the current one.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find(({ isIntersecting }) => isIntersecting);
        if (entry && performance.now() > jumpingUntil.current) setCurrent((entry.target as HTMLElement).dataset.group);
      },
      { rootMargin: '-20% 0% -79% 0%' },
    );
    for (const id of ids.split(' ')) {
      const section = document.querySelector(`.group[data-group="${id}"]`);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);

  const choose = (id: string) => {
    jumpingUntil.current = performance.now() + JUMP_MS;
    setCurrent(id);
  };
  return [current, choose];
}
