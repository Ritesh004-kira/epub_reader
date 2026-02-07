import { useBooks } from '../../hooks/useBooks';
import { Link } from 'react-router-dom';
import UploadBook from './UploadBook';
import BookCard from './BookCard';
import { useSyncStatus } from '../../hooks/useSyncStatus';
import { Cloud, CloudOff, RefreshCw, LogIn } from 'lucide-react';

export default function Library() {
    const { books } = useBooks();
    const { isOnline, user, isSyncing, triggerSync } = useSyncStatus();

    return (
        <div className="container mx-auto px-4 py-8 max-w-5xl">
            <header className="mb-8 flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">My Library</h1>
                    <p className="text-gray-600 dark:text-gray-400">Offline Ebook Reader</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link to="/notebook" className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm font-medium">
                        Notebook
                    </Link>

                    {user ? (
                        <button
                            onClick={triggerSync}
                            disabled={isSyncing || !isOnline}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors border ${isOnline
                                    ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-green-600 dark:text-green-400'
                                    : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-gray-400'
                                }`}
                        >
                            {isSyncing ? (
                                <RefreshCw className="w-4 h-4 animate-spin" />
                            ) : isOnline ? (
                                <Cloud className="w-4 h-4" />
                            ) : (
                                <CloudOff className="w-4 h-4" />
                            )}
                            <span className="text-sm font-medium hidden sm:inline">
                                {isSyncing ? 'Syncing...' : isOnline ? 'Synced' : 'Offline'}
                            </span>
                        </button>
                    ) : (
                        <Link to="/login" className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium">
                            <LogIn className="w-4 h-4" />
                            <span>Login</span>
                        </Link>
                    )}
                </div>
            </header>

            <section className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 mb-12">
                {books?.map((book) => (
                    <BookCard key={book.id} book={book} />
                ))}

                <div className="flex items-center justify-center bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700 min-h-[300px]">
                    <UploadBook />
                </div>
            </section>

            {(!books || books.length === 0) && (
                <div className="text-center py-12 text-gray-500">
                    <p>Start by uploading your first EPUB book.</p>
                </div>
            )}
        </div>
    );
}
