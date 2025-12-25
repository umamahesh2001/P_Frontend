'use client';

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    BarChart3,
    MapPin,
    ClipboardList,
    Car,
    Users,
    Settings,
    LogOut,
    LayoutDashboard,
    CheckCircle2,
    ParkingCircle,
    Menu,
    X
} from 'lucide-react';
import { useState } from 'react';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);

    if (!user) return null;

    const role = user.role;

    const menuItems = {
        customer: [
            { name: 'Dashboard', icon: LayoutDashboard, href: '/customer' },
            { name: 'Parking Spaces', icon: MapPin, href: '/customer/parking' },
            { name: 'My Bookings', icon: ClipboardList, href: '/customer/bookings' },
            { name: 'My Vehicles', icon: Car, href: '/customer/vehicles' },
        ],
        owner: [
            { name: 'Dashboard', icon: LayoutDashboard, href: '/owner' },
            { name: 'My Parkings', icon: MapPin, href: '/owner/parkings' },
            { name: 'Manage Bookings', icon: ClipboardList, href: '/owner/bookings' },
        ],
        admin: [
            { name: 'Dashboard', icon: LayoutDashboard, href: '/admin' },
            { name: 'Approve Parkings', icon: CheckCircle2, href: '/admin/approvals/parkings' },
            { name: 'Approve Vehicles', icon: Car, href: '/admin/approvals/vehicles' },
            { name: 'System Bookings', icon: ClipboardList, href: '/admin/bookings' },
            { name: 'User Management', icon: Users, href: '/admin/users' },
        ]
    };

    const currentMenu = menuItems[role] || [];

    return (
        <>
            {/* Mobile Menu Button */}
            <button
                className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
                onClick={() => setIsOpen(!isOpen)}
            >
                {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar Overlay */}
            {isOpen && (
                <div
                    className="lg:hidden fixed inset-0 bg-black/50 z-40"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar Container */}
            <aside className={`
        fixed top-0 left-0 bottom-0 z-40 w-64 bg-white border-r border-slate-100 transition-transform duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
                <div className="flex flex-col h-full">
                    {/* Logo Area */}
                    <div className="p-6 border-b border-slate-50 flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
                            <ParkingCircle size={24} />
                        </div>
                        <div>
                            <span className="text-xl font-bold text-text-primary block leading-none">PickParking</span>
                            <span className="text-xs text-primary font-medium uppercase tracking-wider">{role} Portal</span>
                        </div>
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        {currentMenu.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive
                                            ? 'bg-primary text-white shadow-md'
                                            : 'text-text-secondary hover:bg-slate-50 hover:text-text-primary'}
                  `}
                                >
                                    <item.icon size={20} />
                                    <span className="font-medium">{item.name}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User & Logout */}
                    <div className="p-4 border-t border-slate-50">
                        <div className="flex items-center gap-3 px-4 py-3 mb-2">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-primary font-bold">
                                {user.username?.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-text-primary truncate">{user.username}</p>
                                <p className="text-xs text-text-secondary truncate">{user.email}</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="flex items-center gap-3 w-full px-4 py-3 text-text-secondary hover:text-error hover:bg-error/5 rounded-xl transition-all"
                        >
                            <LogOut size={20} />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
