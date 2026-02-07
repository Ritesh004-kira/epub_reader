import { useRef, useEffect } from 'react';
import { Highlighter, BookOpen, Copy } from 'lucide-react';

interface SelectionMenuProps {
    visible: boolean;
    position: { x: number; y: number };
    onHighlight: (color: string) => void;
    onDefine: () => void;
    onCopy: () => void;
    onClose: () => void;
}

export default function SelectionMenu({ visible, position, onHighlight, onDefine, onCopy, onClose }: SelectionMenuProps) {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        // Use mousedown to catch it before click clears selection in some cases
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    if (!visible) return null;

    // Helper to prevent default to keep selection active if possible
    const handleAction = (e: React.MouseEvent, action: () => void) => {
        e.preventDefault();
        e.stopPropagation();
        action();
    };

    return (
        <div
            ref={menuRef}
            className="fixed z-50 bg-gray-900 text-white rounded-lg shadow-xl flex items-center p-1.5 space-x-1 border border-gray-700 animate-in fade-in zoom-in duration-200"
            style={{
                top: Math.max(10, position.y - 60),
                left: Math.max(10, Math.min(window.innerWidth - 180, position.x - 75))
            }}
            onMouseDown={(e) => e.stopPropagation()} // Prevent external mousedown from closing
        >
            <button
                onMouseDown={(e) => handleAction(e, () => onHighlight('yellow'))}
                className="p-2 hover:bg-gray-700 rounded transition-colors group relative"
                title="Highlight"
            >
                <Highlighter className="w-4 h-4 text-yellow-400" />
                <span className="sr-only">Highlight</span>
            </button>
            <div className="w-px h-6 bg-gray-700 mx-1" />
            <button
                onMouseDown={(e) => handleAction(e, onDefine)}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Define"
            >
                <BookOpen className="w-4 h-4 text-blue-300" />
            </button>
            <div className="w-px h-6 bg-gray-700 mx-1" />
            <button
                onMouseDown={(e) => handleAction(e, onCopy)}
                className="p-2 hover:bg-gray-700 rounded transition-colors"
                title="Copy"
            >
                <Copy className="w-4 h-4 text-gray-300" />
            </button>
        </div>
    );
}
