export type Severity = 'Critical' | 'High' | 'Medium' | 'Low'
export type PageId = 0 | 1 | 2 | 3
export type ResponseStatus = 'Simulated' | 'Executed' | 'Failed'
export type ApiStatus = 'checking' | 'online' | 'offline'

export interface Alert {
  id: number
  min: number
  src: string
  sev: Severity
  ip: string
  msg: string
  st: number
  tp: number
  f: number
  sv: number
}

export interface LogEntry {
  m: number
  s: string
  x: string
  a?: number
}

export interface Reference {
  id: string
  t: string
  x: string
}

export interface ResponseEvent {
  t: string
  a: string
  r: ResponseStatus
}

export interface TemporaryBlock {
  ip: string
  why: string
  left: number
}
