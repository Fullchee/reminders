import Markdown from "react-markdown";

export function Notes({ markdown }: { markdown: string }) {
  return (
    <div className="prose max-w-none wrap-anywhere prose-neutral dark:prose-invert">
      <Markdown>{markdown}</Markdown>
    </div>
  );
}
