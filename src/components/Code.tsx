import type { ReactNode } from 'react';

const TOKENS =
  /(\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|(?<![:\w"'])\/\/[^\n]*|^\s*#\s[^\n]*|(?<=\s)#\s[^\n]*|--\s[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(const|let|var|function|return|if|else|for|of|in|new|class|extends|static|async|await|try|catch|finally|throw|typeof|import|export|default|from|interface|type|SELECT|FROM|WHERE|JOIN|LEFT|INNER|ON|GROUP|BY|HAVING|ORDER|LIMIT|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|PRIMARY|FOREIGN|KEY|REFERENCES|NOT|NULL|AND|OR|AS|IS|DESC|ASC|START|TRANSACTION|COMMIT|WITH|OVER|PARTITION|CASE|WHEN|THEN|ELSE|END|WORKDIR|COPY|RUN|CMD|ENTRYPOINT|USER|ADD)\b|\b(\d[\d_.]*)\b/gm;

function highlight(code: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(TOKENS)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : 'n';
    out.push(<span key={at} className={cls}>{m[0]}</span>);
    last = at + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}

export function Code({ children, label = 'Пример кода' }: { children: string; label?: string }) {
  return (
    <pre tabIndex={0} aria-label={label} className="code overflow-x-auto rounded-xl border border-line p-4 font-mono text-[13px] leading-relaxed">
      <code>{highlight(children)}</code>
    </pre>
  );
}
