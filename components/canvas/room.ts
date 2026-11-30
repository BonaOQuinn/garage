/** Garage dimensions in metres. The elevator wall is at z = 0 and the room extends toward -z. */
export const ROOM = { width: 14, height: 5, depth: 16 }
export const EYE_HEIGHT = 1.7

// How close the visitor may get to a wall.
const MARGIN = 0.6

export function clampToRoom(x: number, z: number): [number, number] {
  const maxX = ROOM.width / 2 - MARGIN
  return [Math.min(maxX, Math.max(-maxX, x)), Math.min(-MARGIN, Math.max(-ROOM.depth + MARGIN, z))]
}
