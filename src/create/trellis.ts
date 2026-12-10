// Free photo-to-3D: the public Hugging Face Space TRELLIS, called straight from the browser (no key, no server of ours).
// The Space's API is read at run time (endpoint names, parameter names, which tab sets multi-image mode),
// so a small change to the Space doesn't break us. shortcut: depends on a community Space staying up; swap SPACE if it moves.
export const SPACE = 'trellis-community/TRELLIS'

type Dependency = { id: number; api_name?: string | false | null; targets: [number, string][]; inputs: number[] }
type Component = { id: number; type: string; props?: { label?: string } }
type Param = { parameter_name: string | null; component: string }

const fileUrl = (v: unknown): string | undefined => {
  if (!v || typeof v !== 'object') return
  const o = v as { url?: string; path?: string; value?: unknown }
  if (typeof o.url === 'string') return o.url
  return fileUrl(o.value)
}

// Without a token each visitor gets 2 min of free GPU a day, and one run asks for 2 min; a free Hugging Face token gives 5 min.
export async function generateModel(photos: File[], onStatus: (text: string) => void, token?: string): Promise<Blob> {
  onStatus('Connecting to the free AI model…')
  const { Client, handle_file } = await import('@gradio/client')
  const client = await Client.connect(SPACE, {
    token: token?.startsWith('hf_') ? (token as `hf_${string}`) : undefined,
    status_callback: (s) => s.status === 'sleeping' && onStatus('The free AI model is waking up. This can take a minute…'),
  })
  const config = client.config as unknown as { dependencies: Dependency[]; components: Component[] }
  const api = (await client.view_api()) as unknown as { named_endpoints: Record<string, { parameters: Param[] }> }
  const endpoint = (name: string) => (api.named_endpoints[`/${name}`] ? `/${name}` : undefined)

  // Gradio runs these on page load and tab switch; a script has to run them itself, in the same session.
  const byTrigger = (event: string, label?: RegExp) =>
    config.dependencies.find((d) =>
      d.targets.some(([id, e]) => e === event && (!label || label.test(config.components.find((c) => c.id === id)?.props?.label ?? ''))),
    )
  const load = byTrigger('load')
  if (load && load.inputs.length === 0) await client.predict(load.id, [])
  const multi = photos.length > 1
  const tab = byTrigger('select', multi ? /multi/i : /single/i)
  if (tab) await client.predict(tab.id, [])

  // Remove the background the same way the Space's own page does on upload.
  onStatus('Cutting the object out of the background…')
  let image: unknown = null
  let multiimages: unknown[] = []
  if (multi) {
    const gallery = photos.map((f) => ({ image: handle_file(f), caption: null }))
    const pre = endpoint('preprocess_images')
    multiimages = pre ? ((await client.predict(pre, [gallery])).data as unknown[])[0] as unknown[] : gallery
  } else {
    const pre = endpoint('preprocess_image')
    image = pre ? ((await client.predict(pre, [handle_file(photos[0])])).data as unknown[])[0] : handle_file(photos[0])
  }

  const name = endpoint('generate_and_extract_glb')
  if (!name) throw new Error('The free AI model changed and can no longer be called from here.')
  // Fill only the inputs we have; the Space's defaults cover the rest (seed, steps, texture size).
  const inputs: Record<string, unknown> = {}
  for (const p of api.named_endpoints[name].parameters) {
    if (!p.parameter_name) continue
    if (p.component === 'Image') inputs[p.parameter_name] = image
    if (p.component === 'Gallery') inputs[p.parameter_name] = multiimages
  }
  onStatus('Building the 3D model. On the free service this takes about 1 to 3 minutes…')
  const result = await client.predict(name, inputs)
  const glb = (result.data as unknown[]).map(fileUrl).find((u) => u && /\.glb(\?|$)/i.test(u))
  if (!glb) throw new Error('The AI model finished but sent back no 3D file.')
  onStatus('Downloading the 3D model…')
  const res = await fetch(glb)
  if (!res.ok) throw new Error('The 3D file could not be downloaded.')
  return res.blob()
}

// Turns Gradio/ZeroGPU errors into a sentence a visitor can act on.
export function explain(error: unknown): string {
  const text = error instanceof Error ? error.message : typeof error === 'object' && error && 'message' in error ? String(error.message) : String(error)
  if (/quota|GPU/i.test(text)) {
    const wait = /try again in (\d+):(\d+)/i.exec(text)
    const when = wait && Number(wait[1]) > 0 ? ` Your free time comes back in about ${Number(wait[1])} h ${Number(wait[2])} min.` : ''
    return `You have used today's free AI time on this connection.${when} Add a free Hugging Face token under “More free models a day” to get more.`
  }
  if (/fetch|network|connect|metadata|could not be loaded/i.test(text)) return 'Could not reach the free AI model. Check your connection, or try again later.'
  return `The model could not be made: ${text}`
}
