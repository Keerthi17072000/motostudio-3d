/**
 * Shared between the landing page and the hero canvas without React state (no re-renders while scrolling):
 * GSAP ScrollTrigger writes progress (0 to 1) and calls invalidate() to request one new frame.
 */
export const heroScroll = { progress: 0, invalidate: () => {} }
