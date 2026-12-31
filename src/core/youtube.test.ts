import { describe, expect, it } from "vite-plus/test";
import { parseYouTubeUrl } from "#core/youtube.ts";

const GOOGLE_DESKTOP =
  "https://www.google.com/url?sa=t&rct=j&q=&esrc=s&source=video&cd=&cad=rja&uact=8&ved=2ahUKEwjP9ZKV8YL1AhWKk4kEHQfcCskQtwJ6BAhaEAI&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3DGj0LqmNsrCc&usg=AOvVaw3RWof_KDlatC6iRBghDUbI";
const GOOGLE_MOBILE =
  "https://www.google.com/url?q=https://m.youtube.com/watch%3Fv%3Dw7ejDZ8SWv8&sa=U&ved=2ahUKEwjp0fPfgZz3AhURHc0KHTAQCgEQtwJ6BAgFEAE&usg=AOvVaw1SQCih9kDQNLVV0H_s_Css";
const GOOGLE_DESKTOP_2 =
  "https://www.google.com/url?sa=t&rct=j&q=&esrc=s&source=video&cd=&ved=2ahUKEwihuNvmgZz3AhWxAZ0JHeWZDYEQtwJ6BAgiEAI&url=https%3A%2F%2Fwww.youtube.com%2Fwatch%3Fv%3Dw7ejDZ8SWv8&usg=AOvVaw1Z-eFIXGuWprmOxM5qj9UN";

describe("parseYouTubeUrl", () => {
  it.each([
    ["https://www.youtube.com/watch?v=CPLdltN7wgE", "CPLdltN7wgE"],
    [GOOGLE_DESKTOP, "Gj0LqmNsrCc"],
    [GOOGLE_MOBILE, "w7ejDZ8SWv8"],
    [GOOGLE_DESKTOP_2, "w7ejDZ8SWv8"],
    ["https://m.youtube.com/watch?app=desktop&v=w7ejDZ8SWv8", "w7ejDZ8SWv8"],
    ["https://www.youtube.com/shorts/w7ejDZ8SWv8?feature=share", "w7ejDZ8SWv8"],
    ["https://youtu.be/a-b_c1D2e3F?si=abc", "a-b_c1D2e3F"],
    ["https://youtu.be/a-b_c1D2e3F/", "a-b_c1D2e3F"],
  ])("finds the video in %s", (url, id) => {
    expect(parseYouTubeUrl(url)?.id).toBe(id);
  });

  it.each([
    "https://example.com/song.mp3",
    "https://notyoutube.com/watch?v=CPLdltN7wgE",
    "https://example.com/?next=https://youtu.be/CPLdltN7wgE",
    "https://www.youtube.com/@channel",
    "https://www.youtube.com/watch?v=too-short",
    "https://www.google.com/url?q=https://example.com/",
    "not a URL",
  ])("finds no video in %s", (url) => {
    expect(parseYouTubeUrl(url)).toBeNull();
  });

  it.each([
    ["https://youtu.be/CPLdltN7wgE", 0],
    ["https://youtu.be/CPLdltN7wgE?t=90", 90],
    ["https://youtu.be/CPLdltN7wgE?si=abc&t=90", 90],
    ["https://www.youtube.com/watch?v=CPLdltN7wgE&t=90s", 90],
    ["https://www.youtube.com/watch?v=CPLdltN7wgE&t=1h2m3s", 3723],
    ["https://www.youtube.com/watch?v=CPLdltN7wgE&t=2m", 120],
    ["https://www.youtube.com/watch?v=CPLdltN7wgE&t=soon", 0],
    ["https://www.youtube.com/watch?v=CPLdltN7wgE&t=", 0],
    ["https://www.google.com/url?q=https://m.youtube.com/watch%3Fv%3Dw7ejDZ8SWv8%26t%3D45s&sa=U", 45],
  ])("reads the start time in %s", (url, startTime) => {
    expect(parseYouTubeUrl(url)?.startTime).toBe(startTime);
  });
});
