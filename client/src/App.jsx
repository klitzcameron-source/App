import { Routes, Route, NavLink } from 'react-router-dom';
import ClosetPage from './pages/ClosetPage';
import OutfitBuilderPage from './pages/OutfitBuilderPage';
import HistoryPage from './pages/HistoryPage';
import ProfilePage from './pages/ProfilePage';

const navItems = [
  { to: '/', icon: 'closet', label: 'Closet' },
  { to: '/build', icon: 'sparkles', label: 'Build' },
  { to: '/history', icon: 'clock', label: 'History' },
  { to: '/profile', icon: 'user', label: 'Profile' },
];

function NavIcon({ icon, active }) {
  const cls = active ? 'text-accent' : 'text-surface-400';
  switch (icon) {
    case 'closet':
      return (
        <svg className={`w-6 h-6 ${cls}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h12A2.25 2.25 0 0120.25 6v12A2.25 2.25 0 0118 20.25H6A2.25 2.25 0 013.75 18V6z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3.75v16.5M8.25 10.5h-1.5M17.25 10.5h-1.5" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg className={`w-6 h-6 ${cls}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z" />
        </svg>
      );
    case 'clock':
      return (
        <svg className={`w-6 h-6 ${cls}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case 'user':
      return (
        <svg className={`w-6 h-6 ${cls}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
        </svg>
      );
    default:
      return null;
  }
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-surface-950/80 backdrop-blur-xl border-b border-surface-800">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl font-semibold tracking-tight">
            Outfit<span className="text-accent">AI</span>
          </h1>
          <span className="text-xs text-surface-500 font-medium px-2 py-1 bg-surface-800 rounded-full">
            Beta
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-6 pb-24">
        <Routes>
          <Route path="/" element={<ClosetPage />} />
          <Route path="/build" element={<OutfitBuilderPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-50 bg-surface-950/90 backdrop-blur-xl border-t border-surface-800">
        <div className="max-w-lg mx-auto flex justify-around py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className="flex flex-col items-center gap-1 px-3 py-1"
            >
              {({ isActive }) => (
                <>
                  <NavIcon icon={item.icon} active={isActive} />
                  <span className={`text-[10px] font-medium ${isActive ? 'text-accent' : 'text-surface-500'}`}>
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
