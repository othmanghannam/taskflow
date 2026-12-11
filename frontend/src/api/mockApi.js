// FAUSSE API : elle imite exactement le futur back-end Spring Boot
// (mêmes données, mêmes formats de réponse, mêmes erreurs).
// Les données sont gardées dans le localStorage du navigateur.
// Elle sera remplacée par la vraie API en passant VITE_USE_MOCK à false.

const DB_KEY = 'taskflow-mock-db'
const DELAY_MS = 300

const emptyDb = () => ({ users: [], tasks: [], nextUserId: 1, nextTaskId: 1 })
const loadDb = () => JSON.parse(localStorage.getItem(DB_KEY)) ?? emptyDb()
const saveDb = (db) => localStorage.setItem(DB_KEY, JSON.stringify(db))
const wait = () => new Promise((resolve) => setTimeout(resolve, DELAY_MS))

// Fabrique une erreur au même format qu'une erreur axios venant de Spring
function apiError(status, message, errors = {}) {
  const error = new Error(message)
  error.response = { status, data: { status, message, errors, timestamp: new Date().toISOString() } }
  return error
}

function today() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

const makeToken = (email) => 'mock.' + btoa(encodeURIComponent(email))

function currentEmail() {
  const token = localStorage.getItem('token')
  if (!token?.startsWith('mock.')) throw apiError(401, 'Non connecté')
  return decodeURIComponent(atob(token.slice(5)))
}

function validateTask(task, { isCreation }) {
  const errors = {}
  if (!task.title?.trim()) errors.title = 'Le titre est obligatoire'
  else if (task.title.length > 100) errors.title = '100 caractères maximum'
  if (task.description && task.description.length > 1000) errors.description = '1000 caractères maximum'
  if (isCreation && task.dueDate && task.dueDate < today()) {
    errors.dueDate = "La date doit être aujourd'hui ou plus tard"
  }
  if (Object.keys(errors).length > 0) throw apiError(400, 'Données invalides', errors)
}

// On ne renvoie jamais le champ interne ownerEmail (comme un DTO côté Spring)
const toResponse = ({ ownerEmail: _ownerEmail, ...task }) => task

function findOwnedTask(db, id, email) {
  const task = db.tasks.find((t) => t.id === Number(id) && t.ownerEmail === email)
  if (!task) throw apiError(404, `Tâche ${id} introuvable`)
  return task
}

export const mockAuth = {
  async register({ email, password, fullName }) {
    await wait()
    const errors = {}
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? '')) errors.email = 'E-mail invalide'
    if (!password || password.length < 8) errors.password = '8 caractères minimum'
    if (!fullName?.trim()) errors.fullName = 'Le nom est obligatoire'
    if (Object.keys(errors).length > 0) throw apiError(400, 'Données invalides', errors)

    const db = loadDb()
    if (db.users.some((u) => u.email === email)) {
      throw apiError(409, `L'e-mail ${email} est déjà utilisé`, { email: 'Cet e-mail est déjà utilisé' })
    }
    // Mot de passe en clair UNIQUEMENT dans cette fausse API locale.
    // Le vrai back-end le hachera avec BCrypt.
    db.users.push({ id: db.nextUserId++, email, password, fullName: fullName.trim() })
    saveDb(db)
    return { token: makeToken(email), email, fullName: fullName.trim() }
  },

  async login(email, password) {
    await wait()
    const user = loadDb().users.find((u) => u.email === email && u.password === password)
    if (!user) throw apiError(401, 'E-mail ou mot de passe incorrect')
    return { token: makeToken(email), email: user.email, fullName: user.fullName }
  },
}

export const mockTasks = {
  // Même réponse paginée que Spring : { content: [...], page: {...} }
  async list({ status, page = 0, size = 10 } = {}) {
    await wait()
    const email = currentEmail()
    let tasks = loadDb().tasks.filter((t) => t.ownerEmail === email)
    if (status) tasks = tasks.filter((t) => t.status === status)
    tasks.sort((a, b) => b.id - a.id) // les plus récentes d'abord
    const content = tasks.slice(page * size, (page + 1) * size).map(toResponse)
    return {
      content,
      page: { size, number: page, totalElements: tasks.length, totalPages: Math.ceil(tasks.length / size) },
    }
  },

  async create(data) {
    await wait()
    const email = currentEmail()
    validateTask(data, { isCreation: true })
    const db = loadDb()
    const task = {
      id: db.nextTaskId++,
      title: data.title.trim(),
      description: data.description ?? null,
      status: data.status ?? 'TODO',
      dueDate: data.dueDate || null,
      createdAt: new Date().toISOString(),
      ownerEmail: email,
    }
    db.tasks.push(task)
    saveDb(db)
    return toResponse(task)
  },

  async update(id, data) {
    await wait()
    const email = currentEmail()
    const db = loadDb()
    const task = findOwnedTask(db, id, email)
    validateTask(data, { isCreation: false })
    task.title = data.title.trim()
    task.description = data.description ?? null
    task.dueDate = data.dueDate || null
    if (data.status) task.status = data.status
    saveDb(db)
    return toResponse(task)
  },

  async remove(id) {
    await wait()
    const email = currentEmail()
    const db = loadDb()
    const task = findOwnedTask(db, id, email)
    db.tasks = db.tasks.filter((t) => t !== task)
    saveDb(db)
  },
}
