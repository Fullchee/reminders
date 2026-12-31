import { useId, useRef } from "react";
import type { KeyboardEvent } from "react";
import { Button } from "#web/button.tsx";

type KeywordFieldProps = {
  keywords: string[];
  /** The keyword that the owner is typing. */
  text: string;
  existingKeywords: string[];
  onChange: (changes: { keywords?: string[]; newKeyword?: string }) => void;
};

/** Returns the keywords with the typed one added; an existing keyword keeps its first letter as it is. */
export function withTypedKeyword(keywords: string[], text: string, existingKeywords: string[]) {
  const typed = text.trim();
  const keyword = existingKeywords.includes(typed) ? typed : typed.charAt(0).toUpperCase() + typed.slice(1);

  return keyword === "" || keywords.includes(keyword) ? keywords : [...keywords, keyword];
}

export function KeywordField({ keywords, text, existingKeywords, onChange }: KeywordFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);

  const addTypedKeyword = () =>
    onChange({ keywords: withTypedKeyword(keywords, text, existingKeywords), newKeyword: "" });

  function addOnEnter(event: KeyboardEvent) {
    if (event.key !== "Enter" || text.trim() === "") return;

    // Enter would also submit the form.
    event.preventDefault();
    addTypedKeyword();
  }

  function remove(removed: string) {
    onChange({ keywords: keywords.filter((keyword) => keyword !== removed) });
    // The focused button disappears with its keyword.
    input.current?.focus();
  }

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block font-semibold">
        Add a keyword
      </label>
      <div className="flex gap-2">
        <input
          ref={input}
          id={id}
          className="min-h-11 w-full rounded-md border border-neutral-500 px-3"
          list={`${id}-existing`}
          autoComplete="off"
          value={text}
          onChange={(event) => onChange({ newKeyword: event.target.value })}
          onKeyDown={addOnEnter}
        />
        <Button aria-label="Add keyword" onClick={addTypedKeyword}>
          Add
        </Button>
      </div>
      <datalist id={`${id}-existing`}>
        {existingKeywords
          .filter((keyword) => !keywords.includes(keyword))
          .map((keyword) => (
            <option key={keyword}>{keyword}</option>
          ))}
      </datalist>
      {keywords.length > 0 && (
        <ul aria-label="Keywords to save" className="flex flex-wrap gap-2 text-sm">
          {keywords.map((keyword) => (
            <li key={keyword} className="flex items-center rounded-full bg-neutral-200 pl-3 dark:bg-neutral-800">
              <span className="wrap-anywhere">{keyword}</span>
              <button
                type="button"
                aria-label={`Remove ${keyword}`}
                className="min-h-9 min-w-9 cursor-pointer rounded-full hover:bg-neutral-300 dark:hover:bg-neutral-700"
                onClick={() => remove(keyword)}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
