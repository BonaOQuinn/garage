import { create } from 'zustand'
import type { EnginePart } from '../data/portfolioData'

export type GarageMode = 'INTRO' | 'EXPLORE' | 'SUIT_HUD' | 'CAR_INSPECT'
/** Which part of the garage the visitor is standing in. */
export type GarageZone = 'entrance' | 'center' | 'suits' | 'education' | 'cars' | 'contact'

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
  zone: GarageZone
  /** True while the contact workstation is open. */
  contactOpen: boolean
  /** How many quarter turns the desk cube has made; the side shown is this modulo 4. */
  deskFace: number
  /** True while the plain 2D overview is open. */
  quickView: boolean
  /** Share of the garage's 3D files downloaded, from 0 to 1. */
  loadProgress: number
  /** Share of the garage's shaders prepared in the background, from 0 to 1. */
  warmProgress: number
  /** True once everything is downloaded and prepared, so entering will not stall. */
  sceneReady: boolean
  activePart: EnginePart | null
  setMode: (mode: GarageMode) => void
  allowMovement: () => void
  walkTo: (target: [number, number] | null) => void
  viewSchool: (id: string | null) => void
  viewSuit: (id: string | null) => void
  viewCar: (id: string | null) => void
  setZone: (zone: GarageZone) => void
  viewContact: (open: boolean) => void
  setDeskFace: (face: number | ((face: number) => number)) => void
  setQuickView: (open: boolean) => void
  setLoadProgress: (progress: number) => void
  setWarmProgress: (progress: number) => void
  setSceneReady: () => void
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
  zone: 'entrance',
  contactOpen: false,
  deskFace: 0,
  quickView: false,
  loadProgress: 0,
  warmProgress: 0,
  sceneReady: false,
  setMode: (mode) => set({ mode }),
  allowMovement: () => set({ canMove: true }),
  walkTo: (walkTarget) => set({ walkTarget }),
  viewSchool: (activeSchool) => set({ activeSchool, walkTarget: null }),
  viewCar: (activeCar) =>
    set({ activeCar, activePart: activeCar ? 'block' : null, mode: activeCar ? 'CAR_INSPECT' : 'EXPLORE', walkTarget: null }),
  viewPart: (activePart) => set({ activePart }),
  setZone: (zone) => set({ zone }),
  viewContact: (contactOpen) => set({ contactOpen, walkTarget: null, deskFace: 0 }),
  setDeskFace: (face) => set((s) => ({ deskFace: typeof face === 'function' ? face(s.deskFace) : face })),
  setQuickView: (quickView) => set({ quickView }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  setWarmProgress: (warmProgress) => set({ warmProgress }),
  setSceneReady: () => set({ sceneReady: true, warmProgress: 1 }),
  viewSuit: (activeSuit) => set({ activeSuit, mode: activeSuit ? 'SUIT_HUD' : 'EXPLORE', walkTarget: null }),
}))

/** True while a frame, suit, car or the workstation is open, so other clicks and walking wait. */
export function isBusy(s: Pick<GarageState, 'activeSchool' | 'activeSuit' | 'activeCar' | 'contactOpen'>) {
  return !!(s.activeSchool || s.activeSuit || s.activeCar || s.contactOpen)
}
