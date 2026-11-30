import { useThree } from '@react-three/fiber'
import { PMREMGenerator, type Texture, type WebGLRenderer } from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

// Generating the map is a heavy GPU job, so the suits, cars and desk share one per renderer.
const cache = new WeakMap<WebGLRenderer, Texture>()

/** Reflections for metal and paint; without them shiny models render nearly black. */
export function useReflections() {
  const gl = useThree((s) => s.gl)
  let texture = cache.get(gl)
  if (!texture) {
    const generator = new PMREMGenerator(gl)
    texture = generator.fromScene(new RoomEnvironment(), 0.04).texture
    generator.dispose()
    cache.set(gl, texture)
  }
  return texture
}
