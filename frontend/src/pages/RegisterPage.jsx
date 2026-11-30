import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import Alert from '../components/Alert'
import Field from '../components/Field'

export default function RegisterPage() {
  const { register } = useAuth()
  const [form, setForm] = useState({ username: '', email: '', password: '', password_confirmation: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await register(form)
    } catch (e) {
      setError(e)
      setSubmitting(false)
    }
  }

  const change = (key) => (event) => setForm({ ...form, [key]: event.target.value })

  return (
    <section className="page page--narrow">
      <form className="card form" onSubmit={handleSubmit}>
        <h1>Sign up</h1>
        {error && !Object.keys(error.errors).length && <Alert>{error.message}</Alert>}
        <Field label="Username" error={error?.errors.username?.[0]}>
          <input autoComplete="username" required minLength={3} maxLength={30} value={form.username} onChange={change('username')} />
        </Field>
        <Field label="Email" error={error?.errors.email?.[0]}>
          <input type="email" autoComplete="email" required value={form.email} onChange={change('email')} />
        </Field>
        <Field label="Password (min 8 characters)" error={error?.errors.password?.[0]}>
          <input type="password" autoComplete="new-password" required minLength={8} value={form.password} onChange={change('password')} />
        </Field>
        <Field label="Repeat password">
          <input type="password" autoComplete="new-password" required value={form.password_confirmation} onChange={change('password_confirmation')} />
        </Field>
        <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
        <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
      </form>
    </section>
  )
}
