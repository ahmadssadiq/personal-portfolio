import katex from 'katex';

// Equations are rendered to HTML on the server, so the page needs no KaTeX script in the browser.
function render(tex: string, displayMode: boolean) {
  return katex.renderToString(tex, { throwOnError: false, displayMode });
}

/** Inline math, e.g. <M>{String.raw`\hat{x}`}</M> */
export function M({ children }: { children: string }) {
  return <span className="m" dangerouslySetInnerHTML={{ __html: render(children, false) }} />;
}

/** A numbered display equation. */
export function Eq({ tex, n }: { tex: string; n: number }) {
  return (
    <div className="eqrow">
      <span className="eq" dangerouslySetInnerHTML={{ __html: render(tex, true) }} />
      <span className="eqn">({n})</span>
    </div>
  );
}
