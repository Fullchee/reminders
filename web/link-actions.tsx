import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useId, useRef } from "react";
import type { Link } from "#core/link.ts";
import { Button } from "#web/button.tsx";
import { deleteLink, linkQuery, linkTitle, updateLinkMutation } from "#web/links.ts";

export function LinkActions({ link }: { link: Link }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <FlagButton link={link} />
      {link.url !== null && <CopyButton key={link.url} url={link.url} />}
      <DeleteButton link={link} />
    </div>
  );
}

function FlagButton({ link }: { link: Link }) {
  const update = useMutation(updateLinkMutation(link.id));

  return (
    <>
      <Button
        shortcut="flag"
        isPending={update.isPending}
        onClick={() => {
          if (!update.isPending) update.mutate({ flag: !link.flag });
        }}
      >
        {link.flag ? "Unflag" : "Flag"}
      </Button>
      {update.isError && <p role="alert">{update.error.message}</p>}
    </>
  );
}

function CopyButton({ url }: { url: string }) {
  const copy = useMutation({ mutationFn: () => navigator.clipboard.writeText(url) });

  return (
    <>
      <Button onClick={() => copy.mutate()}>Copy URL</Button>
      {copy.isSuccess && <output>Copied</output>}
      {copy.isError && <p role="alert">Couldn't copy the URL. Copy it from the URL field.</p>}
    </>
  );
}

function DeleteButton({ link }: { link: Link }) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const remove = useMutation({ mutationFn: () => deleteLink(link.id) });

  function confirmDelete() {
    if (remove.isPending) return;

    remove.mutate(undefined, {
      onSuccess: async (_response, _variables, _result, { client }) => {
        // The home page opens a random link; the back button must not return to the deleted one.
        await navigate({ to: "/", replace: true });
        client.removeQueries({ queryKey: linkQuery(link.id).queryKey });
      },
    });
  }

  return (
    <>
      <Button
        shortcut="delete"
        onClick={() => {
          // A reset would drop the running delete, and its result with it.
          if (!remove.isPending) remove.reset();
          dialog.current?.showModal();
        }}
      >
        Delete
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        className="m-auto max-w-md space-y-4 overscroll-contain rounded-md p-6 backdrop:bg-black/50"
      >
        <h1 id={titleId} className="text-xl font-bold wrap-anywhere">
          Delete “{linkTitle(link)}”?
        </h1>
        <p>You can't undo this.</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {/* The first button gets the focus, so Enter does not delete by accident. */}
          <Button onClick={() => dialog.current?.close()}>Cancel</Button>
          <Button color="danger" isPending={remove.isPending} onClick={confirmDelete}>
            Delete link
          </Button>
        </div>
        {remove.isPending && <output>Deleting…</output>}
        {remove.isError && <p role="alert">{remove.error.message}</p>}
      </dialog>
    </>
  );
}
