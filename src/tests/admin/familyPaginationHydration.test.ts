// @vitest-environment jsdom
import React, { act } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToString } from "react-dom/server";
import { hydrateRoot, createRoot, type Root } from "react-dom/client";
import { Theme } from "@radix-ui/themes";
import FamilyPage from "../../../app/admin/curation/family/page";

(globalThis as Record<string, unknown>).IS_REACT_ACT_ENVIRONMENT = true;

class MockResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function makeLexemes(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const idx = String(i + 1).padStart(4, "0");
    return {
      id: `L-TEST-${idx}`,
      form: `форма-${idx}`,
      wordFamilyId: `WF-TEST-${idx}`,
      conceptId: i % 2 === 0 ? `C-${idx}` : "",
      rootIds: [`R-${idx}`],
      translations: { tr: `anlam ${idx}` },
      ipa: i % 2 === 0 ? "test" : "",
    };
  });
}

describe("TASK-UI-HYDRATION-001: FamilyPage SSR hydration ve sayfalama", () => {
  let root: Root | null = null;
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    (globalThis as Record<string, unknown>).ResizeObserver = MockResizeObserver;
    container = document.createElement("div");
    document.body.appendChild(container);
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {}))
    );
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root!.unmount();
      });
      root = null;
    }
    container?.remove();
    container = null;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("1-3. SSR ve ilk istemci hydration çıktısı 0 uyarıyla eşleşir; Önceki ve Sonraki başlangıçta disabled olur", async () => {
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const tree = React.createElement(Theme, null, React.createElement(FamilyPage));
    const ssrHtml = renderToString(tree);
    container!.innerHTML = ssrHtml;

    const ssrButtons = Array.from(container!.querySelectorAll("button"));
    const ssrPrev = ssrButtons.find((b) => b.textContent?.includes("Önceki"));
    const ssrNext = ssrButtons.filter((b) => b.textContent?.includes("Sonraki"));
    expect(ssrPrev).toBeDefined();
    expect(ssrNext).toHaveLength(1);
    expect(ssrPrev!.disabled).toBe(true);
    expect(ssrNext[0].disabled).toBe(true);
    expect(container!.textContent).toContain("1 / 1");

    await act(async () => {
      root = hydrateRoot(container!, tree);
    });

    const hydrationWarnings = errSpy.mock.calls.filter((args) =>
      args.some((a) => String(a).toLowerCase().includes("hydrat"))
    );
    expect(hydrationWarnings).toHaveLength(0);

    const clientPrev = Array.from(container!.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Önceki")
    );
    const clientNext = Array.from(container!.querySelectorAll("button")).filter((b) =>
      b.textContent?.includes("Sonraki")
    );
    expect(clientPrev!.disabled).toBe(true);
    expect(clientNext).toHaveLength(1);
    expect(clientNext[0].disabled).toBe(true);
  });

  it("3-5. Sayfa geçişleri (Önceki/Sonraki) ve filtreleme sonrası sayfa sayısı doğru çalışır", async () => {
    const lexemes = makeLexemes(120);
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("lexemes.json")) {
          return { ok: true, status: 200, json: async () => lexemes };
        }
        return {
          ok: true,
          status: 200,
          json: async () => lexemes.map((l) => ({ id: l.wordFamilyId })),
        };
      })
    );

    await act(async () => {
      root = createRoot(container!);
      root.render(React.createElement(Theme, null, React.createElement(FamilyPage)));
    });

    const getPrev = () =>
      Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Önceki")
      )!;
    const getNext = () =>
      Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Sonraki")
      )!;

    expect(container!.textContent).toContain("1 / 3");
    expect(getPrev().disabled).toBe(true);
    expect(getNext().disabled).toBe(false);

    await act(async () => {
      getNext().click();
    });
    expect(container!.textContent).toContain("2 / 3");
    expect(getPrev().disabled).toBe(false);
    expect(getNext().disabled).toBe(false);

    await act(async () => {
      getNext().click();
    });
    expect(container!.textContent).toContain("3 / 3");
    expect(getPrev().disabled).toBe(false);
    expect(getNext().disabled).toBe(true);

    await act(async () => {
      getPrev().click();
    });
    expect(container!.textContent).toContain("2 / 3");

    const eksikBtn = Array.from(container!.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Eksik alanlı")
    )!;
    await act(async () => {
      eksikBtn.click();
    });
    expect(container!.textContent).toContain("1 / 2");
    expect(getPrev().disabled).toBe(true);
    expect(getNext().disabled).toBe(false);
  });
});
