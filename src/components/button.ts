// A class helper instead of a <Button> component: the same look is needed on <Link>, <a> and <button>.
const base =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold tracking-wide transition-[color,background-color,border-color,box-shadow,transform] duration-(--duration-base) ease-(--ease-out-expo) active:scale-[0.98]'

const variants = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover hover:shadow-[0_12px_40px_-12px_var(--color-accent)]',
  secondary: 'border border-line bg-ink/[0.03] text-ink hover:border-ink/50 hover:bg-ink/[0.07]',
  ghost: 'text-muted hover:text-ink px-0',
}

export function buttonClass(variant: keyof typeof variants = 'primary', extra = '') {
  return `${base} ${variants[variant]} ${extra}`
}
