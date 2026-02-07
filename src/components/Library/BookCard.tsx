import { Book as BookIcon, Trash2 } from 'lucide-react';
import type { Book } from '../../types';
import { useBookActions } from '../../hooks/useBooks'; // Assuming deleteBook is exposed there
import { Link } from 'react-router-dom';

interface BookCardProps {
    book: Book;
}

export default function BookCard({ book }: BookCardProps) {
    const { deleteBook } = useBookActions();

    const handleDelete = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (confirm(`Delete "${book.title}"?`)) {
            if (book.id) deleteBook(book.id);
        }
    };

    return (
        <Link to={`/read/${book.id}`} className="group relative bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col items-center p-4">
            <div className="w-full aspect-[2/3] bg-gray-100 dark:bg-gray-700 rounded-lg mb-3 flex items-center justify-center overflow-hidden">
                {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                    <BookIcon className="w-12 h-12 text-gray-400" />
                )}
            </div>

            <div className="w-full text-center">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 truncate" title={book.title}>
                    {book.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                    {book.author}
                </p>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full mt-3 overflow-hidden">
                <div
                    className="h-full bg-blue-500 transition-all duration-300"
                    style={{ width: `${book.progress || 0}%` }}
                />
            </div>

            <button
                onClick={handleDelete}
                className="absolute top-2 right-2 p-2 bg-red-100/80 hover:bg-red-200 text-red-600 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                title="Delete Book"
            >
                <Trash2 className="w-4 h-4" />
            </button>
        </Link>
    );
}
