import confetti from 'canvas-confetti'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api/client'
import Alert from '../components/Alert'
import Bracket from '../components/Bracket'
import Field from '../components/Field'
import ScoreModal from '../components/ScoreModal'
import Spinner from '../components/Spinner'
import StandingsTable from '../components/StandingsTable'
import StatusBadge from '../components/StatusBadge'

function celebrate() {
  const end = Date.now() + 1500
  const frame = () => {
    confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0 } })
    confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1 } })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}

function Registration({ tournament, registered, allTeams, onChanged }) {
  const [teamId, setTeamId] = useState('')
  const [seed, setSeed] = useState('')
  const [seeding, setSeeding] = useState('registration_order')
  const [busy, setBusy] = useState('')
  const [error, setError] = useState(null)

  const registeredIds = new Set(registered.map((team) => team.id))
  const available = allTeams.filter((team) => !registeredIds.has(team.id))
  const full = registered.length >= tournament.max_teams

  async function run(label, request) {
    setBusy(label)
    setError(null)
    try {
      await request()
      await onChanged()
    } catch (e) {
      setError(e)
    } finally {
      setBusy('')
    }
  }

  const register = (event) => {
    event.preventDefault()
    run('register', async () => {
      await api(`/tournaments/${tournament.id}/teams`, {
        method: 'POST',
        body: { team_id: Number(teamId), seed: seed ? Number(seed) : null },
      })
      setTeamId('')
      setSeed('')
    })
  }

  const withdraw = (team) => run(`withdraw-${team.id}`, () => api(`/tournaments/${tournament.id}/teams/${team.id}`, { method: 'DELETE' }))

  const generate = () => run('generate', () => api(`/tournaments/${tournament.id}/bracket`, { method: 'POST', body: { seeding } }))

  return (
    <div className="manage-layout">
      <div className="card">
        <h2>Registered teams ({registered.length}/{tournament.max_teams})</h2>
        {error && <Alert onClose={() => setError(null)}>{Object.values(error.errors)[0]?.[0] ?? error.message}</Alert>}
        {registered.length === 0 && <p className="muted">No teams yet. Add teams on the right.</p>}
        <ul className="list">
          {registered.map((team) => (
            <li key={team.id} className="list__item">
              <span>
                <span className="seed">{team.seed ?? '–'}</span>
                <strong>{team.tag}</strong> {team.name}
              </span>
              <button type="button" className="btn btn--danger btn--small" disabled={Boolean(busy)} onClick={() => withdraw(team)}>
                {busy === `withdraw-${team.id}` ? '…' : 'Remove'}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="stack">
        <form className="card form" onSubmit={register}>
          <h2>Add a team</h2>
          <Field label="Team">
            <select required value={teamId} onChange={(event) => setTeamId(event.target.value)} disabled={full}>
              <option value="">{full ? 'Tournament is full' : 'Choose a team'}</option>
              {available.map((team) => <option key={team.id} value={team.id}>{team.tag} · {team.name}</option>)}
            </select>
          </Field>
          <Field label={`Seed (optional, 1–${tournament.max_teams})`}>
            <input type="number" min="1" max={tournament.max_teams} value={seed} onChange={(event) => setSeed(event.target.value)} />
          </Field>
          <button type="submit" className="btn btn--primary" disabled={Boolean(busy) || full || !teamId}>
            {busy === 'register' ? 'Adding…' : 'Add team'}
          </button>
        </form>

        <div className="card form">
          <h2>Generate bracket</h2>
          <Field label="Seeding">
            <select value={seeding} onChange={(event) => setSeeding(event.target.value)}>
              <option value="registration_order">Registration order</option>
              <option value="random">Random</option>
              <option value="manual">Manual (use seeds above)</option>
            </select>
          </Field>
          <button type="button" className="btn btn--accent" disabled={Boolean(busy) || registered.length < 2} onClick={generate}>
            {busy === 'generate' ? 'Generating…' : 'Generate bracket'}
          </button>
          {registered.length < 2 && <p className="muted hint">Add at least 2 teams.</p>}
        </div>
      </div>
    </div>
  )
}

export default function ManageTournamentPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [state, setState] = useState({ loading: true })
  const [error, setError] = useState(null)
  const [selected, setSelected] = useState(null)
  const [busy, setBusy] = useState('')

  const load = useCallback(async () => {
    try {
      const [tournament, registered] = await Promise.all([
        api(`/tournaments/${id}`),
        api(`/tournaments/${id}/teams?per_page=100`),
      ])
      const t = tournament.data
      const [allTeams, bracket, standings] = await Promise.all([
        t.status === 'draft' ? api('/teams?per_page=100') : null,
        t.status === 'draft' ? null : api(`/tournaments/${id}/bracket`),
        api(`/tournaments/${id}/standings`),
      ])
      setState({
        loading: false,
        tournament: t,
        registered: registered.data,
        allTeams: allTeams?.data ?? [],
        bracket: bracket?.data ?? null,
        standings: standings.data,
      })
      return t
    } catch (e) {
      setState({ loading: false, loadError: e })
    }
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  async function handleResultSaved() {
    const wasCompleted = state.tournament.status === 'completed'
    const fresh = await load()
    setSelected(null)
    if (!wasCompleted && fresh?.status === 'completed') {
      celebrate()
    }
  }

  async function action(label, confirmText, request, after) {
    if (!window.confirm(confirmText)) return
    setBusy(label)
    setError(null)
    try {
      await request()
      await after()
    } catch (e) {
      setError(e)
    } finally {
      setBusy('')
    }
  }

  if (state.loading) {
    return <Spinner label="Loading tournament…" />
  }
  if (state.loadError) {
    return (
      <section className="page">
        <Alert>{state.loadError.message}</Alert>
        <Link to="/manage" className="back-link">← Back to tournaments</Link>
      </section>
    )
  }

  const { tournament, registered, allTeams, bracket, standings } = state

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <Link to="/manage" className="back-link">← My tournaments</Link>
          <h1>{tournament.name}</h1>
          <p className="muted">{tournament.game} · {tournament.max_teams} slots <StatusBadge status={tournament.status} /></p>
        </div>
        <div className="actions">
          <Link to={`/tournaments/${tournament.id}`} className="btn btn--ghost">Public view</Link>
          {tournament.status !== 'draft' && (
            <button
              type="button"
              className="btn btn--ghost"
              disabled={Boolean(busy)}
              onClick={() => action('reset', 'Reset the bracket? All matches will be deleted.', () => api(`/tournaments/${id}/bracket`, { method: 'DELETE' }), load)}
            >
              {busy === 'reset' ? 'Resetting…' : 'Reset bracket'}
            </button>
          )}
          <button
            type="button"
            className="btn btn--danger"
            disabled={Boolean(busy)}
            onClick={() => action('delete', 'Delete this tournament?', () => api(`/tournaments/${id}`, { method: 'DELETE' }), () => navigate('/manage'))}
          >
            {busy === 'delete' ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      {error && <Alert onClose={() => setError(null)}>{error.message}</Alert>}

      {tournament.champion && (
        <div className="champion-banner champion-banner--big">🏆 {tournament.champion.name} won the tournament!</div>
      )}

      {tournament.status === 'draft' ? (
        <Registration tournament={tournament} registered={registered} allTeams={allTeams} onChanged={load} />
      ) : (
        <>
          <h2>Bracket <span className="muted hint">click a match to enter or fix its result</span></h2>
          <Bracket bracket={bracket} onSelectMatch={setSelected} />
        </>
      )}

      <h2>Standings</h2>
      <StandingsTable rows={standings} />

      {selected && <ScoreModal match={selected} onClose={() => setSelected(null)} onSaved={handleResultSaved} />}
    </section>
  )
}
