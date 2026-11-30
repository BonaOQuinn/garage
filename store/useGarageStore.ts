import { create } from 'zustand'
import type { EnginePart } from '../data/portfolioData'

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
  /** Id of the project whose car is being inspected, and the engine part picked. */
  activeCar: string | null
  activePart: EnginePart | null
  setMode: (mode: GarageMode) => void
  allowMovement: () => void
  walkTo: (target: [number, number] | null) => void
  viewSchool: (id: string | null) => void
  viewSuit: (id: string | null) => void
  viewCar: (id: string | null) => void
  viewPart: (part: EnginePart | null) => void
}

export const useGarageStore = create<GarageState>()((set) => ({
  mode: 'INTRO',
  canMove: false,
  walkTarget: null,
  activeSchool: null,
  activeSuit: null,
  activeCar: null,
  activePart: null,
  setMode: (mode) => set({ mode }),
  allowMovement: () => set({ canMove: true }),
  walkTo: (walkTarget) => set({ walkTarget }),
  viewSchool: (activeSchool) => set({ activeSchool, walkTarget: null }),
  viewCar: (activeCar) =>
    set({ activeCar, activePart: activeCar ? 'block' : null, mode: activeCar ? 'CAR_INSPECT' : 'EXPLORE', walkTarget: null }),
  viewPart: (activePart) => set({ activePart }),
  viewSuit: (activeSuit) => set({ activeSuit, mode: activeSuit ? 'SUIT_HUD' : 'EXPLORE', walkTarget: null }),
}))
