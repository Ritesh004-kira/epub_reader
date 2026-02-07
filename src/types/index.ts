
export interface Book {
    id?: number;
    title: string;
    author: string;
    data: Blob;
    coverUrl?: string; // We'll store blobs separately or as dataURLs? Plan says blob in DB. Wait, dexie stores JS objects. Blob is JS object.

    addedAt: Date;
    lastReadAt?: Date;
    currentCfi?: string;  // Reading position
    progress: number;     // 0-100

    // Sync fields
    synced?: number; // 0 (pending) or 1 (synced)
    updatedAt?: Date;
    supabaseId?: string; // UUID from Supabase
}

export interface Annotation {
    id?: number;
    bookId: number;
    type: 'highlight' | 'quote' | 'note';
    cfiRange: string;
    text: string;
    note?: string;
    color: string;
    createdAt: Date;

    // Sync fields
    synced?: number;
    updatedAt?: Date;
    supabaseId?: string;
}

export interface VocabWord {
    id?: number;
    bookId: number;
    word: string;
    context: string;       // Surrounding sentence
    definition?: string;
    isPending: boolean;    // Awaiting online definition
    createdAt: Date;

    // Sync fields
    synced?: number;
    updatedAt?: Date;
    supabaseId?: string;
}

export interface SyncItem {
    id?: number;
    table: string;
    operation: 'create' | 'update' | 'delete';
    recordId: number;
    data: any;
    createdAt: Date;
}
