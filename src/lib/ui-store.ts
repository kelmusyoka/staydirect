import { create } from "zustand";
import type { ExistingBooking } from "@/types";

export type ModalKind =
  | "modify"
  | "policy"
  | "terms"
  | "lightbox"
  | "payment"
  | "msearch"
  | null;

interface UIState {
  modal: ModalKind;
  lightboxSrc: string | null;
  /** undefined = idle, null = not found, object = found */
  modifyResult: ExistingBooking | null | undefined;
  openModal: (m: ModalKind, src?: string | null) => void;
  closeModal: () => void;
  setModifyResult: (r: ExistingBooking | null | undefined) => void;
}

/** Transient UI state (modals, lightbox) — not persisted. */
export const useUI = create<UIState>((set) => ({
  modal: null,
  lightboxSrc: null,
  modifyResult: undefined,
  openModal: (modal, src = null) =>
    set({
      modal,
      lightboxSrc: src,
      ...(modal === "modify" ? { modifyResult: undefined } : {}),
    }),
  closeModal: () => set({ modal: null }),
  setModifyResult: (modifyResult) => set({ modifyResult }),
}));
