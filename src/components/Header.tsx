import { LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { SucursalSwitcher } from './SucursalSwitcher';

export const Header = () => {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth/iniciar-sesion');
  };

  return (
    <header className="bg-white border-b border-sand shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center space-x-3">
          <img
            src="/branding/7granos-logo.png"
            alt="7 Granos"
            className="h-10 w-10 rounded-full"
            onError={(e) => {
              // Fallback si no se puede cargar la imagen
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
            }}
          />
          <h1 className="text-2xl font-bold text-bean">7 Granos</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <SucursalSwitcher />
          
          <button
            onClick={handleSignOut}
            className="flex items-center space-x-2 px-4 py-2 text-slate7g hover:text-bean hover:bg-off rounded-2xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            <LogOut size={18} />
            <span>Cerrar sesión 1</span>
          </button>
        </div>
      </div>
    </header>
  );
};