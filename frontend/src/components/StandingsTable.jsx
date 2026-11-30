export default function StandingsTable({ rows }) {
  if (!rows.length) {
    return <p className="muted">No teams registered yet.</p>
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Place</th>
            <th>Team</th>
            <th>Played</th>
            <th>W</th>
            <th>L</th>
            <th>Score</th>
            <th>Diff</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team.id} className={row.placement === 1 ? 'table__row--champion' : undefined}>
              <td>{row.placement ?? <span className="muted">playing</span>}</td>
              <td><strong>{row.team.tag}</strong> {row.team.name}</td>
              <td>{row.played}</td>
              <td>{row.wins}</td>
              <td>{row.losses}</td>
              <td>{row.score_for}:{row.score_against}</td>
              <td className={row.score_diff > 0 ? 'positive' : row.score_diff < 0 ? 'negative' : undefined}>
                {row.score_diff > 0 ? `+${row.score_diff}` : row.score_diff}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
