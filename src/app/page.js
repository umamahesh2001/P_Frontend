'use client';

import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { ParkingCircle, ArrowRight, ShieldCheck, Car, MapPin } from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') router.push('/admin');
      else if (user.role === 'owner') router.push('/owner');
      else router.push('/customer');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background-app">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background-app">
      {/* Hero Section */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white">
              <ParkingCircle size={24} />
            </div>
            <span className="text-xl font-bold text-text-primary">PickParking</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm font-bold text-text-secondary hover:text-primary transition-colors">Sign In</Link>
            <Link href="/register" className="btn-primary py-2 px-6">Join Now</Link>
          </div>
        </div>
      </header>

      <main>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <Badge variant="primary">Smart Parking Solution</Badge>
              <h1 className="text-5xl lg:text-7xl font-extrabold text-text-primary leading-[1.1]">
                Find the perfect <span className="text-primary italic">spot</span> for your ride.
              </h1>
              <p className="text-xl text-text-secondary max-w-lg leading-relaxed">
                Connect with local parking owners and book your space in seconds. Secure, reliable, and hassle-free parking management.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/register" className="btn-primary h-14 px-10 text-lg flex items-center justify-center gap-2 group shadow-xl hover:shadow-primary/30">
                  Get Started <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20} />
                </Link>
                <Link href="/login" className="btn-outline h-14 px-10 text-lg flex items-center justify-center gap-2 bg-white">
                  Owner Portal
                </Link>
              </div>

              <div className="flex items-center gap-8 pt-8">
                <div>
                  <p className="text-2xl font-bold text-text-primary">2.5k+</p>
                  <p className="text-xs text-text-secondary uppercase font-bold tracking-widest">Active Users</p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div>
                  <p className="text-2xl font-bold text-text-primary">150+</p>
                  <p className="text-xs text-text-secondary uppercase font-bold tracking-widest">Parking Hubs</p>
                </div>
                <div className="w-px h-10 bg-slate-200" />
                <div>
                  <p className="text-2xl font-bold text-text-primary">15+</p>
                  <p className="text-xs text-text-secondary uppercase font-bold tracking-widest">Cities</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />

              <div className="relative grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                <div className="space-y-4 pt-12">
                  <Card className="flex flex-col items-center justify-center p-8 text-center group hover:border-primary/50 transition-all cursor-default">
                    <div className="p-4 bg-primary/10 text-primary rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                      <MapPin size={32} />
                    </div>
                    <h3 className="font-bold text-lg">Smart Search</h3>
                    <p className="text-sm text-text-secondary mt-2">Find parking based on your precise location.</p>
                  </Card>
                  <Card className="flex flex-col items-center justify-center p-8 text-center group hover:border-secondary/50 transition-all cursor-default">
                    <div className="p-4 bg-secondary/10 text-secondary rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                      <ShieldCheck size={32} />
                    </div>
                    <h3 className="font-bold text-lg">Secure Auth</h3>
                    <p className="text-sm text-text-secondary mt-2">JWT-based role access control system.</p>
                  </Card>
                </div>
                <div className="space-y-4">
                  <Card className="flex flex-col items-center justify-center p-8 text-center group hover:border-accent/50 transition-all cursor-default">
                    <div className="p-4 bg-accent/10 text-accent rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                      <Car size={32} />
                    </div>
                    <h3 className="font-bold text-lg">Vehicle Mgmt</h3>
                    <p className="text-sm text-text-secondary mt-2">Manage multiple vehicles and spot types.</p>
                  </Card>
                  <Card className="flex flex-col items-center justify-center p-8 text-center group hover:border-emerald-500/50 transition-all cursor-default">
                    <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl mb-4 group-hover:scale-110 transition-transform">
                      <ArrowRight size={32} />
                    </div>
                    <h3 className="font-bold text-lg">Real-time</h3>
                    <p className="text-sm text-text-secondary mt-2">Live booking status and approval tracking.</p>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-100 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-text-secondary text-sm">© 2025 PickParking. Built with Next.js & Tailwind CSS v4.</p>
        </div>
      </footer>
    </div>
  );
}

const Badge = ({ children, variant = 'primary' }) => (
  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider ${variant === 'primary' ? 'bg-primary text-white shadow-md shadow-primary/20' : 'bg-slate-100 text-slate-600'}`}>
    {children}
  </span>
);

const Card = ({ children, className = '' }) => (
  <div className={`bg-white rounded-[2rem] shadow-xl border border-slate-50 p-6 ${className}`}>
    {children}
  </div>
);
迫于篇幅，我会在接下来的步骤中创建并集成更多的页面。
