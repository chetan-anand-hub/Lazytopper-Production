/**
 * C12-TS-UI-1 - does this signed-in student own THIS Class 12 Test Series (Standard or Applied)? SERVER TRUTH ONLY: GET /api/packs/mine
 * lists the packs the server still serves; a product is owned iff its own packId (`test_series_c12_std:all` / `test_series_c12_app:all`)
 * is in that list. The Class 10 Test Series, the Board Pass and the other Class 12 product never count (owner ruling 12 Dec 2026).
 * Display only: the server decides every written check (#2078). No localStorage; one read per page load, retried once.
 */
import { useCallback, useEffect, useState } from "react";
import type { C12Product } from "./c12Catalogue";
import { ownsC12Product } from "./c12Products";

export type C12OwnershipState = { phase: "signed-out" } | { phase: "loading" } | { phase: "ready"; owns: boolean } | { phase: "error" };

export type FetchPacks = () => Promise<{ packs: ReadonlyArray<{ packId: string }> }>;

const defaultFetch: FetchPacks = async () => (await import("../../services/packs")).fetchMyPacks();

export async function readC12Ownership(product: C12Product, fetchPacks: FetchPacks = defaultFetch): Promise<boolean | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const mine = await fetchPacks();
      return ownsC12Product(mine.packs, product);
    } catch {
      /* one quiet retry */
    }
  }
  return null;
}

export function useC12Ownership(uid: string | null, product: C12Product, fetchPacks: FetchPacks = defaultFetch) {
  const [state, setState] = useState<C12OwnershipState>(uid ? { phase: "loading" } : { phase: "signed-out" });
  const [nonce, setNonce] = useState(0);
  useEffect(() => {
    if (!uid) {
      setState({ phase: "signed-out" });
      return undefined;
    }
    let live = true;
    setState({ phase: "loading" });
    void readC12Ownership(product, fetchPacks).then((owns) => {
      if (live) setState(owns === null ? { phase: "error" } : { phase: "ready", owns });
    });
    return () => {
      live = false;
    };
    // fetchPacks is a stable module function in the app; tests pass a fixed one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, product, nonce]);
  const refresh = useCallback(() => setNonce((n) => n + 1), []);
  return { state, refresh };
}
