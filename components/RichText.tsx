import type { ReactNode } from 'react';

/* A deliberately small format: headings, lists, bold, italic and links. Text is never treated as HTML. */
const INLINE = /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|\[[^\]\n]+\]\([^)\s]+\))/g;
const SAFE_LINK = /^(https:\/\/|mailto:|tel:|\/(?!\/))/i;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith('**')) return <strong key={index}>{inline(part.slice(2, -2))}</strong>;
    if (part.startsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
    const [, label, href] = part.match(/^\[([^\]]+)\]\((.+)\)$/)!;
    if (!SAFE_LINK.test(href)) return label;
    return <a key={index} href={href} {...(href.startsWith('https') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{label}</a>;
  });
}

export default function RichText({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (list.length) blocks.push(<ul key={blocks.length}>{list.map((item, i) => <li key={i}>{inline(item)}</li>)}</ul>);
    if (paragraph.length) blocks.push(<p key={blocks.length}>{paragraph.map((line, i) => <span key={i}>{i > 0 && <br />}{inline(line)}</span>)}</p>);
    list = [];
    paragraph = [];
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const heading = line.match(/^(#{2,3})\s+(.*)$/);
    if (!line) flush();
    else if (heading) {
      flush();
      const Tag = heading[1] === '##' ? 'h2' : 'h3';
      blocks.push(<Tag key={blocks.length}>{inline(heading[2])}</Tag>);
    } else if (line.startsWith('- ')) {
      if (paragraph.length) flush();
      list.push(line.slice(2));
    } else {
      if (list.length) flush();
      paragraph.push(line);
    }
  }
  flush();
  return <>{blocks}</>;
}
