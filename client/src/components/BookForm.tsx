import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Book } from '../types'

interface BookFormProps {
  onCreated: (book: Book) => void
  disabled: boolean
}

export default function BookForm({ onCreated, disabled }: BookFormProps) {
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState('')
  const sending = useRef(false)
  const titleInputRef = useRef<HTMLInputElement>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (sending.current || disabled) {
      return
    }

    const cleanTitle = title.trim()
    setNotice('')
    if (cleanTitle.length === 0) {
      setError('Введите название книги')
      return
    }

    sending.current = true
    setSaving(true)
    setError('')

    try {
      const response = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: cleanTitle }),
      })
      if (!response.ok) {
        throw new Error('Не удалось добавить книгу')
      }

      const book: Book = await response.json()
      onCreated(book)
      setTitle('')
      setNotice(`Книга «${book.title}» добавлена`)
      titleInputRef.current?.focus()
    } catch {
      setError('Не удалось добавить книгу. Проверьте сервер и повторите попытку.')
    } finally {
      sending.current = false
      setSaving(false)
    }
  }

  return (
    <section className="form-section" aria-labelledby="add-heading">
      <h2 id="add-heading">Добавить книгу</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="book-title">Название книги</label>
        <div className="form-row">
          <input
            ref={titleInputRef}
            id="book-title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Например, Мастер и Маргарита"
            readOnly={saving}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'book-title-error' : undefined}
          />
          <button type="submit" className="button button-primary" disabled={disabled || saving}>
            {saving ? 'Добавление...' : 'Добавить'}
          </button>
        </div>
        {error && <p id="book-title-error" className="field-error" role="alert">{error}</p>}
        <p className="notice" role="status">{notice}</p>
      </form>
    </section>
  )
}
