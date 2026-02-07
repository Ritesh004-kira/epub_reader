import { db } from '../db/database';
import { supabase } from '../lib/supabase';

class SyncService {

    constructor() {
        window.addEventListener('online', () => this.syncAll());
    }

    async syncAll() {
        if (!navigator.onLine) return;
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return; // Must be logged in

        console.log('Starting sync for user:', user.email);

        await this.syncBooks(user.id);
        await this.syncAnnotations(user.id);
        await this.syncVocabulary(user.id);

        console.log('Sync complete.');
    }

    async syncBooks(userId: string) {
        // PUSH Books
        const unsyncedBooks = await db.books.where('synced').equals(0).toArray(); // dexie bools are 0/1? No, we used number.
        // Actually dexie queries can be tricky with undefined. 
        // Let's filter manually if needed or rely on index.  
        // In db.ts: books: '... synced, updatedAt'

        // Push
        for (const book of unsyncedBooks) {
            const payload = {
                user_id: userId,
                title: book.title,
                author: book.author,
                cover_url: book.coverUrl, // Base64 string might be too large for text column? Text is unlimited in Postgres usually.
                progress: book.progress,
                last_read_at: book.lastReadAt,
                current_cfi: book.currentCfi,
                updated_at: new Date()
            };

            if (!book.supabaseId) {
                const { data, error } = await supabase.from('books').insert([payload]).select().single();
                if (!error && data) {
                    await db.books.update(book.id!, { supabaseId: data.id, synced: 1, updatedAt: new Date() });
                }
            } else {
                const { error } = await supabase.from('books').update(payload).eq('id', book.supabaseId);
                if (!error) {
                    await db.books.update(book.id!, { synced: 1, updatedAt: new Date() });
                }
            }
        }
    }

    async syncAnnotations(userId: string) {
        const unsyncedNotes = await db.annotations.where('synced').equals(0).toArray();

        for (const note of unsyncedNotes) {
            // Get parent book's supabase ID
            const book = await db.books.get(note.bookId);
            if (!book || !book.supabaseId) continue; // Can't sync note if book isn't synced yet

            const payload = {
                user_id: userId,
                book_id: book.supabaseId,
                type: note.type,
                cfi_range: note.cfiRange,
                text: note.text,
                note: note.note,
                color: note.color,
                created_at: note.createdAt,
                updated_at: new Date()
            };

            if (!note.supabaseId) {
                const { data, error } = await supabase.from('annotations').insert([payload]).select().single();
                if (!error && data) {
                    await db.annotations.update(note.id!, { supabaseId: data.id, synced: 1, updatedAt: new Date() });
                }
            } else {
                const { error } = await supabase.from('annotations').update(payload).eq('id', note.supabaseId);
                if (!error) {
                    await db.annotations.update(note.id!, { synced: 1, updatedAt: new Date() });
                }
            }
        }
    }

    async syncVocabulary(userId: string) {
        const unsyncedVocab = await db.vocabulary.where('synced').equals(0).toArray();

        for (const word of unsyncedVocab) {
            const book = await db.books.get(word.bookId);
            if (!book || !book.supabaseId) continue;

            const payload = {
                user_id: userId,
                book_id: book.supabaseId,
                word: word.word,
                context: word.context,
                definition: word.definition,
                created_at: word.createdAt,
                updated_at: new Date()
            };

            if (!word.supabaseId) {
                const { data, error } = await supabase.from('vocabulary').insert([payload]).select().single();
                if (!error && data) {
                    await db.vocabulary.update(word.id!, { supabaseId: data.id, synced: 1, updatedAt: new Date() });
                }
            } else {
                const { error } = await supabase.from('vocabulary').update(payload).eq('id', word.supabaseId);
                if (!error) {
                    await db.vocabulary.update(word.id!, { synced: 1, updatedAt: new Date() });
                }
            }
        }
    }
}

export const syncService = new SyncService();
