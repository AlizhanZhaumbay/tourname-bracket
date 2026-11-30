import { Link, useParams } from 'react-router-dom'
import { useApi } from '../api/useApi'
import Alert from '../components/Alert'
import Bracket from '../components/Bracket'
import Spinner from '../components/Spinner'
import StandingsTable from '../components/StandingsTable'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../auth/AuthContext'

export default function TournamentPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const tournament = useApi(`/tournaments/${id}`)
  const bracket = useApi(`/tournaments/${id}/bracket`)
  const standings = useApi(`/tournaments/${id}/standings`)

  if (tournament.loading) {
    return <Spinner label="Loading tournament…" />
  }
  if (tournament.error) {
    return <section className="page"><Alert>{tournament.error.message}</Alert></section>
  }

  const t = tournament.data.data

  return (
    <section className="page">
      <div className="page__header">
        <div>
          <Link to="/" className="back-link">← All tournaments</Link>
          <h1>{t.name}</h1>
          <p className="muted">{t.game} · {t.teams_count}/{t.max_teams} teams <StatusBadge status={t.status} /></p>
        </div>
        {user && <Link to={`/manage/tournaments/${t.id}`} className="btn btn--primary">Manage</Link>}
      </div>

      {t.champion && <div className="champion-banner">🏆 Champion: <strong>{t.champion.name}</strong></div>}

      <h2>Bracket</h2>
      {bracket.loading && <Spinner label="Loading bracket…" />}
      {bracket.error && <p className="muted">{bracket.error.status === 404 ? 'The bracket has not been generated yet.' : bracket.error.message}</p>}
      {bracket.data && <Bracket bracket={bracket.data.data} />}

      <h2>Standings</h2>
      {standings.loading && <Spinner label="Loading standings…" />}
      {standings.error && <Alert>{standings.error.message}</Alert>}
      {standings.data && <StandingsTable rows={standings.data.data} />}
    </section>
  )
}
