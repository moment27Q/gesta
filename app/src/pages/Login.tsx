import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useInventory } from '@/hooks/useInventory';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';

export function Login() {
  const navigate = useNavigate();
  const { state, dispatch } = useInventory();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const masterEmail = 'master@gesta.com';
  const masterPassword = 'master123';

  useEffect(() => {
    if (state.isAuthenticated) {
      navigate('/app');
    }
  }, [state.isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 500));

    if (email === masterEmail && password === masterPassword) {
      dispatch({
        type: 'LOGIN',
        payload: {
          id: 'master-user',
          name: 'Master',
          email,
          role: 'master',
        },
      });
      navigate('/pricing');
    } else if (email === 'admin@warehouse.com' && password === 'admin123') {
      dispatch({
        type: 'LOGIN',
        payload: {
          id: 'user-1',
          name: 'Administrador',
          email,
          role: 'admin',
        },
      });
      navigate('/app');
    } else if (email && password) {
      dispatch({
        type: 'LOGIN',
        payload: {
          id: `user-${Date.now()}`,
          name: email.split('@')[0],
          email,
          role: 'admin',
        },
      });
      navigate('/app');
    } else {
      setError('Por favor ingresa correo y contrasena');
    }

    setIsLoading(false);
  };

  return (
    <div className="auth-v2 min-h-screen pt-6">
      <MarketingHeader variant="light" transformOnScroll />

      <main className="mx-auto mt-8 grid w-full max-w-[1240px] gap-8 px-5 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <section className="auth-hero">
          <h1 className="landing-title text-[50px] leading-[0.98] text-[#1f2328] md:text-[76px]">
            Bienvenido de vuelta
            <br />
            a <span className="text-[#2563eb]">Gesta</span>
          </h1>
          <p className="mt-6 max-w-[620px] text-xl text-[#39424d]">
            Gestiona tu inventario, productos y movimientos desde un solo lugar con una experiencia
            simple para tu equipo.
          </p>
          <div className="mt-7 rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-4 text-[#334155]">
            Master: <strong>{masterEmail}</strong> / <strong>{masterPassword}</strong>
          </div>
        </section>

        <section className="auth-card">
          <h2 className="landing-card-serif text-4xl text-[#1f2328]">Iniciar sesion</h2>
          <p className="mt-2 text-[#62676d]">Ingresa para continuar a tu panel.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="email">Correo</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="dueno@tienda.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="auth-input pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Contrasena</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="********"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="auth-input pl-10 pr-11"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c8289]"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label htmlFor="remember" className="text-sm font-normal">
                  Recordarme
                </Label>
              </div>
              <button type="button" className="text-sm text-[#70767d] hover:opacity-80">
                Olvide mi contrasena
              </button>
            </div>

            <Button type="submit" className="landing-btn-primary h-12 w-full rounded-xl text-base font-semibold" disabled={isLoading}>
              {isLoading ? 'Ingresando...' : 'Ingresar al panel'}
            </Button>
          </form>

          <p className="mt-5 text-sm text-[#666c72]">
            No tienes cuenta?{' '}
            <Link to="/register" className="font-semibold text-[#2563eb] hover:opacity-80">
              Registrate
            </Link>
          </p>
        </section>
      </main>
      <div className="mt-24">
        <MarketingFooter />
      </div>
    </div>
  );
}
