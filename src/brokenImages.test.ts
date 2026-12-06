// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { hideBrokenImages } from "./brokenImages";

describe("hideBrokenImages", () => {
  it("marks an image that fails to load, and clears the mark when a new picture loads", () => {
    document.body.innerHTML = '<img src="/missing.jpg" alt="">';
    hideBrokenImages();
    const img = document.querySelector("img")!;
    img.dispatchEvent(new Event("error"));
    expect(img.classList.contains("is-broken")).toBe(true);
    img.dispatchEvent(new Event("load"));
    expect(img.classList.contains("is-broken")).toBe(false);
  });
});
