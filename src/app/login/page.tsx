'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { saveToken } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

import { API_BASE } from '@/lib/config';

import { FormEvent } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError('');

    const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) {
        setError(data.message || 'Login failed');
        return;
    }

    saveToken(data.accessToken);
    router.push('/dashboard');
  }

  return (
    // Outer container with the deep purple background
    <div className="flex items-center justify-center h-screen bg-[#1F1944]">
      {/* Card styled with the darker purple, small width */}
      <Card className="w-full max-w-sm p-6 bg-[#2B2358] border-none shadow-xl">
        <CardContent className="p-0 pt-6">
          <h1 className="text-3xl font-bold mb-6 text-white text-center">Login</h1>

          {/* User Icon from image (Optional, but adds style) */}
          <div className="mb-6 p-3 w-fit mx-auto border-2 border-[#4FB5D6] rounded-full">
            <svg className="w-8 h-8 text-[#4FB5D6]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
            </svg>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Styled Inputs: transparent background, white text, custom border colors */}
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
            
            {/* Login Button (Magenta) */}
            <Button 
              className="w-full h-12 bg-[#D12B9F] hover:bg-[#A92283] text-white font-bold text-lg" 
              type="submit"
            >
              LOGIN
            </Button>
          </form>

          {/* Create Account link (Cyan) */}
          <Button 
            variant="link" 
            className="mt-4 w-full text-[#4FB5D6] hover:text-[#5AD3F6] p-0" 
            onClick={() => router.push('/register')}
          >
            Create an account
          </Button>

        </CardContent>
      </Card>
    </div>
  );
} 