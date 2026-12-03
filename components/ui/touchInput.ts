/** True on phones and tablets, where the primary pointer is a finger. Checked once at load. */
export const isTouchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/**
 * The joystick's current push, each axis from -1 to 1 (y is down). Written straight
 * from touch events and read once a frame by the camera, so moving the stick never
 * re-renders anything.
 */
export const joystick = { x: 0, y: 0 }
