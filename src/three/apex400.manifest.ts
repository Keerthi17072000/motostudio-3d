/**
 * Asset manifest for public/models/apex-400.glb, written from an inspection of the real file
 * (scripts/prepare-model.mjs prints the material list). Nothing here is guessed from typical mesh names.
 *
 * Source: "Three Cylinder Naked Street Bike" by Jamie Hamel-Smith, CC BY 4.0. 47 materials, no textures.
 */
export const apex400Manifest = {
  /** Only meshes using these materials are repainted: fuel tank, tail panels and front fender. */
  paintMaterials: ['Paint'],
  /**
   * Everything else keeps its own material, e.g. Seat, Tires, Wheels, Black_Powder_Coating (frame, swingarm,
   * subframe), Engine_* (engine), Headers and Dull_Metal (exhaust), Black_Plastic (tank sides, scoops, covers).
   * Limitation: tank sides and side scoops share Black_Plastic with many small parts, so they stay black.
   */
  preservedExamples: ['Seat', 'Tires', 'Wheels', 'Black_Powder_Coating', 'Engine_Gray_Rough', 'Headers', 'Black_Plastic'],
  /** The model's long axis is Z and its front points to -Z; Y is up. */
  lengthAxis: 'z',
  /** Real-world-ish length in scene units (metres) after scaling. */
  targetLength: 2.1,
} as const
