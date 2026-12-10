import { accessories, finishById, motorcycle, paintById } from '../data/catalog'
import type { Config } from './config'

export interface PriceLine {
  id: string
  name: string
  price: number
  installationPrice: number
}

export interface PriceBreakdown {
  base: number
  paintUpgrade: number
  finishUpgrade: number
  accessories: PriceLine[]
  accessoriesTotal: number
  installationTotal: number
  total: number
}

/** Total = base price + paint upgrade (colour + finish) + selected accessories + installation charges. */
export function calculatePrice(config: Config): PriceBreakdown {
  const lines = config.accessoryIds.flatMap((id) => {
    const a = accessories.find((item) => item.id === id)
    return a ? [{ id: a.id, name: a.name, price: a.price, installationPrice: a.installationPrice }] : []
  })
  const base = motorcycle.basePrice
  const paintUpgrade = paintById(config.paintId).upgradePrice
  const finishUpgrade = finishById(config.finishId).upgradePrice
  const accessoriesTotal = lines.reduce((sum, l) => sum + l.price, 0)
  const installationTotal = lines.reduce((sum, l) => sum + l.installationPrice, 0)

  return {
    base,
    paintUpgrade,
    finishUpgrade,
    accessories: lines,
    accessoriesTotal,
    installationTotal,
    total: base + paintUpgrade + finishUpgrade + accessoriesTotal + installationTotal,
  }
}

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const formatPrice = (amount: number) => usd.format(amount)
