import { useGLTF } from '@react-three/drei'

// Decode compressed models with the decoder served from this site rather than a third-party CDN.
useGLTF.setDecoderPath('/draco/')

export { useGLTF }
