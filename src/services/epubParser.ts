import ePub from 'epubjs';

export interface ParsedBook {
    title: string;
    author: string;
    coverBlob?: Blob;
}

export async function parseEpub(file: File): Promise<ParsedBook> {
    const arrayBuffer = await file.arrayBuffer();
    const book = ePub(arrayBuffer);

    await book.ready;
    const { title, creator } = await book.loaded.metadata;

    // extracting cover
    // book.coverUrl() might return a blob url or path. 
    // To get actual blob, we can use book.archive.get(coverPath) if available.
    // But easier: Render cover to canvas or fetch blob url.
    let coverBlob: Blob | undefined;

    try {
        const coverUrl = await book.coverUrl();
        if (coverUrl) {
            const response = await fetch(coverUrl);
            coverBlob = await response.blob();
        }
    } catch (e) {
        console.warn('Failed to extract cover', e);
    }

    return {
        title: title || 'Untitled',
        author: creator || 'Unknown Author',
        coverBlob
    };
}
