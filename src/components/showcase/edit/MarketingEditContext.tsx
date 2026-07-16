"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

import type { LandingBlock } from "@/lib/landing-blocks";
import {
  createNavLink,
  type MarketingHomepageDocument,
  type MarketingHomepageLayout,
  type MarketingNavLink,
  type MarketingPackageId,
  type MarketingSectionId,
} from "@/lib/marketing-homepage-layout";
import type { MarketingHomepageCopy } from "@/lib/marketing-homepage-copy";
import {
  EditControllerProvider,
  type EditControllerValue,
} from "@/components/landing-builder/edit/EditController";

type MarketingEditApi = {
  doc: MarketingHomepageDocument;
  isEditing: true;
  patchCopy: (key: keyof MarketingHomepageCopy, value: string) => void;
  hideField: (key: string) => void;
  restoreField: (key: string) => void;
  hideSection: (id: MarketingSectionId) => void;
  restoreSection: (id: MarketingSectionId) => void;
  isFieldHidden: (key: string) => boolean;
  isSectionHidden: (id: MarketingSectionId) => boolean;
  addNavLink: () => void;
  removeNavLink: (id: string) => void;
  updateNavLink: (id: string, patch: Partial<Pick<MarketingNavLink, "label" | "href">>) => void;
  addPackageFeature: (pkg: MarketingPackageId) => void;
  removePackageFeature: (pkg: MarketingPackageId, index: number) => void;
  updatePackageFeature: (pkg: MarketingPackageId, index: number, value: string) => void;
  addTrustItem: () => void;
  removeTrustItem: (index: number) => void;
  updateTrustItem: (index: number, value: string) => void;
};

const MarketingEditContext = createContext<MarketingEditApi | null>(null);

export function useMarketingEdit(): MarketingEditApi | null {
  return useContext(MarketingEditContext);
}

export function MarketingEditProvider({
  doc,
  onChange,
  children,
}: {
  doc: MarketingHomepageDocument;
  onChange: (next: MarketingHomepageDocument) => void;
  children: ReactNode;
}) {
  const setLayout = useCallback(
    (updater: (layout: MarketingHomepageLayout) => MarketingHomepageLayout) => {
      onChange({ ...doc, layout: updater(doc.layout) });
    },
    [doc, onChange],
  );

  const patchCopy = useCallback(
    (key: keyof MarketingHomepageCopy, value: string) => {
      if (doc.copy[key] === value) return;
      onChange({ ...doc, copy: { ...doc.copy, [key]: value } });
    },
    [doc, onChange],
  );

  const hideField = useCallback(
    (key: string) => {
      setLayout((layout) =>
        layout.hiddenFields.includes(key)
          ? layout
          : { ...layout, hiddenFields: [...layout.hiddenFields, key] },
      );
    },
    [setLayout],
  );

  const restoreField = useCallback(
    (key: string) => {
      setLayout((layout) => ({
        ...layout,
        hiddenFields: layout.hiddenFields.filter((k) => k !== key),
      }));
    },
    [setLayout],
  );

  const hideSection = useCallback(
    (id: MarketingSectionId) => {
      setLayout((layout) =>
        layout.hiddenSections.includes(id)
          ? layout
          : { ...layout, hiddenSections: [...layout.hiddenSections, id] },
      );
    },
    [setLayout],
  );

  const restoreSection = useCallback(
    (id: MarketingSectionId) => {
      setLayout((layout) => ({
        ...layout,
        hiddenSections: layout.hiddenSections.filter((s) => s !== id),
      }));
    },
    [setLayout],
  );

  const api = useMemo<MarketingEditApi>(
    () => ({
      doc,
      isEditing: true,
      patchCopy,
      hideField,
      restoreField,
      hideSection,
      restoreSection,
      isFieldHidden: (key) => doc.layout.hiddenFields.includes(key),
      isSectionHidden: (id) => doc.layout.hiddenSections.includes(id),
      addNavLink: () =>
        setLayout((layout) => ({
          ...layout,
          navLinks: [...layout.navLinks, createNavLink()],
        })),
      removeNavLink: (id) =>
        setLayout((layout) => ({
          ...layout,
          navLinks: layout.navLinks.filter((l) => l.id !== id),
        })),
      updateNavLink: (id, patch) =>
        setLayout((layout) => ({
          ...layout,
          navLinks: layout.navLinks.map((l) =>
            l.id === id
              ? {
                  ...l,
                  ...(patch.label != null ? { label: patch.label } : {}),
                  ...(patch.href != null ? { href: patch.href } : {}),
                }
              : l,
          ),
        })),
      addPackageFeature: (pkg) =>
        setLayout((layout) => ({
          ...layout,
          packageFeatures: {
            ...layout.packageFeatures,
            [pkg]: [...layout.packageFeatures[pkg], "New feature"],
          },
        })),
      removePackageFeature: (pkg, index) =>
        setLayout((layout) => ({
          ...layout,
          packageFeatures: {
            ...layout.packageFeatures,
            [pkg]: layout.packageFeatures[pkg].filter((_, i) => i !== index),
          },
        })),
      updatePackageFeature: (pkg, index, value) =>
        setLayout((layout) => ({
          ...layout,
          packageFeatures: {
            ...layout.packageFeatures,
            [pkg]: layout.packageFeatures[pkg].map((f, i) => (i === index ? value : f)),
          },
        })),
      addTrustItem: () =>
        setLayout((layout) => ({
          ...layout,
          trustItems: [...layout.trustItems, "New trust badge"],
        })),
      removeTrustItem: (index) =>
        setLayout((layout) => ({
          ...layout,
          trustItems: layout.trustItems.filter((_, i) => i !== index),
        })),
      updateTrustItem: (index, value) =>
        setLayout((layout) => ({
          ...layout,
          trustItems: layout.trustItems.map((t, i) => (i === index ? value : t)),
        })),
    }),
    [doc, patchCopy, hideField, restoreField, hideSection, restoreSection, setLayout],
  );

  const fauxBlock = useMemo(
    () =>
      ({
        id: "__marketing__",
        type: "hero",
        heading: "",
        hiddenTextFields: doc.layout.hiddenFields,
      }) as unknown as LandingBlock,
    [doc.layout.hiddenFields],
  );

  const editController = useMemo<EditControllerValue>(
    () => ({
      patchField: (_blockId, path, value) => {
        if (path === "hiddenTextFields" && Array.isArray(value)) {
          setLayout((layout) => ({
            ...layout,
            hiddenFields: value.filter((v): v is string => typeof v === "string"),
          }));
        }
      },
      getBlock: (blockId) => (blockId === "__marketing__" ? fauxBlock : undefined),
      listBlocks: () => [],
      setFontScale: () => undefined,
      addArrayItem: () => undefined,
      removeArrayItem: () => undefined,
      selectedBlockId: null,
      selectBlock: () => undefined,
      openBlockSettings: () => undefined,
      moveBlock: () => undefined,
      removeBlock: () => undefined,
      duplicateBlock: () => undefined,
      insertBlockAfter: () => undefined,
      openImageEditor: () => undefined,
      patchSettings: (path, value) => {
        patchCopy(path as keyof MarketingHomepageCopy, String(value ?? ""));
      },
    }),
    [fauxBlock, patchCopy, setLayout],
  );

  return (
    <MarketingEditContext.Provider value={api}>
      <EditControllerProvider value={editController}>{children}</EditControllerProvider>
    </MarketingEditContext.Provider>
  );
}
