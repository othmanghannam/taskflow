import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function validate(form) {
  const errors = {}
  if (!form.fullName.trim()) errors.fullName = 'Le nom est obligatoire'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) errors.email = 'E-mail invalide'
  if (form.password.length < 8) errors.password = '8 caractères minimum'
  if (form.confirm !== form.password) errors.confirm = 'Les mots de passe ne correspondent pas'
  return errors
}

export default function RegisterPage() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ fullName: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to="/" replace />

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(form) // 1. vérification côté front, pour le confort
    setErrors(errs)
    if (Object.keys(errs).length > 0) return
    setSending(true)
    try {
      const { confirm: _confirm, ...data } = form // on n'envoie pas la confirmation au serveur
      await register(data)
      navigate('/')
    } catch (err) {
      // 2. erreurs renvoyées par le serveur (par exemple e-mail déjà pris)
      setErrors(err.response?.data?.errors ?? { global: 'Inscription impossible, réessaie.' })
    } finally {
      setSending(false)
    }
  }

  const field = (name, label, type = 'text') => (
    <div className="field">
      <label htmlFor={`reg-${name}`}>{label}</label>
      <input id={`reg-${name}`} name={name} type={type} value={form[name]} onChange={change}
             aria-invalid={!!errors[name]} />
      {errors[name] && <p className="error">{errors[name]}</p>}
    </div>
  )

  return (
    <main className="auth">
      <div className="auth__card">
        <h1>Créer un compte</h1>
        <form onSubmit={handleSubmit} noValidate>
          {field('fullName', 'Nom complet')}
          {field('email', 'E-mail', 'email')}
          {field('password', 'Mot de passe (8 caractères minimum)', 'password')}
          {field('confirm', 'Confirmer le mot de passe', 'password')}
          {errors.global && <p className="error">{errors.global}</p>}
          <button className="primary wide" disabled={sending}>{sending ? 'Création…' : 'Créer mon compte'}</button>
        </form>
        <p className="muted">Déjà inscrit ? <Link to="/login">Se connecter</Link></p>
      </div>
    </main>
  )
}
