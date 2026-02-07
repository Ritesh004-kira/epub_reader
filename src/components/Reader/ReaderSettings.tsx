import { Minus, Plus, Moon, Sun } from 'lucide-react';

interface ReaderSettingsProps {
    fontSize: number;
    setFontSize: (size: number) => void;
    theme: string;
    setTheme: (theme: string) => void;
    onClose: () => void;
}

export default function ReaderSettings({ fontSize, setFontSize, theme, setTheme, onClose }: ReaderSettingsProps) {
    return (
        <div className="absolute top-16 right-4 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-4 z-50 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-4 border-b border-gray-100 dark:border-gray-700 pb-2">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Reading Settings</h3>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">&times;</button>
            </div>

            {/* Font Size */}
            <div className="mb-6">
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 block">Font Size</label>
                <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                    <button
                        onClick={() => setFontSize(Math.max(80, fontSize - 10))}
                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
                    >
                        <Minus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                    <span className="font-medium text-gray-700 dark:text-gray-200">{fontSize}%</span>
                    <button
                        onClick={() => setFontSize(Math.min(200, fontSize + 10))}
                        className="p-2 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
                    >
                        <Plus className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </button>
                </div>
            </div>

            {/* Theme */}
            <div>
                <label className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2 block">Theme</label>
                <div className="grid grid-cols-3 gap-2">
                    <button
                        onClick={() => setTheme('light')}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all ${theme === 'light' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        <Sun className="w-5 h-5 mb-1 text-gray-700 dark:text-gray-300" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Light</span>
                    </button>
                    <button
                        onClick={() => setTheme('dark')}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all ${theme === 'dark' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        <Moon className="w-5 h-5 mb-1 text-gray-700 dark:text-gray-300" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Dark</span>
                    </button>
                    <button
                        onClick={() => setTheme('sepia')}
                        className={`flex flex-col items-center justify-center p-2 rounded-lg border-2 transition-all ${theme === 'sepia' ? 'border-blue-500 bg-amber-50 dark:bg-amber-900/20' : 'border-transparent hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        <div className="w-5 h-5 rounded-full bg-[#f4ecd8] border border-gray-300 mb-1" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">Sepia</span>
                    </button>
                </div>
            </div>
        </div>
    );
}
