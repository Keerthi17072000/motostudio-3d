// All product data lives here, separate from components. Every price is fictional concept pricing (USD).

export type PaintId = 'racing-red' | 'graphite-black' | 'arctic-white' | 'titanium-grey' | 'midnight-blue' | 'desert-sand'
export type FinishId = 'gloss' | 'matte' | 'metallic'
export type AccessoryCategory = 'styling' | 'protection' | 'comfort' | 'touring' | 'utility'
export type MountPointId = keyof typeof motorcycle.mountPoints

export interface Paint {
  id: PaintId
  name: string
  hex: string
  upgradePrice: number
}

export interface Finish {
  id: FinishId
  name: string
  description: string
  upgradePrice: number
  /** Physical material values the paint controller applies (three.js MeshPhysicalMaterial). */
  material: { roughness: number; metalness: number; clearcoat: number; clearcoatRoughness: number }
}

export interface Accessory {
  id: string
  name: string
  description: string
  category: AccessoryCategory
  price: number
  installationPrice: number
  image: string
  /** True when the accessory has a 3D model that is fitted to the bike on the stage (src/three/Accessories.tsx). */
  modelled: boolean
  compatibleWith: string[]
  mountPoint: MountPointId
}

export const motorcycle = {
  id: 'apex-400',
  name: 'Apex 400',
  tagline: 'Concept roadster',
  basePrice: 7490,
  modelUrl: 'models/apex-400.glb',
  /** Measured from the source model by scripts/prepare-model.mjs (model units, before scaling). */
  mountPoints: {
    headlight: { label: 'Headlight bracket', position: [0, 148.4, -85.6] },
    barEnds: { label: 'Handlebar ends', position: [58.1, 177.2, -42.8] },
    crankcase: { label: 'Lower frame rails', position: [-1.4, 93.8, -39.2] },
    subframe: { label: 'Rear subframe', position: [0, 104.8, 36.6] },
  },
} as const

/** Concept data: fictional figures for a fictional motorcycle. */
export const specs = [
  { label: 'Engine', value: '399', unit: 'cc', detail: 'Liquid-cooled inline triple' },
  { label: 'Power', value: '52', unit: 'hp', detail: 'at 11,000 rpm' },
  { label: 'Torque', value: '38', unit: 'Nm', detail: 'at 8,500 rpm' },
  { label: 'Wet weight', value: '168', unit: 'kg', detail: 'with 90% fuel' },
  { label: 'Seat height', value: '805', unit: 'mm', detail: 'Low-seat option 780 mm' },
  { label: 'Fuel tank', value: '14', unit: 'L', detail: 'Range about 330 km' },
] as const

export const detailedSpecs = [
  ['Engine', '399 cc liquid-cooled inline three-cylinder, DOHC, 12 valves'],
  ['Bore × stroke', '62.0 × 44.0 mm'],
  ['Transmission', '6-speed, assist and slipper clutch, quickshifter ready'],
  ['Frame', 'Tubular steel trellis, aluminium swingarm'],
  ['Front suspension', '41 mm upside-down fork, 120 mm travel'],
  ['Rear suspension', 'Monoshock, preload and rebound adjustable, 130 mm travel'],
  ['Brakes', 'Twin 298 mm discs with radial calipers front, 240 mm rear, cornering ABS'],
  ['Tyres', '120/70 ZR17 front, 160/60 ZR17 rear'],
  ['Wheelbase', '1,390 mm'],
  ['Lighting', 'Full LED, round projector headlight'],
] as const

export const paints: Paint[] = [
  { id: 'racing-red', name: 'Racing Red', hex: '#b3150f', upgradePrice: 0 },
  { id: 'graphite-black', name: 'Graphite Black', hex: '#1c1d1f', upgradePrice: 0 },
  { id: 'arctic-white', name: 'Arctic White', hex: '#e4e6e7', upgradePrice: 150 },
  { id: 'titanium-grey', name: 'Titanium Grey', hex: '#6d7073', upgradePrice: 150 },
  { id: 'midnight-blue', name: 'Midnight Blue', hex: '#14234a', upgradePrice: 250 },
  { id: 'desert-sand', name: 'Desert Sand', hex: '#b59c76', upgradePrice: 250 },
]

export const finishes: Finish[] = [
  {
    id: 'gloss',
    name: 'Gloss',
    description: 'Deep clear coat with sharp reflections.',
    upgradePrice: 0,
    material: { roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03 },
  },
  {
    id: 'matte',
    name: 'Matte',
    description: 'Soft satin surface with no clear coat.',
    upgradePrice: 350,
    material: { roughness: 0.62, metalness: 0, clearcoat: 0, clearcoatRoughness: 0 },
  },
  {
    id: 'metallic',
    name: 'Metallic',
    description: 'Metal-flake base under a clear coat.',
    upgradePrice: 450,
    material: { roughness: 0.34, metalness: 0.7, clearcoat: 1, clearcoatRoughness: 0.08 },
  },
]

export const accessoryCategories: { id: AccessoryCategory; name: string }[] = [
  { id: 'styling', name: 'Styling' },
  { id: 'protection', name: 'Protection' },
  { id: 'comfort', name: 'Comfort' },
  { id: 'touring', name: 'Touring' },
  { id: 'utility', name: 'Utility' },
]

export const accessories: Accessory[] = [
  {
    id: 'windshield',
    name: 'Flyscreen windshield',
    description: 'Tinted screen that lifts wind pressure off the chest at highway speed.',
    category: 'touring',
    price: 189,
    installationPrice: 45,
    image: 'images/accessories/windshield.svg',
    modelled: true,
    compatibleWith: ['apex-400'],
    mountPoint: 'headlight',
  },
  {
    id: 'engine-guard',
    name: 'Engine guard',
    description: 'Powder-coated steel bars that protect the engine covers in a tip-over.',
    category: 'protection',
    price: 229,
    installationPrice: 60,
    image: 'images/accessories/engine-guard.svg',
    modelled: true,
    compatibleWith: ['apex-400'],
    mountPoint: 'crankcase',
  },
  {
    id: 'luggage-rack',
    name: 'Rear luggage rack',
    description: 'Aluminium rack rated to 8 kg, with lashing points and a top-box plate.',
    category: 'utility',
    price: 169,
    installationPrice: 40,
    image: 'images/accessories/luggage-rack.svg',
    modelled: true,
    compatibleWith: ['apex-400'],
    mountPoint: 'subframe',
  },
  {
    id: 'bar-end-mirrors',
    name: 'Bar-end mirrors',
    description: 'Machined aluminium mirrors that move the view below elbow height.',
    category: 'styling',
    price: 139,
    installationPrice: 30,
    image: 'images/accessories/bar-end-mirrors.svg',
    modelled: true,
    compatibleWith: ['apex-400'],
    mountPoint: 'barEnds',
  },
]

export const paintById = (id: PaintId) => paints.find((p) => p.id === id)!
export const finishById = (id: FinishId) => finishes.find((f) => f.id === id)!
