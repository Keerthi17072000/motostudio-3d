// A class helper instead of a <Button> component: the same look is needed on <Link>, <a> and <button>.
const base =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-colors duration-(--duration-fast) ease-(--ease-out-expo)'

const variants = {
  primary: 'bg-accent text-ink hover:bg-accent-hover',
  secondary: 'border border-line text-ink hover:border-ink',
  ghost: 'text-muted hover:text-ink px-0',
}

export function buttonClass(variant: keyof typeof variants = 'primary', extra = '') {
  return `${base} ${variants[variant]} ${extra}`
}
