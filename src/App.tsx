import { useEffect, useRef, useState } from 'react'
import { Hero } from './components/Hero'
import { Cronometro, type CronometroHandle } from './components/Cronometro'
import { SuccessOverlay } from './components/SuccessOverlay'
import { CONCURSOS } from './lib/concursos'
import { api, ApiError, type Clube, type TempoRegistrado } from './lib/api'

function App() {
  const [clubes, setClubes] = useState<Clube[] | null>(null)
  const [erroFetch, setErroFetch] = useState<string | null>(null)

  const [clubeId, setClubeId] = useState('')
  const [concurso, setConcurso] = useState('')
  const [tempoMs, setTempoMs] = useState(0)

  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [resultado, setResultado] = useState<TempoRegistrado | null>(null)

  const cronoRef = useRef<CronometroHandle>(null)

  useEffect(() => {
    api
      .listarClubes()
      .then((c) => {
        setClubes(c)
        setErroFetch(null)
      })
      .catch(() => {
        setClubes([])
        setErroFetch('Não foi possível carregar os clubes. Recarregue a página em instantes.')
      })
  }, [])

  const podeFinalizar = Boolean(clubeId) && Boolean(concurso) && tempoMs > 0 && !loading

  const finalizar = async () => {
    if (!podeFinalizar) return
    setErro(null)
    setLoading(true)
    try {
      // performance.now() é float; o backend exige ms inteiro.
      const r = await api.registrarTempo({ clubeId, concurso, tempoMs: Math.round(tempoMs) })
      setResultado(r)
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Não foi possível registrar o tempo. Tente novamente.'
      setErro(msg)
    } finally {
      setLoading(false)
    }
  }

  // Após gravar: fecha o overlay, zera o cronômetro e libera o clube para a
  // próxima medição (mantém o concurso, que costuma rodar clube a clube).
  const registrarOutro = () => {
    setResultado(null)
    setTempoMs(0)
    setClubeId('')
    cronoRef.current?.zerar()
  }

  const concursoLabel = CONCURSOS.find((c) => c.slug === concurso)?.label
  const clubeNome = clubes?.find((c) => c.id === clubeId)?.nome
  const legenda = [concursoLabel, clubeNome].filter(Boolean).join(' · ')

  return (
    <div className="page">
      <div className="container">
        <Hero />

        {erroFetch && <div className="form-error">{erroFetch}</div>}

        {!clubes && !erroFetch && <div className="loading">Carregando clubes</div>}

        {clubes && (
          <>
            <div className="setup">
              <div className="field">
                <label className="label" htmlFor="clube">
                  Clube
                </label>
                <select
                  id="clube"
                  className="select"
                  value={clubeId}
                  onChange={(e) => setClubeId(e.target.value)}
                >
                  <option value="">Selecione o clube</option>
                  {clubes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="label" htmlFor="concurso">
                  Concurso
                </label>
                <select
                  id="concurso"
                  className="select"
                  value={concurso}
                  onChange={(e) => setConcurso(e.target.value)}
                >
                  <option value="">Selecione o concurso</option>
                  {CONCURSOS.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Cronometro ref={cronoRef} onTempoChange={setTempoMs} legenda={legenda} />

            <div className="finalizar-wrap">
              <button
                type="button"
                className="btn btn-primary"
                onClick={finalizar}
                disabled={!podeFinalizar}
              >
                {loading ? 'Registrando…' : 'Finalizar e registrar'}
              </button>
              {!loading && (!clubeId || !concurso || tempoMs === 0) && (
                <p className="finalizar-hint">
                  Selecione o clube, o concurso e cronometre antes de registrar.
                </p>
              )}
            </div>

            {erro && <div className="form-error">{erro}</div>}
          </>
        )}

        <footer className="footer">
          <div className="footer-rule" />
          <p>XXVII Conferência do Distrito LEO LD-8 · Spotlight</p>
        </footer>
      </div>

      {resultado && <SuccessOverlay resultado={resultado} onClose={registrarOutro} />}
    </div>
  )
}

export default App
