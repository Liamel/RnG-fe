import { createContext, useContext } from 'react'
import defaults from './defaults.json'

export type Copy = typeof defaults
export type Field = keyof Copy
export type Snapshot = { revision: number, values: Partial<Copy> }

export const Content = createContext<Copy>(defaults)
export const useCopy = () => useContext(Content)
