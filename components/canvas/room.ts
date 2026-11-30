import { projects } from '../../data/portfolioData'

/** Garage dimensions in metres. The elevator wall is at z = 0 and the room extends toward -z. */
export const ROOM = { width: 14, height: 5, depth: 22 }
export const EYE_HEIGHT = 1.7

// How close the visitor may get to a wall.
const MARGIN = 0.6

export function clampToRoom(x: number, z: number): [number, number] {
  const maxX = ROOM.width / 2 - MARGIN
  return [Math.min(maxX, Math.max(-maxX, x)), Math.min(-MARGIN, Math.max(-ROOM.depth + MARGIN, z))]
}

/** The cars park in a row across the back of the garage, angled slightly toward the middle. */
export const CAR_ROW = { z: -17.5, spacing: 3.2, length: 4.2, width: 1.9 }
/** How far in front of a lid-less car its engine display stand sits. */
export const STAND_OFFSET = CAR_ROW.length / 2 + 1

export function carSlot(index: number) {
  const x = (index - (projects.length - 1) / 2) * CAR_ROW.spacing
  return { x, z: CAR_ROW.z, yaw: -x * 0.04 }
}

// Footprints the visitor cannot walk through: each car, plus any engine stand.
const obstacles = projects.flatMap((project, index) => {
  const { x, z } = carSlot(index)
  const car = { x, z, hx: CAR_ROW.width / 2 + 0.45, hz: CAR_ROW.length / 2 + 0.45 }
  return project.car.hood ? [car] : [car, { x, z: z + STAND_OFFSET, hx: 0.75, hz: 0.75 }]
})

export function isBlocked(x: number, z: number) {
  return obstacles.some((o) => Math.abs(x - o.x) < o.hx && Math.abs(z - o.z) < o.hz)
}
