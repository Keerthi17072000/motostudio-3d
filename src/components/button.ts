// A class helper instead of a <Button> component: the same look is needed on <Link>, <a> and <button>.
const base =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition-[color,background-color,border-color,box-shadow] duration-(--duration-fast) ease-(--ease-out-expo)'

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover hover:shadow-[0_0_32px_-4px_var(--color-accent)]',
  secondary: 'border border-line text-ink hover:border-accent hover:text-accent',
  ghost: 'text-muted hover:text-ink px-0',
}

export function buttonClass(variant: keyof typeof variants = 'primary', extra = '') {
  return `${base} ${variants[variant]} ${extra}`
}
