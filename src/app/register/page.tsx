'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

import { API_BASE } from '@/lib/config';

import { FormEvent } from 'react';

export default function RegisterPage() {
    const router = useRouter();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    async function handleRegister(e: FormEvent) {
        e.preventDefault();
        setError('');


        const res = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password }),
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.message || 'Register failed');
            return;
        }

        router.push('/login');
    }

    return (
        // Outer container with the deep purple background
        <div className="flex items-center justify-center h-screen bg-[#1F1944]">
            {/* Card styled with the darker purple, small width */}
            <Card className="w-full max-w-sm p-6 bg-[#2B2358] border-none shadow-xl">

                <CardContent className="p-0 pt-6">
                    <h1 className="text-3xl font-bold mb-6 text-white text-center">Register</h1>
                    
                    <form onSubmit={handleRegister} className="space-y-4">
                        {/* Styled Inputs */}
                        <Input 
                           placeholder="Username" 
                           value={username} 
                           onChange={(e) => setUsername(e.target.value)} 
                           className="h-12 bg-transparent border-gray-600 text-white placeholder:text-gray-400 focus:border-[#4FB5D6] focus:ring-0"
                        />
                        <Input 
                           type="password" 
                           placeholder="Password" 
                           value={password} 
                           onChange={(e) => setPassword(e.target.value)} 
                           className="h-12 bg-transparent border-gray-600 text-white placeholder:text-gray-400 focus:border-[#4FB5D6] focus:ring-0"
                        />
                        
                        {error && <p className="text-red-400 text-sm">{error}</p>}
                        
                        {/* Register Button (Magenta) */}
                        <Button 
                           className="w-full h-12 bg-[#D12B9F] hover:bg-[#A92283] text-white font-bold text-lg" 
                           type="submit"
                        >
                            REGISTER
                        </Button>
                    </form>

                    {/* Back to Login Link (Cyan) */}
                    <Button 
                        variant="link" 
                        className="mt-4 w-full text-[#4FB5D6] hover:text-[#5AD3F6] p-0" 
                        onClick={() => router.push('/login')}
                    >
                        Back to Login
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}