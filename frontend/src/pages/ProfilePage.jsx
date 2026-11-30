import { useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import Alert from '../components/Alert'
import Field from '../components/Field'

function UsernameForm() {
  const { user, setUser } = useAuth()
  const [username, setUsername] = useState(user.username)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess('')
    try {
      const response = await api('/auth/me', { method: 'PATCH', body: { username } })
      setUser(response.data)
      setSuccess('Username updated.')
    } catch (e) {
      setError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Change username</h2>
      <Alert type="success">{success}</Alert>
      {error && !Object.keys(error.errors).length && <Alert>{error.message}</Alert>}
      <Field label="New username" error={error?.errors.username?.[0]}>
        <input required minLength={3} maxLength={30} value={username} onChange={(event) => setUsername(event.target.value)} />
      </Field>
      <button type="submit" className="btn btn--primary" disabled={saving || username === user.username}>
        {saving ? 'Saving…' : 'Save username'}
      </button>
    </form>
  )
}

function PasswordForm() {
  const empty = { current_password: '', password: '', password_confirmation: '' }
  const [form, setForm] = useState(empty)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setSuccess('')
    try {
      await api('/auth/me/password', { method: 'PUT', body: form })
      setForm(empty)
      setSuccess('Password changed.')
    } catch (e) {
      setError(e)
    } finally {
      setSaving(false)
    }
  }

  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  return (
    <form className="card form" onSubmit={handleSubmit}>
      <h2>Change password</h2>
      <Alert type="success">{success}</Alert>
      {error && !Object.keys(error.errors).length && <Alert>{error.message}</Alert>}
      <Field label="Current password" error={error?.errors.current_password?.[0]}>
        <input type="password" autoComplete="current-password" required value={form.current_password} onChange={change('current_password')} />
      </Field>
      <Field label="New password (min 8 characters)" error={error?.errors.password?.[0]}>
        <input type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={change('password')} />
      </Field>
      <Field label="Repeat new password">
        <input type="password" autoComplete="new-password" required value={form.password_confirmation} onChange={change('password_confirmation')} />
      </Field>
      <button type="submit" className="btn btn--primary" disabled={saving}>{saving ? 'Saving…' : 'Change password'}</button>
    </form>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <section className="page">
      <h1>Profile</h1>
      <div className="card profile">
        <div className="profile__avatar">{user.username.slice(0, 1).toUpperCase()}</div>
        <dl className="profile__info">
          <dt>Username</dt>
          <dd>@{user.username}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Member since</dt>
          <dd>{new Date(user.created_at).toLocaleDateString()}</dd>
          <dt>Player profile</dt>
          <dd>
            {user.player
              ? <>{user.player.nickname}{user.player.team ? ` · ${user.player.team.name} (${user.player.team.tag})` : ' · free agent'}</>
              : <span className="muted">not linked</span>}
          </dd>
        </dl>
      </div>
      <div className="grid-2">
        <UsernameForm />
        <PasswordForm />
      </div>
    </section>
  )
}
