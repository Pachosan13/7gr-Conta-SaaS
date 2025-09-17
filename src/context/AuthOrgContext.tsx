import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { getCurrentUser } from '../lib/session';
import { getMyProfile, getMyBranches, UserProfile, Sucursal } from '../lib/org';

interface AuthOrgContextType {
  user: User | null;
  profile: UserProfile | null;
  sucursales: Sucursal[];
  sucursalSeleccionada: Sucursal | null;
  setSucursalSeleccionada: (sucursal: Sucursal | null) => void;
  loading: boolean;
  error: string | null;
}

const AuthOrgContext = createContext<AuthOrgContextType | undefined>(undefined);

export const useAuthOrg = () => {
  const context = useContext(AuthOrgContext);
  if (!context) {
    throw new Error('useAuthOrg debe usarse dentro de un AuthOrgProvider');
  }
  return context;
};

interface AuthOrgProviderProps {
  children: ReactNode;
}

export const AuthOrgProvider = ({ children }: AuthOrgProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState<Sucursal | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      setError(null);

      // 1. Obtener usuario actual
      const currentUser = await getCurrentUser();
      setUser(currentUser);

      if (!currentUser) {
        setLoading(false);
        return;
      }

      // 2. Obtener perfil (rol)
      const userProfile = await getMyProfile();
      setProfile(userProfile);

      // 3. Obtener sucursales permitidas
      // ✅ ARREGLADO: usar userProfile?.rol === 'admin' en lugar de userProfile?.is_admin
      const isAdmin = userProfile?.rol === 'admin';
      const branches = await getMyBranches(isAdmin);
      setSucursales(branches);

      // 4. Seleccionar primera sucursal por defecto
      if (branches.length > 0 && !sucursalSeleccionada) {
        setSucursalSeleccionada(branches[0]);
      }
    } catch (err) {
      console.error('Error cargando datos del usuario:', err);
      setError('Error cargando información del usuario');
    } finally {
      setLoading(false);
    }
  };

  const value: AuthOrgContextType = {
    user,
    profile,
    sucursales,
    sucursalSeleccionada,
    setSucursalSeleccionada,
    loading,
    error,
  };

  return (
    <AuthOrgContext.Provider value={value}>
      {children}
    </AuthOrgContext.Provider>
  );
};