import { ContactShadows, Environment, Lightformer } from '@react-three/drei'

/**
 * A procedural photo studio: soft light panels rendered into an environment map (reflections on paint and chrome)
 * plus a contact shadow under the tyres. Nothing is downloaded, unlike HDRI presets.
 */
export function Studio() {
  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[5, 2, -2]} rotation-y={-Math.PI / 2} scale={[6, 2.5, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[-5, 1.5, 2]} rotation-y={Math.PI / 2} scale={[6, 2, 1]} />
        <Lightformer form="ring" color="#ffd9c2" intensity={1.2} position={[0, 2, 6]} scale={2} />
      </Environment>
      <directionalLight position={[3, 6, -2]} intensity={1.2} />
      <ambientLight intensity={0.15} />
      <ContactShadows position={[0, 0.002, 0]} opacity={0.75} scale={6} blur={2.4} far={1.6} resolution={512} frames={1} />
    </>
  )
}
