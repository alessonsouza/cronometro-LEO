const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export type Clube = { id: string; nome: string }

export type Concurso = { slug: string; label: string }

export type TempoRegistrado = {
  id: string
  clube: { id: string; nome: string }
  concurso: { slug: string; label: string }
  tempoMs: number
  createdAt: string
}

export class ApiError extends Error {
  code?: string
  constructor(message: string, code?: string) {
    super(message)
    this.code = code
  }
}

// O tRPC standalone usa superjson como transformer e expõe rotas em
// GET /<router>.<procedure>?input=<json>      (queries)
// POST /<router>.<procedure>                  (mutations)
// Onde queries sem input mandam input vazio.

async function rpcQuery<T>(path: string, input?: unknown): Promise<T> {
  const url = new URL(`${BASE}/${path}`)
  if (input !== undefined) {
    url.searchParams.set('input', JSON.stringify({ json: input }))
  }
  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  })
  return parse<T>(res)
}

async function rpcMutation<T>(path: string, input: unknown): Promise<T> {
  const res = await fetch(`${BASE}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ json: input }),
  })
  return parse<T>(res)
}

async function parse<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => null)
  if (!res.ok || body?.error) {
    const msg = body?.error?.message || body?.error?.json?.message || `Erro ${res.status}`
    const code = body?.error?.data?.code || body?.error?.json?.data?.code
    throw new ApiError(msg, code)
  }
  return (body?.result?.data?.json ?? body?.result?.data) as T
}

export const api = {
  listarClubes: () => rpcQuery<Clube[]>('cronometro.listarClubes'),
  listarConcursos: () => rpcQuery<Concurso[]>('cronometro.listarConcursos'),
  registrarTempo: (input: { clubeId: string; concurso: string; tempoMs: number }) =>
    rpcMutation<TempoRegistrado>('cronometro.registrarTempo', input),
}
