import { create } from 'zustand'

export type GarageMode = 'INTRO' | 'EXPLORE' | 'SUIT_HUD' | 'CAR_INSPECT'

interface GarageState {
  mode: GarageMode
  /** True once the walk out of the elevator has finished. */
  canMove: boolean
  /** Floor point [x, z] the visitor clicked to walk to. */
  walkTarget: [number, number] | null
  /** Id of the school frame being viewed, if any. */
  activeSchool: string | null
  /** Id of the job whose suit is open, if any. */
  activeSuit: string | null
  setMode: (mode: GarageMode) => void
  allowMovement: () => void
  walkTo: (target: [number, number] | null) => void
  viewSchool: (id: string | null) => void
  viewSuit: (id: string | null) => void
}

export const useGarageStore = create<GarageState>()((set) => ({
  mode: 'INTRO',
  canMove: false,
  walkTarget: null,
  activeSchool: null,
  activeSuit: null,
  setMode: (mode) => set({ mode }),
  allowMovement: () => set({ canMove: true }),
  walkTo: (walkTarget) => set({ walkTarget }),
  viewSchool: (activeSchool) => set({ activeSchool, walkTarget: null }),
  viewSuit: (activeSuit) => set({ activeSuit, mode: activeSuit ? 'SUIT_HUD' : 'EXPLORE', walkTarget: null }),
}))
