/** Split copy into spans the scroll choreography can light up one by one.
 *  Latin text breaks on words; CJK text (no spaces) breaks after punctuation
 *  so each clause reads as a unit instead of a per-character flicker. */
export function Words({ text }: { text: string }) {
  const cjk = /[\u3400-\u9fff]/.test(text);
  const parts = cjk ? text.split(/(?<=[，。、；：！？—）」』])/) : text.split(/\s+/);
  return (
    <>
      {parts.filter(Boolean).map((part, index) => (
        <span key={index} className="copy-word">
          {part}
          {cjk ? "" : " "}
        </span>
      ))}
    </>
  );
}
