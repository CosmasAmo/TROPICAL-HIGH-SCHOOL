import { cn } from '../../lib/utils';

function isListBlock(lines) {
  return lines.length > 0 && lines.every((line) => /^[-•*]\s+/.test(line));
}

export default function RichText({ text, className }) {
  if (!text) return null;
  const blocks = String(text)
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((block) => block.split('\n').map((line) => line.trim()).filter(Boolean))
    .filter((lines) => lines.length > 0);

  return (
    <div className={cn('prose-school', className)}>
      {blocks.map((lines, index) => {
        if (isListBlock(lines)) {
          return (
            <ul key={index}>
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>{line.replace(/^[-•*]\s+/, '')}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={index}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {line}
                {lineIndex < lines.length - 1 ? <br /> : null}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
