function TeamRow({ match, slot }) {
  const team = match[`team${slot}`]
  const score = match[`team${slot}_score`]
  const isWinner = team && match.winner_id === team.id
  const isLoser = team && match.winner_id && match.winner_id !== team.id

  const classes = ['slot']
  if (isWinner) classes.push('slot--winner')
  if (isLoser) classes.push('slot--loser')
  if (!team) classes.push('slot--empty')

  return (
    <div className={classes.join(' ')}>
      <span className="slot__tag">{team?.tag ?? ''}</span>
      <span className="slot__name">{team ? team.name : match.status === 'bye' && slot === 2 ? 'bye' : 'TBD'}</span>
      <span className="slot__score">{score ?? ''}</span>
    </div>
  )
}

function MatchCard({ match, onSelect }) {
  const playable = onSelect && (match.status === 'ready' || match.status === 'completed')

  return (
    <button
      type="button"
      className={`match match--${match.status}${playable ? ' match--playable' : ''}`}
      onClick={playable ? () => onSelect(match) : undefined}
      disabled={!playable}
      title={playable ? 'Click to enter the result' : undefined}
    >
      <TeamRow key={`1-${match.team1?.id ?? 'none'}`} match={match} slot={1} />
      <TeamRow key={`2-${match.team2?.id ?? 'none'}`} match={match} slot={2} />
    </button>
  )
}

function pairs(matches) {
  const result = []
  for (let i = 0; i < matches.length; i += 2) {
    result.push(matches.slice(i, i + 2))
  }
  return result
}

export default function Bracket({ bracket, onSelectMatch }) {
  const lastRound = bracket.rounds.length

  return (
    <div className="bracket-scroll">
      <div className="bracket">
        {bracket.rounds.map((round) => (
          <div key={round.round} className="bracket__round">
            <div className="bracket__title">{round.name}</div>
            <div className="bracket__matches">
              {round.round === lastRound
                ? round.matches.map((match) => (
                    <div key={match.id} className="bracket__cell bracket__cell--final">
                      <MatchCard match={match} onSelect={onSelectMatch} />
                    </div>
                  ))
                : pairs(round.matches).map((pair) => (
                    <div key={pair[0].id} className="bracket__pair">
                      {pair.map((match) => (
                        <div key={match.id} className="bracket__cell">
                          <MatchCard match={match} onSelect={onSelectMatch} />
                        </div>
                      ))}
                    </div>
                  ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
