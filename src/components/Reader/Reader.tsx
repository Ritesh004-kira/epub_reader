import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import ePub from 'epubjs';
import { db } from '../../db/database';
import type { Book } from '../../types';
import { ArrowLeft, Menu, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import TableOfContents from './TableOfContents';
import SelectionMenu from './SelectionMenu';
import ReaderSettings from './ReaderSettings'; // Import
import { useSelection } from '../../hooks/useSelection';
import { useAnnotations } from '../../hooks/useAnnotations';
import { useVocabulary } from '../../hooks/useVocabulary';

export default function Reader() {
    const { id } = useParams<{ id: string }>();
    const bookId = id ? parseInt(id, 10) : undefined;

    const [bookRecord, setBookRecord] = useState<Book | null>(null);
    const [toc, setToc] = useState<any[]>([]);

    const [showToc, setShowToc] = useState(false);
    const [showSettings, setShowSettings] = useState(false); // Settings Toggle

    const [definitionMsg, setDefinitionMsg] = useState<string | null>(null);

    // Reader State
    const [fontSize, setFontSize] = useState(100);
    const [theme, setTheme] = useState('light');

    const viewerRef = useRef<HTMLDivElement>(null);
    const [rendition, setRendition] = useState<any>(null);
    const bookRef = useRef<any>(null);
    const addedAnnotations = useRef<Set<string>>(new Set());

    const { annotations, addAnnotation } = useAnnotations(bookId);
    const { addWord } = useVocabulary(bookId);
    const { selection, clearSelection } = useSelection(rendition);

    useEffect(() => {
        if (bookId) {
            db.books.get(bookId).then(record => {
                if (record) setBookRecord(record);
            });
        }
    }, [bookId]);

    useEffect(() => {
        if (!bookRecord || !viewerRef.current) return;

        let mounted = true;
        let book: any;

        // Convert Blob to ArrayBuffer
        bookRecord.data.arrayBuffer().then(buffer => {
            if (!mounted) return;
            book = ePub(buffer);
            bookRef.current = book;

            const r = book.renderTo(viewerRef.current, {
                width: '100%',
                height: '100%',
                flow: 'paginated',
                manager: 'default',
            });
            setRendition(r);

            book.ready.then(() => {
                // @ts-ignore
                if (mounted) book.loaded.navigation.then(nav => setToc(nav.toc));

                // Register Themes
                r.themes.register('light', { body: { color: '#000000', background: '#ffffff' } });
                r.themes.register('dark', { body: { color: '#e5e7eb', background: '#111827' } });
                r.themes.register('sepia', { body: { color: '#5f4b32', background: '#f6f1d1' } });
                r.themes.select('light'); // Default
            });

            r.display(bookRecord.currentCfi || undefined);

            r.on('relocated', (location: any) => {
                if (!mounted) return;
                if (bookId) {
                    db.books.update(bookId, {
                        currentCfi: location.start.cfi,
                        progress: location.start.percentage,
                        lastReadAt: new Date()
                    });
                }
            });

            // Selection styles
            r.themes.default({
                '::selection': { 'background': 'rgba(255,255,0, 0.3)' },
                '.epubjs-hl': { 'fill': 'yellow', 'fill-opacity': '0.3', 'mix-blend-mode': 'multiply' }
            });
        });

        return () => {
            mounted = false;
            if (book) book.destroy();
        };
    }, [bookRecord?.id]);

    // Apply Settings
    useEffect(() => {
        if (rendition) {
            rendition.themes.fontSize(fontSize + '%');
        }
    }, [fontSize, rendition]);

    useEffect(() => {
        if (rendition) {
            rendition.themes.select(theme);
        }
    }, [theme, rendition]);

    // Sync annotations safely
    useEffect(() => {
        if (!rendition || !annotations) return;

        annotations.forEach(note => {
            // Check if already added to local ref
            if (!addedAnnotations.current.has(note.cfiRange)) {
                try {
                    rendition.annotations.add(
                        'highlight',
                        note.cfiRange,
                        {},
                        () => { } // interactive
                    );
                    addedAnnotations.current.add(note.cfiRange);
                } catch (e) {
                    // ignore duplicates
                }
            }
        });
    }, [annotations, rendition]);

    const handlePrev = useCallback(() => rendition?.prev(), [rendition]);
    const handleNext = useCallback(() => rendition?.next(), [rendition]);

    const handleTocSelect = useCallback((href: string) => {
        rendition?.display(href);
        setShowToc(false);
    }, [rendition]);

    const onHighlight = async (color: string) => {
        if (!selection || !bookId) return;
        await addAnnotation({
            bookId,
            type: 'highlight',
            cfiRange: selection.cfiRange,
            text: selection.text,
            color,
            note: ''
        });

        if (rendition && !addedAnnotations.current.has(selection.cfiRange)) {
            rendition.annotations.add('highlight', selection.cfiRange);
            addedAnnotations.current.add(selection.cfiRange);
        }
        clearSelection();
    };

    const onDefine = async () => {
        if (!selection || !bookId) return;
        setDefinitionMsg('Looking up...');
        const def = await addWord(selection.text.trim(), selection.text);
        setDefinitionMsg(def || 'Saved');
        setTimeout(() => setDefinitionMsg(null), 3000);
        clearSelection();
    };

    const onCopy = () => {
        if (selection) {
            navigator.clipboard.writeText(selection.text);
            clearSelection();
        }
    };

    if (!bookRecord) return <div className="flex h-screen items-center justify-center">Loading...</div>;

    // Viewer Background based on Theme
    const getBgClass = () => {
        if (theme === 'dark') return 'bg-gray-900';
        if (theme === 'sepia') return 'bg-[#f6f1d1]';
        return 'bg-white';
    };

    return (
        <div className={`flex flex-col h-screen ${getBgClass()} overflow-hidden relative transition-colors duration-300`}>
            {/* Header */}
            <header className={`flex h-14 items-center justify-between border-b px-4 z-20 shrink-0 transition-colors duration-300 ${theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-100' :
                    theme === 'sepia' ? 'bg-[#f4ecd8] border-[#eaddc5] text-[#5f4b32]' :
                        'bg-white border-gray-200 text-gray-900'
                }`}>
                <div className="flex items-center">
                    <Link to="/" className={`p-2 -ml-2 rounded-full transition-colors mr-2 ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-black/5'
                        }`}>
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <button onClick={() => setShowToc(true)} className={`p-2 rounded-full transition-colors mr-2 ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-black/5'
                        }`}>
                        <Menu className="w-5 h-5" />
                    </button>
                    <h1 className="font-medium truncate text-sm sm:text-base max-w-[200px]">{bookRecord.title}</h1>
                </div>
                <button
                    onClick={() => setShowSettings(!showSettings)}
                    className={`p-2 rounded-full transition-colors ${showSettings ? 'bg-black/10 dark:bg-white/10' : ''} ${theme === 'dark' ? 'hover:bg-gray-800' : 'hover:bg-black/5'
                        }`}
                >
                    <Settings className="w-5 h-5" />
                </button>
            </header>

            <div className="flex-1 relative group">
                <div className="absolute inset-0 z-0" ref={viewerRef} />

                {/* Navigation Buttons */}
                <div className="absolute inset-y-0 left-0 w-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button onClick={handlePrev} className="p-3 bg-gray-800/80 text-white rounded-full backdrop-blur-sm shadow-lg hover:scale-110 transition-transform">
                        <ChevronLeft className="w-6 h-6" />
                    </button>
                </div>
                <div className="absolute inset-y-0 right-0 w-16 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <button onClick={handleNext} className="p-3 bg-gray-800/80 text-white rounded-full backdrop-blur-sm shadow-lg hover:scale-110 transition-transform">
                        <ChevronRight className="w-6 h-6" />
                    </button>
                </div>

                {/* Menus */}
                {showSettings && (
                    <ReaderSettings
                        fontSize={fontSize}
                        setFontSize={setFontSize}
                        theme={theme}
                        setTheme={setTheme}
                        onClose={() => setShowSettings(false)}
                    />
                )}

                {selection && (
                    <SelectionMenu
                        visible={true}
                        position={selection}
                        onHighlight={onHighlight}
                        onDefine={onDefine}
                        onCopy={onCopy}
                        onClose={clearSelection}
                    />
                )}

                {/* Feedback Toast */}
                {definitionMsg && (
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded-full text-sm z-50 animate-fade-in-up">
                        {definitionMsg}
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className={`h-8 border-t flex items-center justify-between px-4 text-xs shrink-0 z-20 ${theme === 'dark' ? 'bg-gray-900 border-gray-800 text-gray-400' :
                    theme === 'sepia' ? 'bg-[#f4ecd8] border-[#eaddc5] text-[#8c7b66]' :
                        'bg-white border-gray-100 text-gray-400'
                }`}>
                <span>{Math.round((bookRecord.progress || 0) * 100)}%</span>
                <span>Page {bookRecord.currentCfi ? '...' : '1'}</span>
            </footer>

            {/* TOC Modal */}
            {showToc && (
                <div className="absolute inset-0 z-40 flex">
                    <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={() => setShowToc(false)} />
                    <TableOfContents toc={toc} onSelect={handleTocSelect} onClose={() => setShowToc(false)} />
                </div>
            )}
        </div>
    );
}
