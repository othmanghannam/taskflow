import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to="/" replace /> // déjà connecté

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message ?? 'Connexion impossible')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="auth">
      <div className="auth__card">
        <h1>TaskFlow</h1>
        <p className="muted">Connecte-toi pour retrouver tes tâches.</p>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="login-email">E-mail</label>
            <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="login-password">Mot de passe</label>
            <input id="login-password" type="password" value={password}
                   onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <p className="error">{error}</p>}
          <button className="primary wide" disabled={sending}>{sending ? 'Connexion…' : 'Se connecter'}</button>
        </form>
        <p className="muted">Pas encore de compte ? <Link to="/register">Créer un compte</Link></p>
      </div>
    </main>
  )
}
