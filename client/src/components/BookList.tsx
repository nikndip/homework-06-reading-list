import type { Book } from '../types'

interface BookListProps {
  books: Book[]
}

export default function BookList({ books }: BookListProps) {
  return (
    <ul className="book-list">
      {books.map((book) => <li key={book.id}>{book.title}</li>)}
    </ul>
  )
}
