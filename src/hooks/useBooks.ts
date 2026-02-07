import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import { parseEpub } from '../services/epubParser';

export function useBooks() {
    const books = useLiveQuery(() => db.books.orderBy('lastReadAt').reverse().toArray());
    return { books };
}

export function useBookActions() {
    const addBook = async (file: File) => {
        try {
            const { title, author, coverBlob } = await parseEpub(file);

            let coverUrlString = '';
            if (coverBlob) {
                coverUrlString = await blobToBase64(coverBlob);
            }

            await db.books.add({
                title,
                author,
                data: file,
                coverUrl: coverUrlString,
                progress: 0,
                addedAt: new Date(),
                lastReadAt: new Date() // default to now so it appears at top
            });
        } catch (error) {
            console.error('Failed to add book', error);
            throw error;
        }
    };

    const deleteBook = async (id: number) => {
        await db.books.delete(id);
    };

    const updateProgress = async (id: number, cfi: string, progress: number) => {
        await db.books.update(id, {
            currentCfi: cfi,
            progress,
            lastReadAt: new Date()
        });
    }

    return { addBook, deleteBook, updateProgress };
}

function blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
    });
}
