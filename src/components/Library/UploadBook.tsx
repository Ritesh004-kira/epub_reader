import { useRef, useState } from 'react';
import { useBookActions } from '../../hooks/useBooks';
import { Upload, Loader2 } from 'lucide-react';

export default function UploadBook() {
    const { addBook } = useBookActions();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.type !== 'application/epub+zip') {
            setError('Please select a valid EPUB file');
            return;
        }

        try {
            setError(null);
            setIsProcessing(true);
            await addBook(file);
            if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err) {
            console.error(err);
            setError('Failed to load book');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl hover:border-blue-500 transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}>

            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".epub"
                className="hidden"
            />

            {isProcessing ? (
                <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            ) : (
                <Upload className="w-8 h-8 text-gray-400" />
            )}

            <div className="text-center">
                <p className="font-medium text-gray-700 dark:text-gray-200">
                    {isProcessing ? 'Processing...' : 'Click to Upload EPUB'}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Or drag and drop here
                </p>
            </div>

            {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
            )}
        </div>
    );
}
