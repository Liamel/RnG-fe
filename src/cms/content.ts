import defaults from './defaults.json'

export type Field = keyof typeof defaults
export type Snapshot = { revision: number, values: Partial<typeof defaults> }

// Populate before importing the app, including its module-level menu and game data.
export const copy = { ...defaults }
