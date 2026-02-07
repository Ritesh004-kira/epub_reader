import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/database';
import type { Annotation } from '../types';

export function useAnnotations(bookId?: number) {
    const annotations = useLiveQuery(
        () => bookId ? db.annotations.where('bookId').equals(bookId).toArray() : [],
        [bookId]
    );

    const addAnnotation = async (annotation: Omit<Annotation, 'id' | 'createdAt'>) => {
        if (!annotation.bookId) return;
        await db.annotations.add({
            ...annotation,
            createdAt: new Date()
        });
    };

    const removeAnnotation = async (id: number) => {
        await db.annotations.delete(id);
    };

    return { annotations, addAnnotation, removeAnnotation };
}
