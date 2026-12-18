import { useEffect, useState } from 'react'
import BookForm from './components/BookForm'
import BookList from './components/BookList'
import type { Book } from './types'

export default function App() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [search, setSearch] = useState('')
  const searchTerm = search.trim().toLowerCase()
  const visibleBooks = books.filter((book) => book.title.toLowerCase().includes(searchTerm))

  useEffect(() => {
    const controller = new AbortController()

    async function loadBooks() {
      setLoading(true)
      setLoadError('')

      try {
        const response = await fetch('/api/books', { signal: controller.signal })
        if (!response.ok) {
          throw new Error('Не удалось загрузить список книг. Проверьте сервер и повторите попытку.')
        }

        const data: Book[] = await response.json()
        if (!controller.signal.aborted) {
          setBooks(data)
        }
      } catch {
        if (!controller.signal.aborted) {
          setLoadError('Не удалось загрузить список книг. Проверьте сервер и повторите попытку.')
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    void loadBooks()
    return () => controller.abort()
  }, [reloadCount])

  function addBook(book: Book) {
    setBooks((currentBooks) => [...currentBooks, book])
  }

  return (
    <main className="reading-page">
      <header className="page-header">
        <h1>Список книг для чтения</h1>
        <p>Запишите книгу, которую хотите прочитать.</p>
      </header>

      <BookForm onCreated={addBook} disabled={loading || Boolean(loadError)} />

      <section className="book-section" aria-labelledby="books-heading">
        <h2 id="books-heading">Книги</h2>
        <div className="book-search">
          <label htmlFor="book-search">Поиск по названию</label>
          <input
            id="book-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Часть названия книги"
          />
        </div>
        {loading && <p className="status-message" role="status">Загрузка книг...</p>}
        {loadError && (
          <div className="request-error" role="alert">
            <p>{loadError}</p>
            <button type="button" className="button button-secondary" onClick={() => setReloadCount((count) => count + 1)}>
              Повторить загрузку
            </button>
          </div>
        )}
        {!loading && !loadError && books.length === 0 && (
          <p className="status-message" role="status">Список пока пуст. Добавьте первую книгу.</p>
        )}
        {!loading && !loadError && books.length > 0 && visibleBooks.length === 0 && (
          <p className="status-message" role="status">Книги не найдены</p>
        )}
        {visibleBooks.length > 0 && <BookList books={visibleBooks} />}
      </section>
    </main>
  )
}
