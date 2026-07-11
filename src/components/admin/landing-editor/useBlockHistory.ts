"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { LandingBlock } from "@/lib/landing-blocks";

const HISTORY_CAP = 50;
const COALESCE_MS = 500;

/**
 * Undo/redo stack for the landing page `blocks` array. Rapid edits within
 * `COALESCE_MS` collapse into a single history entry so typing doesn't
 * create one snapshot per keystroke.
 */
export function useBlockHistory(initialBlocks: LandingBlock[]) {
  const [blocks, setBlocksState] = useState<LandingBlock[]>(initialBlocks);
  const historyPast = useRef<LandingBlock[][]>([]);
  const historyFuture = useRef<LandingBlock[][]>([]);
  const historyCommitted = useRef<LandingBlock[]>(initialBlocks);
  const historyTimeTravel = useRef(false);
  const [historyVersion, setHistoryVersion] = useState(0);

  const setBlocks = useCallback(
    (next: LandingBlock[] | ((prev: LandingBlock[]) => LandingBlock[])) => {
      setBlocksState(next);
    },
    [],
  );

  useEffect(() => {
    if (historyTimeTravel.current) {
      historyTimeTravel.current = false;
      historyCommitted.current = blocks;
      return;
    }
    if (blocks === historyCommitted.current) return;
    const t = setTimeout(() => {
      if (blocks === historyCommitted.current) return;
      historyPast.current.push(historyCommitted.current);
      if (historyPast.current.length > HISTORY_CAP) historyPast.current.shift();
      historyFuture.current = [];
      historyCommitted.current = blocks;
      setHistoryVersion((v) => v + 1);
    }, COALESCE_MS);
    return () => clearTimeout(t);
  }, [blocks]);

  const undo = useCallback(() => {
    if (!historyPast.current.length) return;
    const prev = historyPast.current.pop()!;
    historyFuture.current.push(historyCommitted.current);
    historyCommitted.current = prev;
    historyTimeTravel.current = true;
    setBlocksState(prev);
    setHistoryVersion((v) => v + 1);
  }, []);

  const redo = useCallback(() => {
    if (!historyFuture.current.length) return;
    const next = historyFuture.current.pop()!;
    historyPast.current.push(historyCommitted.current);
    historyCommitted.current = next;
    historyTimeTravel.current = true;
    setBlocksState(next);
    setHistoryVersion((v) => v + 1);
  }, []);

  const resetHistory = useCallback((nextBlocks: LandingBlock[]) => {
    historyPast.current = [];
    historyFuture.current = [];
    historyCommitted.current = nextBlocks;
    historyTimeTravel.current = true;
    setBlocksState(nextBlocks);
    setHistoryVersion((v) => v + 1);
  }, []);

  const canUndo = historyPast.current.length > 0;
  const canRedo = historyFuture.current.length > 0;
  void historyVersion;

  return {
    blocks,
    setBlocks,
    undo,
    redo,
    resetHistory,
    canUndo,
    canRedo,
  };
}
