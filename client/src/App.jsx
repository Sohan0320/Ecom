import { useState } from 'react'
import './App.css'

const API_URL = 'http://localhost:5001/api/auth'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to request a reset link')
      }

      setMessage(result.data?.message || 'Password reset email sent.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={submit}>
        <h1>Forgot password</h1>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Sending...' : 'Send reset link'}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </main>
  )
}

function ResetPassword() {
  const token = new URLSearchParams(window.location.search).get('token')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setMessage('')

    try {
      const response = await fetch(`${API_URL}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword })
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.message || 'Unable to reset password')
      }

      setMessage(result.data?.message || 'Password reset successfully.')
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-form" onSubmit={submit}>
        <h1>Reset password</h1>
        {!token && <p role="alert">The reset link is missing or invalid.</p>}
        <label htmlFor="new-password">New password</label>
        <input
          id="new-password"
          type="password"
          minLength={8}
          maxLength={120}
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          required
        />
        <button type="submit" disabled={submitting || !token}>
          {submitting ? 'Resetting...' : 'Reset password'}
        </button>
        {message && <p role="status">{message}</p>}
      </form>
    </main>
  )
}

function App() {
  if (window.location.pathname === '/forgot-password') {
    return <ForgotPassword />
  }

  if (window.location.pathname === '/reset-password') {
    return <ResetPassword />
  }

  return (
    <main className="auth-page">
      <h1>SmartCart AI</h1>
      <a href="/forgot-password">Forgot password</a>
    </main>
  )
}

export default App
