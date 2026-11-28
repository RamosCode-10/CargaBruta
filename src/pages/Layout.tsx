import { Outlet, NavLink } from 'react-router-dom';
import { Home, Dumbbell, TrendingUp, User } from 'lucide-react';

export default function Layout() {
  const tabs = [
    { path: '/', icon: Home, label: 'Início' },
    { path: '/create-workout', icon: Dumbbell, label: 'Treino' },
    { path: '/progress', icon: TrendingUp, label: 'Evolução' },
    { path: '/profile', icon: User, label: 'Perfil' },
  ];

  return (
    <div className="min-h-screen bg-background text-text-main pb-20">
      <main>
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-surface/50 z-50 px-2 pb-safe">
        <div className="flex justify-around items-center h-16">
          {tabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              className={({ isActive }) => 
                `flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                  isActive ? 'text-primary' : 'text-text-muted hover:text-text-main'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-primary/10' : ''}`}>
                    <tab.icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className="text-[10px] font-medium tracking-wide">{tab.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
