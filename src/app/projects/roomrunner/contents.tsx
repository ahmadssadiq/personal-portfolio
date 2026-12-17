'use client';

import { useEffect, useState } from 'react';

export const SECTIONS: { id: string; label: string }[] = [
  { id: 'abstract', label: 'Abstract' },
  { id: 'intro', label: '1 Introduction' },
  { id: 'setup', label: '2 Setup and data' },
  { id: 'system', label: '3 System' },
  { id: 'planning', label: '4 Task planning' },
  { id: 'navigation', label: '5 Navigation' },
  { id: 'localization', label: '6 Localization' },
  { id: 'grasping', label: '7 Grasping' },
  { id: 'missions', label: '8 Full missions' },
  { id: 'conclusion', label: '9 Conclusion' },
  { id: 'references', label: 'References' },
  { id: 'appendix', label: 'Appendix' },
];

const SLIDES = '/projects/roomrunner/files/RoomRunner_final_presentation.pptx';
const VIDEO = 'https://www.youtube.com/watch?v=vjnHei0c3FM';

/** The page's contents, with the section in view marked (as on the original project site). */
export function Contents({ withName = false }: { withName?: boolean }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: '-20% 0px -70% 0px' }
    );
    SECTIONS.forEach(({ id }) => {
      const s = document.getElementById(id);
      if (s) spy.observe(s);
    });
    return () => spy.disconnect();
  }, []);

  return (
    <div>
      {withName && <p className="toc-name">RoomRunner</p>}
      <nav className="toc" aria-label="Contents">
        {SECTIONS.map(({ id, label }) => (
          <a key={id} href={`#${id}`} className={active === id ? 'on' : undefined}>
            {label}
          </a>
        ))}
      </nav>
      {withName && (
        <div className="side-foot">
          <a href={SLIDES}>Slides</a>
          <a href={VIDEO} target="_blank" rel="noopener noreferrer">Video</a>
        </div>
      )}
    </div>
  );
}
