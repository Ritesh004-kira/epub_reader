import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';

export function useVocabulary(bookId?: number) {
    const vocabulary = useLiveQuery(
        () => bookId ? db.vocabulary.where('bookId').equals(bookId).toArray() : [],
        [bookId]
    );

    const addWord = async (rawWord: string, context: string) => {
        if (!bookId) return;

        // Clean word: remove punctuation, extra spaces
        const word = rawWord.trim().replace(/[.,/#!$%^&*;:{}=\-_`~()?"']/g, "");

        // Check if word exists
        const existing = await db.vocabulary.where({ bookId, word }).first();
        if (existing) return `Already saved: ${existing.definition ? 'defined' : 'pending'}`;

        let definition = '';
        let isPending = true;

        // Try online fetch
        if (navigator.onLine) {
            try {
                const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data) && data.length > 0 && data[0].meanings?.length > 0) {
                        const meaning = data[0].meanings[0];
                        definition = `(${meaning.partOfSpeech}) ${meaning.definitions[0].definition}`;
                        isPending = false;
                    }
                } else if (res.status === 404) {
                    definition = 'No definition found.';
                    isPending = false;
                }
            } catch (e) {
                console.warn('Dictionary fetch failed', e);
            }
        }

        await db.vocabulary.add({
            bookId,
            word,
            context,
            definition,
            isPending,
            createdAt: new Date()
        });

        return definition || (isPending ? 'Saved for later (Offline)' : 'No definition found');
    };

    return { vocabulary, addWord };
}
