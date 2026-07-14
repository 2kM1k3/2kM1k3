function renderInline(text: string, key: number) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <span key={key}>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

export default function MarkdownNotes({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  function flushList(key: string) {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key} className="list-disc pl-6 space-y-1 my-2">
        {listItems.map((item, i) => (
          <li key={i}>{renderInline(item, i)}</li>
        ))}
      </ul>
    );
    listItems = [];
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    const bulletMatch = trimmed.match(/^[-*]\s+(.*)/);
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)/);

    if (bulletMatch) {
      listItems.push(bulletMatch[1]);
      return;
    }
    flushList(`list-${idx}`);

    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const className =
        level === 1
          ? "text-2xl font-semibold mt-6 mb-2"
          : level === 2
            ? "text-xl font-semibold mt-5 mb-2"
            : "text-lg font-semibold mt-4 mb-1";
      const Tag = (level === 1 ? "h2" : level === 2 ? "h3" : "h4") as
        | "h2"
        | "h3"
        | "h4";
      blocks.push(
        <Tag key={idx} className={className}>
          {renderInline(content, idx)}
        </Tag>
      );
      return;
    }

    if (trimmed === "") return;

    blocks.push(
      <p key={idx} className="my-2 leading-relaxed">
        {renderInline(trimmed, idx)}
      </p>
    );
  });
  flushList("list-end");

  return <div>{blocks}</div>;
}
