import { Link } from 'react-router-dom'
import { useApi } from '../api/useApi'
import Alert from '../components/Alert'
import Spinner from '../components/Spinner'
import StatusBadge from '../components/StatusBadge'
import { useAuth } from '../auth/AuthContext'

export default function HomePage() {
  const { user } = useAuth()
  const { data, error, loading } = useApi('/tournaments?per_page=100')

  return (
    <section className="page">
      <div className="hero">
        <h1>Single elimination tournaments</h1>
        <p>Follow every bracket live. {user ? 'Go to Manage to run your own tournament.' : 'Log in to create tournaments and enter results.'}</p>
        {!user && <Link to="/register" className="btn btn--primary">Create an account</Link>}
      </div>

      {loading && <Spinner label="Loading tournaments…" />}
      {error && <Alert>{error.message}</Alert>}

      {data && (
        <div className="cards">
          {data.data.map((tournament) => (
            <Link key={tournament.id} to={`/tournaments/${tournament.id}`} className="card card--link">
              <div className="card__top">
                <StatusBadge status={tournament.status} />
                <span className="muted">{tournament.game}</span>
              </div>
              <h3>{tournament.name}</h3>
              <p className="muted">{tournament.teams_count} / {tournament.max_teams} teams</p>
              {tournament.champion && <p className="champion-line">🏆 {tournament.champion.name}</p>}
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}
