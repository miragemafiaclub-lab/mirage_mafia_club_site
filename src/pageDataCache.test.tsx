// @vitest-environment jsdom
import { act, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageDataProvider } from "./pageData";
import { usePageData } from "./pageDataCache";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: Root;
let shown: { data: unknown; failed: boolean };

function Probe({ url }: { url: string }) {
  const result = usePageData(url);
  useEffect(() => {
    shown = result;
  });
  return null;
}

const show = (url: string) =>
  act(async () => {
    root.render(
      <PageDataProvider cache={cache}>
        <Probe url={url} />
      </PageDataProvider>,
    );
  });

let cache: Map<string, unknown>;
let resolveB: (response: Response) => void;

beforeEach(() => {
  cache = new Map();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  vi.stubGlobal(
    "fetch",
    vi.fn((url: string) =>
      url === "/data/a.json"
        ? Promise.reject(new Error("offline"))
        : new Promise<Response>((resolve) => {
            resolveB = resolve;
          }),
    ),
  );
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

describe("usePageData", () => {
  it("does not carry one address's failure over to the next one while it loads", async () => {
    await show("/data/a.json");
    expect(shown.failed).toBe(true);

    await show("/data/b.json");
    expect(shown).toEqual({ data: undefined, failed: false });

    await act(async () => resolveB(new Response(JSON.stringify({ ok: 1 }))));
    expect(shown).toEqual({ data: { ok: 1 }, failed: false });
  });
});
