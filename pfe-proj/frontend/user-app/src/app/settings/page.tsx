"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

export default function SettingsPage() {
    const { user, token, setAuth } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    const [firstName, setFirstName] = useState(user?.firstName || '');
    const [lastName, setLastName] = useState(user?.lastName || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user) {
            setFirstName(user.firstName || '');
            setLastName(user.lastName || '');
            setEmail(user.email || '');
            setPhone(user.phone || '');
        }
    }, [user]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        if (!token) return;

        try {
            setIsSaving(true);
            const baseUrl = process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8080";
            const res = await fetch(`${baseUrl}/auth/me`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ firstName, lastName, email, phone }),
            });

            if (!res.ok) {
                throw new Error("Failed to update profile");
            }

            const updatedUser = await res.json();
            setAuth(token, updatedUser); // Refresh context so the header updates immediately!
            setMessage("Profile updated successfully!");
        } catch (err: any) {
            setMessage(err.message || "An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !token) return;

        if (file.size > 2 * 1024 * 1024) {
            setMessage("File is too large! Maximum allowed size is 2MB.");
            return;
        }

        const reader = new FileReader();
        reader.onload = async (event) => {
            const base64String = event.target?.result as string;
            try {
                setIsSaving(true);
                const baseUrl = process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8080";
                const res = await fetch(`${baseUrl}/auth/me/avatar`, {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({ base64Image: base64String }),
                });

                if (!res.ok) throw new Error("Failed to upload avatar");

                const updatedUser = await res.json();
                setAuth(token, updatedUser);
                setMessage("Avatar updated successfully!");
            } catch (err: any) {
                setMessage(err.message || "An error occurred during upload");
            } finally {
                setIsSaving(false);
            }
        };
        reader.readAsDataURL(file);
    };

    const handleRemoveAvatar = async (e: React.MouseEvent) => {
        e.preventDefault();
        setMessage('');
        if (!token) return;

        try {
            setIsSaving(true);
            const baseUrl = process.env.NEXT_PUBLIC_AUTH_API_URL || "http://localhost:8080";
            const res = await fetch(`${baseUrl}/auth/me/avatar`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ base64Image: "" }),
            });

            if (!res.ok) throw new Error("Failed to remove avatar");

            const updatedUser = await res.json();
            setAuth(token, updatedUser);
            setMessage("Avatar removed successfully!");
        } catch (err: any) {
            setMessage(err.message || "An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="flex flex-col gap-6 w-full h-full">
            <div className="bg-card border border-border-card rounded-2xl flex flex-col h-full">

                {/* Settings Header & Tabs */}
                <div className="border-b border-border-card">
                    <div className="flex p-4 gap-8">
                        <button
                            onClick={() => setActiveTab('profile')}
                            className={`pb-4 -mb-[17px] border-b-2 font-medium text-sm transition-colors ${activeTab === 'profile' ? 'border-[#8BA1FF] text-[#8BA1FF]' : 'border-transparent text-muted hover:text-foreground'}`}
                        >
                            Edit Profile
                        </button>
                        <button
                            onClick={() => setActiveTab('security')}
                            className={`pb-4 -mb-[17px] border-b-2 font-medium text-sm transition-colors ${activeTab === 'security' ? 'border-[#8BA1FF] text-[#8BA1FF]' : 'border-transparent text-muted hover:text-foreground'}`}
                        >
                            Security
                        </button>
                    </div>
                </div>

                {/* Settings Content */}
                <div className="p-8 flex-1">
                    {activeTab === 'profile' && (
                        <div className="max-w-3xl flex flex-col md:flex-row gap-12">

                            {/* Profile Picture */}
                            <div className="flex flex-col items-center gap-4 shrink-0 mt-4 md:mt-8">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={user?.profilePicture || `https://ui-avatars.com/api/?name=${firstName}+${lastName}&background=8BA1FF&color=fff&size=150`} alt="Profile avatar" className="w-[120px] h-[120px] rounded-full object-cover border-4 border-border-card" />
                                


                            </div>

                            {/* Form Fields */}
                            <form className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6" onSubmit={handleSave}>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm text-muted">First Name</label>
                                    <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required className="bg-background border border-border-card rounded-xl p-3 text-foreground focus:outline-none focus:border-[#8BA1FF] transition-colors" />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm text-muted">Last Name</label>
                                    <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} required className="bg-background border border-border-card rounded-xl p-3 text-foreground focus:outline-none focus:border-[#8BA1FF] transition-colors" />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm text-muted">Email Address</label>
                                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="bg-background border border-border-card rounded-xl p-3 text-foreground focus:outline-none focus:border-[#8BA1FF] transition-colors" />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm text-muted">Phone Number</label>
                                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} className="bg-background border border-border-card rounded-xl p-3 text-foreground focus:outline-none focus:border-[#8BA1FF] transition-colors" />
                                </div>
                                
                                {message && (
                                    <div className={`md:col-span-2 text-sm mt-2 ${message.includes('success') ? 'text-emerald-500' : 'text-red-500'}`}>
                                        {message}
                                    </div>
                                )}

                                <div className="flex flex-col gap-2 md:col-span-2 mt-2">
                                    <button type="submit" disabled={isSaving} className="bg-[#8BA1FF] text-[#0B0B0E] border-none py-3 px-6 rounded-xl font-semibold text-sm disabled:opacity-50 cursor-pointer self-end hover:bg-white transition-colors">
                                        {isSaving ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>

                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="max-w-xl text-muted">
                            <p>Security settings go here...</p>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
