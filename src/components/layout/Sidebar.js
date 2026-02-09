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
    X,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import { useState } from 'react';

const Sidebar = ({ isCollapsed = false, toggleCollapse }) => {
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
        fixed top-0 left-0 bottom-0 z-40 bg-white border-r border-slate-100 transition-all duration-300 lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        ${isCollapsed ? 'w-20' : 'w-64'}
      `}>
                <div className="flex flex-col h-full relative">
                    {/* Collapse Toggle Button (Desktop Only) */}
                    <button
                        onClick={toggleCollapse}
                        className="hidden lg:flex absolute -right-3 top-9 w-6 h-6 bg-white border border-slate-200 rounded-full items-center justify-center text-slate-400 hover:text-primary hover:border-primary transition-colors shadow-sm z-50"
                    >
                        {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                    </button>

                    {/* Logo Area */}
                    <div className={`p-6 border-b border-slate-50 flex items-center ${isCollapsed ? 'justify-center px-2' : 'gap-3'}`}>
                        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shrink-0">
                            <ParkingCircle size={24} />
                        </div>
                        {!isCollapsed && (
                            <div className="overflow-hidden whitespace-nowrap">
                                <span className="text-xl font-bold text-text-primary block leading-none">PickParking</span>
                                <span className="text-xs text-primary font-medium uppercase tracking-wider">{role} Portal</span>
                            </div>
                        )}
                    </div>

                    {/* Navigation Links */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto overflow-x-hidden">
                        {currentMenu.map((item) => {
                            const isActive = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setIsOpen(false)}
                                    title={isCollapsed ? item.name : ''}
                                    className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                    ${isActive
                                            ? 'bg-primary text-white shadow-md'
                                            : 'text-text-secondary hover:bg-slate-50 hover:text-text-primary'}
                    ${isCollapsed ? 'justify-center px-2' : ''}
                  `}
                                >
                                    <item.icon size={20} className="shrink-0" />
                                    {!isCollapsed && <span className="font-medium whitespace-nowrap">{item.name}</span>}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User & Logout */}
                    <div className="p-4 border-t border-slate-50">
                        {!isCollapsed ? (
                            <div className="flex items-center gap-3 px-4 py-3 mb-2">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-primary font-bold shrink-0">
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0 overflow-hidden">
                                    <p className="text-sm font-semibold text-text-primary truncate">{user.username}</p>
                                    <p className="text-xs text-text-secondary truncate">{user.email}</p>
                                </div>
                            </div>
                        ) : (
                            <div className="flex justify-center mb-4">
                                <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-primary font-bold" title={user.username}>
                                    {user.username?.charAt(0).toUpperCase()}
                                </div>
                            </div>
                        )}

                        <button
                            onClick={logout}
                            title={isCollapsed ? "Logout" : ""}
                            className={`flex items-center gap-3 w-full px-4 py-3 text-text-secondary hover:text-error hover:bg-error/5 rounded-xl transition-all ${isCollapsed ? 'justify-center' : ''}`}
                        >
                            <LogOut size={20} className="shrink-0" />
                            {!isCollapsed && <span className="font-medium whitespace-nowrap">Logout</span>}
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
