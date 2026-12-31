import { useState } from "react";
import { mediaFor } from "#web/media.ts";

type PlayerProps = { title: string; url: string | null; startTime: number };

export function Player({ title, url, startTime }: PlayerProps) {
  const [hasFailed, setHasFailed] = useState(false);
  const media = url === null ? null : mediaFor(url);

  if (!media) return <NoPlayer reason="No media" url={url} />;

  if (media.type === "video") {
    return (
      <iframe
        className="aspect-video w-full"
        src={`https://www.youtube-nocookie.com/embed/${media.id}?start=${startTime}`}
        title={title}
        // oxlint-disable-next-line react/iframe-missing-sandbox -- the player needs both, and YouTube's origin can't reach this page to remove the sandbox
        sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
        allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
        // YouTube refuses to play for a page that sends no referrer.
        referrerPolicy="strict-origin-when-cross-origin"
      />
    );
  }

  if (media.type === "audio") {
    if (hasFailed) return <NoPlayer reason="Couldn't load the audio." url={url} />;

    return (
      // oxlint-disable-next-line jsx-a11y/media-has-caption -- the audio files of other sites have no caption files
      <audio
        className="w-full"
        controls
        preload="metadata"
        src={media.url}
        aria-label={title}
        onLoadedMetadata={(event) => {
          event.currentTarget.currentTime = startTime;
        }}
        onError={() => setHasFailed(true)}
      />
    );
  }

  if (hasFailed) return <NoPlayer reason="Couldn't load the image." url={url} />;

  return (
    <img
      className="mx-auto max-h-[80vh] max-w-full"
      src={media.url}
      alt={title}
      // Imgur refuses images to some sites, which it knows from the referrer.
      referrerPolicy="no-referrer"
      onError={() => setHasFailed(true)}
    />
  );
}

function NoPlayer({ reason, url }: { reason: string; url: string | null }) {
  return (
    <div className="rounded-md bg-neutral-100 p-4 dark:bg-neutral-900">
      <p>{reason}</p>
      {url !== null && (
        <a className="wrap-anywhere underline" href={url} target="_blank" rel="noreferrer">
          {url}
        </a>
      )}
    </div>
  );
}
