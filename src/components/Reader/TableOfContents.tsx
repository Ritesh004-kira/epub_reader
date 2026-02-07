import { X } from 'lucide-react';

interface TocItem {
    id: string;
    href: string;
    label: string;
    subitems?: TocItem[];
}

interface TableOfContentsProps {
    toc: TocItem[];
    onSelect: (href: string) => void;
    onClose: () => void;
}

export default function TableOfContents({ toc, onSelect, onClose }: TableOfContentsProps) {
    return (
        <div className="fixed inset-y-0 left-0 w-80 bg-white dark:bg-gray-900 shadow-xl z-50 transform transition-transform border-r border-gray-200 dark:border-gray-800 flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800">
                <h2 className="font-semibold text-lg dark:text-gray-100">Contents</h2>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                    <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
                <nav className="space-y-1">
                    {toc.map((item, index) => (
                        <TocLink key={index} item={item} onSelect={onSelect} />
                    ))}
                </nav>
            </div>
        </div>
    );
}

function TocLink({ item, onSelect, level = 0 }: { item: TocItem, onSelect: (href: string) => void, level?: number }) {
    return (
        <div className="w-full">
            <button
                onClick={() => onSelect(item.href)}
                className="w-full text-left py-2 px-3 rounded hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 transition-colors truncate block"
                style={{ paddingLeft: `${level * 12 + 12}px` }}
            >
                {item.label}
            </button>
            {item.subitems && item.subitems.map((sub, idx) => (
                <TocLink key={idx} item={sub} onSelect={onSelect} level={level + 1} />
            ))}
        </div>
    )
}
