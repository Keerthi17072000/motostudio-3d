/** Public file URL that works at the site root and in sub-folder or preview builds (Vite `base`). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`
