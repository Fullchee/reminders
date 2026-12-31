import { useMutation, useQuery } from "@tanstack/react-query";
import type { UseMutationOptions } from "@tanstack/react-query";
import { Link as RouterLink } from "@tanstack/react-router";
import { useId, useState } from "react";
import type { ComponentProps, SyntheticEvent } from "react";
import type { Link } from "#core/link.ts";
import { Button } from "#web/button.tsx";
import { KeywordField, withTypedKeyword } from "#web/keyword-field.tsx";
import { UrlExistsError, keywordsQuery, linkTitle } from "#web/links.ts";
import type { LinkFields } from "#web/links.ts";
import { Notes } from "#web/notes.tsx";

/** The text of each field; the start time can be empty. */
type SavedFields = { title: string; url: string; startTime: string; keywords: string[]; notes: string };
type Fields = SavedFields & { newKeyword: string };

type LinkFormProps = {
  label: string;
  saved: SavedFields;
  isUrlRequired: boolean;
  mutation: UseMutationOptions<Link, Error, LinkFields>;
  onSaved?: (link: Link) => void;
};

/** Returns the edits that the owner made after the submitted ones. */
function editsSince(edits: Partial<Fields>, submitted: Record<string, unknown>): Partial<Fields> {
  return Object.fromEntries(Object.entries(edits).filter(([name, value]) => submitted[name] !== value));
}

export function LinkForm({ label, saved, isUrlRequired, mutation, onSaved }: LinkFormProps) {
  // Only the edits are kept here, so every other field follows the saved link.
  const [edits, setEdits] = useState<Partial<Fields>>({});
  const fields: Fields = { newKeyword: "", ...saved, ...edits };
  const keywords = useQuery(keywordsQuery);
  const existingKeywords = keywords.data ?? [];
  const save = useMutation({
    ...mutation,
    onSuccess: (_link, _fields, _result, { client }) =>
      // A later save can suggest the keywords of this one.
      void client.invalidateQueries({ queryKey: keywordsQuery.queryKey }),
  });

  const edit = (changes: Partial<Fields>) => setEdits((earlier) => ({ ...earlier, ...changes }));

  function submit(event: SyntheticEvent) {
    event.preventDefault();

    if (save.isPending) return;

    const submitted: Fields = {
      ...fields,
      keywords: withTypedKeyword(fields.keywords, fields.newKeyword, existingKeywords),
      newKeyword: "",
    };
    // The typed keyword joins the list now, so a change to the list during the save keeps it.
    edit({ keywords: submitted.keywords, newKeyword: "" });

    save.mutate(
      {
        title: fields.title,
        url: fields.url || null,
        startTime: fields.startTime === "" ? null : Number(fields.startTime),
        keywords: submitted.keywords,
        notes: fields.notes,
      },
      {
        onSuccess: (link) => {
          setEdits((current) => editsSince(current, submitted));
          onSaved?.(link);
        },
      },
    );
  }

  return (
    <form aria-label={label} className="space-y-4" onSubmit={submit}>
      <TextField label="Title" value={fields.title} onChange={(event) => edit({ title: event.target.value })} />
      <TextField
        label="URL"
        type="url"
        required={isUrlRequired}
        pattern="https?://.+"
        title="Enter a full URL that starts with https:// or http://."
        value={fields.url}
        onChange={(event) => edit({ url: event.target.value })}
      />
      <TextField
        label="Start time (seconds)"
        type="number"
        min={0}
        value={fields.startTime}
        onChange={(event) => edit({ startTime: event.target.value })}
      />
      <KeywordField
        keywords={fields.keywords}
        text={fields.newKeyword}
        existingKeywords={existingKeywords}
        onChange={edit}
      />
      {keywords.isError && <p>Couldn't load your existing keywords. You can still type them.</p>}
      <NotesField markdown={fields.notes} onChange={(notes) => edit({ notes })} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" color="main" shortcut="save" isPending={save.isPending}>
          Save
        </Button>
        {save.isPending && <output>Saving…</output>}
        {save.isSuccess && Object.keys(edits).length === 0 && <output>Saved</output>}
        {save.isError && (
          <p role="alert">
            {save.error.message}
            {save.error instanceof UrlExistsError && (
              <>
                {" Open "}
                <RouterLink className="underline" to="/link/$linkId" params={{ linkId: save.error.link.id }}>
                  {linkTitle(save.error.link)}
                </RouterLink>
                .
              </>
            )}
          </p>
        )}
      </div>
    </form>
  );
}

function TextField({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  const id = useId();

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <input {...props} id={id} className="min-h-11 w-full rounded-md border border-neutral-500 px-3" />
    </div>
  );
}

function NotesField({ markdown, onChange }: { markdown: string; onChange: (markdown: string) => void }) {
  const id = useId();
  const [isPreview, setIsPreview] = useState(false);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-4">
        {isPreview ? (
          <p className="font-semibold">Notes preview</p>
        ) : (
          <label htmlFor={id} className="font-semibold">
            Notes
          </label>
        )}
        <Button onClick={() => setIsPreview(!isPreview)}>{isPreview ? "Edit Markdown" : "Preview"}</Button>
      </div>
      {isPreview ? (
        <Notes markdown={markdown} />
      ) : (
        <textarea
          id={id}
          className="min-h-60 w-full rounded-md border border-neutral-500 p-3"
          value={markdown}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
