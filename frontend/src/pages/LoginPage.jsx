import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Alert from '../components/Alert'
import Field from '../components/Field'

export default function LoginPage() {
  const { login, sessionMessage } = useAuth()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await login(form.email, form.password)
    } catch (e) {
      setError(e)
      setSubmitting(false)
    }
  }

  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  return (
    <section className="page page--narrow">
      <form className="card form" onSubmit={handleSubmit}>
        <h1>Log in</h1>
        {sessionMessage && <Alert type="info">{sessionMessage}</Alert>}
        {location.state?.from && !sessionMessage && <Alert type="info">Please log in to open this page.</Alert>}
        {error && !Object.keys(error.errors).length && <Alert>{error.message}</Alert>}
        <Field label="Email" error={error?.errors.email?.[0]}>
          <input type="email" autoComplete="email" required value={form.email} onChange={change('email')} />
        </Field>
        <Field label="Password" error={error?.errors.password?.[0]}>
          <input type="password" autoComplete="current-password" required value={form.password} onChange={change('password')} />
        </Field>
        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
        <p className="muted">No account? <Link to="/register">Sign up</Link></p>
        <p className="muted hint">Demo account: demo@example.com / password</p>
      </form>
    </section>
  )
}
