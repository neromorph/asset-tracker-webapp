import React, { useState, useEffect } from 'react';
import { MessageSquare, CheckCircle2, XCircle, RefreshCw, Send, Phone, Trash2, Settings } from 'lucide-react';
import { doc, getDoc, updateDoc, deleteField } from 'firebase/firestore';
import { db } from '../lib/firebase';

interface WhatsAppSettingsProps {
  user: any;
}

export default function WhatsAppSettings({ user }: WhatsAppSettingsProps) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      fetchSettings();
    }
  }, [user]);

  const fetchSettings = async () => {
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (userDoc.exists()) {
        const data = userDoc.data();
        setPhoneNumber(data.whatsappNumber || '');
        setIsConnected(!!data.whatsappConnected);
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return;
    
    setLoading(true);
    setMessage(null);
    
    try {
      await updateDoc(doc(db, 'users', user.uid), { 
        whatsappNumber: phoneNumber, 
        whatsappConnected: true,
        updatedAt: new Date().toISOString()
      });
      
      setIsConnected(true);
      setMessage({ type: 'success', text: 'WhatsApp connected successfully!' });
    } catch (error) {
      console.error("Error connecting:", error);
      setMessage({ type: 'error', text: 'Failed to connect WhatsApp. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!confirm('Are you sure you want to disconnect WhatsApp? You will stop receiving reminders.')) {
      return;
    }

    setLoading(true);
    setMessage(null);
    
    try {
      // THE FIX: Explicitly clearing fields to ensure "Disconnection" works reliably
      await updateDoc(doc(db, 'users', user.uid), { 
        whatsappNumber: deleteField(),
        whatsappConnected: false,
        updatedAt: new Date().toISOString()
      });
      
      setIsConnected(false);
      setPhoneNumber('');
      setMessage({ type: 'success', text: 'WhatsApp disconnected successfully.' });
    } catch (error) {
      console.error("Error disconnecting:", error);
      setMessage({ type: 'error', text: 'Failed to disconnect. Please check your connection.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="p-8 border-b border-neutral-100 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-xl ${isConnected ? 'bg-green-50 text-green-600' : 'bg-blue-50 text-blue-600'}`}>
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-neutral-900">WhatsApp Reminder Service</h3>
              <p className="text-neutral-500">Get automatic notifications for your assets and bills.</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-50 border border-neutral-100">
            {isConnected ? (
              <>
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-sm font-medium text-green-700">Connected</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 rounded-full bg-neutral-300" />
                <span className="text-sm font-medium text-neutral-500">Disconnected</span>
              </>
            )}
          </div>
        </div>

        <div className="p-8">
          {message && (
            <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
              message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
            }`}>
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <XCircle className="w-5 h-5 flex-shrink-0" />}
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          )}

          {!isConnected ? (
            <form onSubmit={handleConnect} className="max-w-md space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">WhatsApp Number</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    type="tel"
                    placeholder="+628..."
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-neutral-200 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
                <p className="mt-2 text-xs text-neutral-500 italic">Include country code (e.g. +628...)</p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-all shadow-lg shadow-blue-600/20 disabled:opacity-50"
              >
                {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
                Connect Service
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="p-6 bg-neutral-50 rounded-2xl border border-neutral-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-neutral-500 mb-1">Active Number</p>
                    <p className="text-xl font-bold text-neutral-800">{phoneNumber}</p>
                  </div>
                  <button 
                    onClick={handleDisconnect}
                    disabled={loading}
                    className="p-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-red-100"
                    title="Disconnect WhatsApp"
                  >
                    {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="flex items-center gap-3 p-4 rounded-xl border border-neutral-200 hover:bg-neutral-50 transition-colors text-left group">
                  <div className="p-2 rounded-lg bg-blue-50 text-blue-600 group-hover:scale-110 transition-transform">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-800">Send Test Message</p>
                    <p className="text-xs text-neutral-500">Verify connection with a ping</p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
        <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
          <Settings className="w-4 h-4" />
          How it works
        </h4>
        <ul className="text-sm text-blue-700 space-y-2 list-disc list-inside">
          <li>Reminders are sent 3 days and 1 day before the due date.</li>
          <li>Ensure your number starts with your country code (e.g., +62).</li>
          <li>You can disconnect anytime to stop receiving messages.</li>
        </ul>
      </div>
    </div>
  );
}
