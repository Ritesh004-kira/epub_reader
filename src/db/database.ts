import Dexie, { type Table } from 'dexie';
import type { Book, Annotation, VocabWord, SyncItem } from '../types';

export class EbookDatabase extends Dexie {
    books!: Table<Book>; // Use Type for table definition
    annotations!: Table<Annotation>;
    vocabulary!: Table<VocabWord>;
    syncQueue!: Table<SyncItem>;

    constructor() {
        super('EbookReaderDB');
        this.version(1).stores({
            books: '++id, title, author, addedAt, lastReadAt',
            annotations: '++id, bookId, type, createdAt',
            vocabulary: '++id, bookId, word, createdAt',
            syncQueue: '++id, table, operation, createdAt',
        });

        // Upgrade for Sync
        this.version(2).stores({
            books: '++id, title, author, addedAt, lastReadAt, synced, updatedAt',
            annotations: '++id, bookId, type, createdAt, synced, updatedAt',
            vocabulary: '++id, bookId, word, createdAt, synced, updatedAt',
            syncQueue: '++id, table, operation, createdAt',
        });

        // Hooks to mark as unsynced on change
        this.books.hook('creating', (_primKey, obj) => {
            obj.synced = 0;
            obj.updatedAt = new Date();
        });
        this.books.hook('updating', (mods: any, _primKey, _obj, _trans) => {
            if (mods.hasOwnProperty('synced')) return; // Don't trigger if we are just syncing
            return { ...mods, synced: 0, updatedAt: new Date() };
        });

        this.annotations.hook('creating', (_primKey, obj) => {
            obj.synced = 0;
            obj.updatedAt = new Date();
        });
        this.annotations.hook('updating', (mods: any, _primKey, _obj, _trans) => {
            if (mods.hasOwnProperty('synced')) return;
            return { ...mods, synced: 0, updatedAt: new Date() };
        });

        this.vocabulary.hook('creating', (_primKey, obj) => {
            obj.synced = 0;
            obj.updatedAt = new Date();
        });
        this.vocabulary.hook('updating', (mods: any, _primKey, _obj, _trans) => {
            if (mods.hasOwnProperty('synced')) return;
            return { ...mods, synced: 0, updatedAt: new Date() };
        });
    }
}

export const db = new EbookDatabase();
