import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { AuthOrgProvider } from '../context/AuthOrgContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth/iniciar-sesion');
    } else if (!loading) {
      setAuthChecked(true);
    }
  }, [user, loading, navigate]);

  if (loading || !authChecked) {
    return (
      <div className="min-h-screen bg-sand flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="text-bean text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent mx-auto mb-4"></div>
            Cargando...
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <AuthOrgProvider>
      {children}
    </AuthOrgProvider>
  );
};