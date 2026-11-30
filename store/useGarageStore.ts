import { create } from 'zustand'

export type GarageMode = 'INTRO' | 'EXPLORE' | 'SUIT_HUD' | 'CAR_INSPECT'

interface GarageState {
  mode: GarageMode
  setMode: (mode: GarageMode) => void
}

export const useGarageStore = create<GarageState>()((set) => ({
  mode: 'INTRO',
  setMode: (mode) => set({ mode }),
}))
