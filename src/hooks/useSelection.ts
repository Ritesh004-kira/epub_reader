import { useState, useEffect, useRef } from 'react';

interface SelectionState {
    cfiRange: string;
    text: string;
    x: number;
    y: number;
}

export function useSelection(rendition: any) {
    const [selection, setSelection] = useState<SelectionState | null>(null);
    const isSelecting = useRef(false);

    useEffect(() => {
        if (!rendition) return;

        const onSelected = (cfiRange: string, _contents: any) => {
            isSelecting.current = true;
            try {
                // Determine position
                // We need to find the range in the iframe
                // But epub.js 'selected' gives us the cfiRange.
                // We can use rendition.getRange(cfiRange) to get a DOM Range object.

                // Wait a tick to Ensure selection is stable?
                setTimeout(() => {
                    const range = rendition.getRange(cfiRange);
                    if (!range) return;

                    const rect = range.getBoundingClientRect();
                    // viewRect is the iframe's position relative to the viewport
                    // We need to find the iframe element
                    // const view = rendition.manager?.views?.find((v: any) => v.section?.href);
                    // Or simpler: get the container's rect. 
                    const containerRect = rendition.manager?.container?.getBoundingClientRect();

                    if (rect && containerRect) {
                        setSelection({
                            cfiRange,
                            text: range.toString(),
                            x: rect.left + containerRect.left + (rect.width / 2),
                            y: rect.top + containerRect.top - 10 // Position slightly above
                        });
                    }
                    isSelecting.current = false;
                }, 10);

            } catch (e) {
                console.error('Error calculating selection position', e);
                setSelection(null);
                isSelecting.current = false;
            }
        };

        const onRelocated = () => {
            setSelection(null);
        };

        // Remove the generic 'click' listener that was clearing selection immediately
        // rendition.on('click', () => setSelection(null)); 

        rendition.on('selected', onSelected);
        rendition.on('relocated', onRelocated);

        // Also listen to mousedown on the viewer to clear?
        // rendition.on('mousedown', () => setSelection(null));

        return () => {
            rendition.off('selected', onSelected);
            rendition.off('relocated', onRelocated);
        };
    }, [rendition]);

    const clearSelection = () => {
        setSelection(null);
        if (rendition) {
            try {
                const windowSelection = rendition.getContents()[0]?.window?.getSelection();
                windowSelection?.removeAllRanges();
            } catch (e) {
                // ignore
            }
        }
    };

    return { selection, setSelection, clearSelection };
}
