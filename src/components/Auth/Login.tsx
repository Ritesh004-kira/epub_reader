
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useNavigate } from 'react-router-dom';
import { syncService } from '../../services/SyncService';

export default function Login() {
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState<string | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session) {
                setMessage('Logged in! Syncing...');
                await syncService.syncAll();
                setTimeout(() => navigate('/'), 1000);
            }
        });
        return () => {
            subscription.unsubscribe();
        };
    }, [navigate]);

    const handleLogin = async (e: any) => {
        e.preventDefault()
        setLoading(true)
        setMessage(null);

        const { error } = await supabase.auth.signInWithOtp({ email })

        if (error) {
            setMessage(error.message)
        } else {
            setMessage('Check your email for the login link!')
        }
        setLoading(false)
    }

    return (
        <div className="flex flex-col justify-center items-center h-screen bg-gray-50 dark:bg-gray-900 px-4">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                <h1 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-gray-100">Welcome Back</h1>
                <p className="text-gray-500 text-center mb-8">Sign in via Magic Link to sync your library.</p>

                {message && (
                    <div className={`mb-4 p-4 rounded-lg text-sm ${message.includes('Check') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <input
                            className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            type="email"
                            placeholder="Your email address"
                            value={email}
                            required={true}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <button
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loading}
                        >
                            {loading ? 'Sending link...' : 'Send Magic Link'}
                        </button>
                    </div>
                </form>

                <div className="mt-6 text-center">
                    <button onClick={() => navigate('/')} className="text-sm text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                        Skip for now (Offline Mode)
                    </button>
                </div>
            </div>
        </div>
    )
}
