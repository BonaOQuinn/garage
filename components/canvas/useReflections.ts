import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import { PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/** Reflections for metal and paint; without them shiny models render nearly black. */
export function useReflections() {
  const gl = useThree((s) => s.gl)
  const target = useMemo(() => new PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04), [gl])
  useEffect(() => () => target.dispose(), [target])
  return target.texture
}
