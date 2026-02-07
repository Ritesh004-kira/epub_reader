import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { syncService } from '../services/SyncService';

export function useSyncStatus() {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [user, setUser] = useState<any>(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSynced, setLastSynced] = useState<Date | null>(null);

    useEffect(() => {
        // Auth Status
        supabase.auth.getSession().then(({ data: { session } }) => {
            setUser(session?.user ?? null);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        // Online/Offline Status
        const handleOnline = () => {
            setIsOnline(true);
            if (user) syncService.syncAll().then(() => setLastSynced(new Date()));
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        return () => {
            subscription.unsubscribe();
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [user]);

    const triggerSync = async () => {
        if (!user || !isOnline) return;
        setIsSyncing(true);
        try {
            await syncService.syncAll();
            setLastSynced(new Date());
        } finally {
            setIsSyncing(false);
        }
    };

    return { isOnline, user, isSyncing, lastSynced, triggerSync };
}
