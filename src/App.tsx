import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Layout, Wallet, Bell, Settings, MessageSquare, LogOut, Home } from 'lucide-react';
import WhatsAppSettings from './components/WhatsAppSettings';

export default function App() {
  const [user, setUser] = useState<{ uid: string; email: string } | null>({ uid: 'mock-user', email: 'user@example.com' });

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-neutral-50 flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-neutral-200 flex flex-col">
          <div className="p-6">
            <h1 className="text-xl font-bold text-neutral-900 flex items-center gap-2">
              <Wallet className="w-6 h-6 text-blue-600" />
              AssetTracker
            </h1>
          </div>
          
          <nav className="flex-1 px-4 py-2 space-y-1">
            <Link to="/" className="flex items-center gap-3 px-4 py-3 text-neutral-600 hover:bg-neutral-50 rounded-xl transition-colors">
              <Home className="w-5 h-5" />
              Dashboard
            </Link>
            <Link to="/assets" className="flex items-center gap-3 px-4 py-3 text-neutral-600 hover:bg-neutral-50 rounded-xl transition-colors">
              <Layout className="w-5 h-5" />
              Assets
            </Link>
            <Link to="/reminders" className="flex items-center gap-3 px-4 py-3 text-neutral-600 hover:bg-neutral-50 rounded-xl transition-colors">
              <Bell className="w-5 h-5" />
              Reminders
            </Link>
            <Link to="/whatsapp" className="flex items-center gap-3 px-4 py-3 text-blue-600 bg-blue-50 rounded-xl font-medium">
              <MessageSquare className="w-5 h-5" />
              WhatsApp
            </Link>
          </nav>

          <div className="p-4 border-t border-neutral-100">
            <button className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors">
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <header className="h-16 bg-white border-b border-neutral-200 px-8 flex items-center justify-between sticky top-0 z-10">
            <h2 className="text-lg font-semibold text-neutral-800">WhatsApp Integration</h2>
          </header>

          <div className="p-8 max-w-5xl mx-auto">
            <Routes>
              <Route path="/" element={<div>Dashboard Placeholder</div>} />
              <Route path="/whatsapp" element={<WhatsAppSettings user={user} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </main>
      </div>
    </BrowserRouter>
  );
}
