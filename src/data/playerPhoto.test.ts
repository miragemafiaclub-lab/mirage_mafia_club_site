import { describe, expect, it } from "vitest";
import wallePhoto from "../assets/players/walle.jpg";
import { photoProps } from "./playerPhoto";

describe("photoProps", () => {
  it("adds the WebP copies to a club photo and leaves other photos alone", () => {
    const props = photoProps(wallePhoto, "300px");
    expect(props.src).toBe(wallePhoto);
    expect(props.srcSet).toMatch(/walle-320.*\.webp 320w, .*walle-640.*\.webp 640w/);
    expect(photoProps("/avatars/958.jpg", "300px")).toEqual({ src: "/avatars/958.jpg" });
  });
});
