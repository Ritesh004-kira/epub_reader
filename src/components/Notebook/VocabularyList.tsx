import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import { BookA } from 'lucide-react';

export default function VocabularyList() {
    const vocabulary = useLiveQuery(
        () => db.vocabulary.orderBy('createdAt').reverse().toArray()
    );

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center">
                <BookA className="w-5 h-5 text-purple-500 mr-2" />
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">Vocabulary</h2>
            </div>

            <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[600px] overflow-y-auto">
                {vocabulary?.map(word => (
                    <div key={word.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <div className="flex items-baseline justify-between mb-1">
                            <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">{word.word}</h3>
                            <span className="text-xs text-gray-400">{new Date(word.createdAt).toLocaleDateString()}</span>
                        </div>
                        {word.definition ? (
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{word.definition}</p>
                        ) : (
                            <p className="text-sm text-yellow-600 dark:text-yellow-500 italic mb-2">Definition pending...</p>
                        )}
                        <p className="text-xs text-gray-500 dark:text-gray-500 italic truncate">
                            Context: "...{word.context}..."
                        </p>
                    </div>
                ))}

                {vocabulary?.length === 0 && (
                    <div className="p-8 text-center text-gray-500 text-sm">
                        No words saved yet.
                    </div>
                )}
            </div>
        </div>
    );
}
