import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Trash2, ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import VocabularyList from './VocabularyList';

export default function Notebook() {
    const [searchTerm, setSearchTerm] = useState('');

    const annotations = useLiveQuery(
        () => db.annotations.orderBy('createdAt').reverse().toArray()
    );

    const books = useLiveQuery(
        () => db.books.toArray()
    );

    const bookMap = new Map(books?.map(b => [b.id!, b]));

    const filteredAnnotations = annotations?.filter(note => {
        const book = bookMap.get(note.bookId);
        const matchesSearch = note.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (note.note && note.note.toLowerCase().includes(searchTerm.toLowerCase())) ||
            (book && book.title.toLowerCase().includes(searchTerm.toLowerCase()));
        return matchesSearch;
    });

    const handleDelete = async (id: number) => {
        if (confirm('Delete this highlight?')) {
            await db.annotations.delete(id);
        }
    };

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden text-gray-900 dark:text-gray-100">

            {/* Sidebar / Left Panel */}
            <div className="w-1/3 min-w-[300px] border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-y-auto hidden md:block">
                <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                    <Link to="/" className="flex items-center text-gray-500 hover:text-blue-500 transition-colors">
                        <ArrowLeft className="w-5 h-5 mr-2" />
                        Back to Library
                    </Link>
                </div>
                <div className="p-6">
                    <h2 className="text-xl font-bold mb-4">Reading Stats</h2>
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
                            <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Books</p>
                            <p className="text-2xl font-bold">{books?.length || 0}</p>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl">
                            <p className="text-sm text-green-600 dark:text-green-400 font-medium">Highlights</p>
                            <p className="text-2xl font-bold">{annotations?.length || 0}</p>
                        </div>
                    </div>

                    <VocabularyList />
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <header className="h-20 flex items-center px-8 border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mr-8">Notebook</h1>

                    <div className="flex-1 relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Search highlights..."
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <div className="ml-auto md:hidden">
                        <Link to="/" className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-8 space-y-6">
                    {filteredAnnotations?.map(note => {
                        const book = bookMap.get(note.bookId);

                        return (
                            <div key={note.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all group">
                                <div className="flex items-start justify-between mb-4">
                                    <Link to={`/read/${note.bookId}`} className="flex items-center text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline">
                                        <BookOpen className="w-4 h-4 mr-2" />
                                        {book?.title || 'Unknown Book'}
                                    </Link>
                                    <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <span className="text-xs text-gray-400">{new Date(note.createdAt).toLocaleDateString()}</span>
                                        <button onClick={() => handleDelete(note.id!)} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/30 rounded text-gray-400 hover:text-red-500 transition-colors">
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <blockquote className={`pl-4 border-l-4 border-${note.color === 'yellow' ? 'yellow-400' : 'blue-400'} italic text-lg text-gray-800 dark:text-gray-200 leading-relaxed font-serif`}>
                                    "{note.text}"
                                </blockquote>

                                {note.note && (
                                    <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/30 p-4 rounded-lg">
                                        {note.note}
                                    </div>
                                )}
                            </div>
                        );
                    })}

                    {filteredAnnotations?.length === 0 && (
                        <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                            <BookOpen className="w-12 h-12 mb-4 opacity-20" />
                            <p>No highlights found.</p>
                            <Link to="/" className="mt-4 text-blue-500 hover:underline">Start Reading</Link>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
