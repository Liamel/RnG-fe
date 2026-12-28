import type { Copy } from '../cms/content'

export const menuLabels = {
  '/': 'Menu_Home',
  '/games': 'Menu_Games_Portfolio',
  '/provider': 'Menu_Studio',
  '/contact': 'Menu_Contact',
} as const

export type MenuPath = keyof typeof menuLabels
export const navigation = (copy: Copy) => (copy.Menu_order.split(',') as MenuPath[])
  .filter(path => copy[menuLabels[path]])
  .map(path => [path, copy[menuLabels[path]]] as const)
