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

/**
 * Contact workstation in the middle of the garage. `facing` turns the whole desk so
 * its screens face the elevator; the desk is laid out facing -x before that turn.
 */
export const WORKSTATION = { x: 0, z: -9.5, facing: Math.PI / 2, chairTurn: Math.PI / 2 }

/** A point given in the desk's own layout (screens facing -x), placed in the room. */
export function deskToRoom(x: number, z: number): [number, number] {
  const c = Math.cos(WORKSTATION.facing)
  const s = Math.sin(WORKSTATION.facing)
  return [WORKSTATION.x + x * c + z * s, WORKSTATION.z - x * s + z * c]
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
{
  // The desk and chair, in the desk's layout, turned to face the elevator.
  const [x, z] = deskToRoom(-0.45, 0)
  const turned = Math.abs(Math.sin(WORKSTATION.facing)) > 0.5
  obstacles.push({ x, z, hx: turned ? 1.35 : 1.1, hz: turned ? 1.1 : 1.35 })
}

export function isBlocked(x: number, z: number) {
  return obstacles.some((o) => Math.abs(x - o.x) < o.hx && Math.abs(z - o.z) < o.hz)
}

/**
 * Moves a point that ended up inside a car's or the desk's footprint (for example
 * the camera spot for looking at an engine) to the nearest edge, so walking works
 * again. Points outside every footprint come back unchanged.
 */
export function pushOutOfObstacles(x: number, z: number): [number, number] {
  for (const o of obstacles) {
    const overlapX = o.hx - Math.abs(x - o.x)
    const overlapZ = o.hz - Math.abs(z - o.z)
    if (overlapX <= 0 || overlapZ <= 0) continue
    // Leave through whichever side is closest.
    if (overlapX < overlapZ) x = o.x + Math.sign(x - o.x || 1) * (o.hx + 0.01)
    else z = o.z + Math.sign(z - o.z || 1) * (o.hz + 0.01)
  }
  return clampToRoom(x, z)
}
