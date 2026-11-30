import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { useApi } from '../api/useApi'
import Alert from '../components/Alert'
import Field from '../components/Field'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'

function CreateTournamentForm() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', game: '', max_teams: '8', starts_at: '' })
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const response = await api('/tournaments', {
        method: 'POST',
        body: { ...form, max_teams: Number(form.max_teams), starts_at: form.starts_at || null },
      })
      navigate(`/manage/tournaments/${response.data.id}`)
    } catch (e) {
      setError(e)
      setSaving(false)
    }
  }

  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>New tournament</h2>
      {error && !Object.keys(error.errors).length && <Alert>{error.message}</Alert>}
      <Field label="Name" error={error?.errors.name?.[0]}>
        <input required maxLength={100} value={form.name} onChange={change('name')} placeholder="Winter Cup 2027" />
      </Field>
      <Field label="Game" error={error?.errors.game?.[0]}>
        <input required maxLength={50} value={form.game} onChange={change('game')} placeholder="Counter-Strike 2" />
      </Field>
      <Field label="Max teams" error={error?.errors.max_teams?.[0]}>
        <select value={form.max_teams} onChange={change('max_teams')}>
          {[4, 8, 16, 32].map((size) => <option key={size} value={size}>{size}</option>)}
        </select>
      </Field>
      <Field label="Starts at (optional)" error={error?.errors.starts_at?.[0]}>
        <input type="datetime-local" value={form.starts_at} onChange={change('starts_at')} />
      </Field>
      <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Creating…' : 'Create tournament'}</button>
    </form>
  )
}

export default function ManagePage() {
  const { data, error, loading } = useApi('/tournaments?per_page=100')

  return (
    <section className="page">
      <h1>Manage tournaments</h1>
      <div className="manage-layout">
        <div>
          {loading && <Spinner label="Loading tournaments…" />}
          {error && <Alert>{error.message}</Alert>}
          {data && (
            <ul className="list">
              {data.data.map((tournament) => (
                <li key={tournament.id}>
                  <Link to={`/manage/tournaments/${tournament.id}`} className="list__item">
                    <span>
                      <strong>{tournament.name}</strong>
                      <span className="muted"> · {tournament.game} · {tournament.teams_count}/{tournament.max_teams}</span>
                    </span>
                    <StatusBadge status={tournament.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <CreateTournamentForm />
      </div>
    </section>
  )
}
