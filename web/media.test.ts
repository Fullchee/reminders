import { describe, expect, it } from "vite-plus/test";
import { mediaFor } from "#web/media.ts";

describe("mediaFor", () => {
  it.each([
    ["https://youtu.be/CPLdltN7wgE", { type: "video", id: "CPLdltN7wgE" }],
    ["https://example.com/song.mp3", { type: "audio", url: "https://example.com/song.mp3" }],
    ["https://example.com/Song.MP3?download=1", { type: "audio", url: "https://example.com/Song.MP3?download=1" }],
    ["https://example.com/a.jpg", { type: "image", url: "https://example.com/a.jpg" }],
    ["https://example.com/a.PNG?w=2", { type: "image", url: "https://example.com/a.PNG?w=2" }],
    ["https://imgur.com/aBc123", { type: "image", url: "https://i.imgur.com/aBc123.jpg" }],
    ["https://m.imgur.com/aBc123", { type: "image", url: "https://i.imgur.com/aBc123.jpg" }],
    ["https://i.imgur.com/aBc123.png", { type: "image", url: "https://i.imgur.com/aBc123.png" }],
    ["https://i.imgur.com/aBc123.gifv", { type: "image", url: "https://i.imgur.com/aBc123.jpg" }],
  ])("finds the media in %s", (url, media) => {
    expect(mediaFor(url)).toStrictEqual(media);
  });

  it.each([
    "https://example.com/article",
    "https://example.com/?file=song.mp3",
    "https://notimgur.com/aBc123",
    "https://www.youtube.com/@channel",
    "not a URL",
  ])("finds no media in %s", (url) => {
    expect(mediaFor(url)).toBeNull();
  });
});
