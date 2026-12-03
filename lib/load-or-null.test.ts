import { notFound } from "next/navigation";
import { describe, expect, it } from "vitest";

import { UpstreamError } from "@/domain/shared/errors";
import { loadOrNull } from "./load-or-null";

describe("loadOrNull", () => {
  it("returns the loaded value", async () => {
    await expect(loadOrNull(async () => ({ ok: true }))).resolves.toEqual({ ok: true });
  });

  it("returns null when the loader throws a domain error", async () => {
    await expect(
      loadOrNull(async () => {
        throw new UpstreamError("down");
      }),
    ).resolves.toBeNull();
  });

  it("returns null for the opaque error that crosses a 'use cache' boundary in production", async () => {
    const opaque = Object.assign(new Error("An error occurred in the Server Components render."), {
      digest: "789272990",
    });

    await expect(
      loadOrNull(async () => {
        throw opaque;
      }),
    ).resolves.toBeNull();
  });

  it("rethrows Next control-flow errors instead of hiding them", async () => {
    await expect(
      loadOrNull(async () => {
        notFound();
      }),
    ).rejects.toMatchObject({ digest: expect.stringContaining("404") });
  });
});
