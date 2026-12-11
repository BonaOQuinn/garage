/** The desk cube's sides, in the order turning right reaches them. */
export const DESK_FACES = ['About', 'Resume', 'Contact', 'Quote'] as const
export type DeskFace = (typeof DESK_FACES)[number]

/** The side shown at a turn count, which can be any integer (the cube turns forever). */
export const faceAt = (index: number): DeskFace => DESK_FACES[((index % 4) + 4) % 4]
