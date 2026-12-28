import { create } from 'zustand'

/** Which accessory the camera is showing up close. Set when one is added; cleared when the page scrolls on. */
export const useStageFocus = create<{ focus: string | null; setFocus: (id: string | null) => void }>((set) => ({
  focus: null,
  setFocus: (focus) => set({ focus }),
}))
