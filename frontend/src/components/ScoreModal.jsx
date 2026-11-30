import { useState } from 'react'
import { api } from '../api/client'
import Alert from './Alert'
import Field from './Field'
import Modal from './Modal'

export default function ScoreModal({ match, onClose, onSaved }) {
  const [scores, setScores] = useState({
    team1_score: match.team1_score ?? '',
    team2_score: match.team2_score ?? '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const response = await api(`/matches/${match.id}/result`, {
        method: 'PUT',
        body: { team1_score: Number(scores.team1_score), team2_score: Number(scores.team2_score) },
      })
      onSaved(response.data)
    } catch (e) {
      setError(e)
      setSaving(false)
    }
  }

  const change = (key) => (event) => setScores({ ...scores, [key]: event.target.value })

  return (
    <Modal title={match.status === 'completed' ? 'Fix the result' : 'Enter the result'} onClose={onClose}>
      <form className="form" onSubmit={handleSubmit}>
        {error && !Object.keys(error.errors).length && <Alert>{error.message}</Alert>}
        <div className="score-inputs">
          <Field label={match.team1.name} error={error?.errors.team1_score?.[0]}>
            <input type="number" min="0" max="999" required value={scores.team1_score} onChange={change('team1_score')} autoFocus />
          </Field>
          <span className="score-inputs__vs">vs</span>
          <Field label={match.team2.name} error={error?.errors.team2_score?.[0]}>
            <input type="number" min="0" max="999" required value={scores.team2_score} onChange={change('team2_score')} />
          </Field>
        </div>
        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Saving…' : 'Save result'}</button>
        </div>
      </form>
    </Modal>
  )
}
