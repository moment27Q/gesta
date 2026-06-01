import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Store, Mail, Lock, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useInventory } from '@/hooks/useInventory';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';

export function Register() {
  const navigate = useNavigate();
  const { dispatch } = useInventory();
  const [ownerName, setOwnerName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!ownerName || !storeName || !email || !password || !confirmPassword) {
      setError('Completa todos los campos obligatorios.');
      return;
    }

    if (password.length < 6) {
      setError('La contrasena debe tener al menos 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contrasenas no coinciden.');
      return;
    }

    if (!acceptTerms) {
      setError('Debes aceptar los terminos para continuar.');
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    localStorage.setItem(
      'storeProfile',
      JSON.stringify({
        storeName,
        ownerName,
        email,
        phone,
        createdAt: new Date().toISOString(),
      })
    );

    dispatch({
      type: 'LOGIN',
      payload: {
        id: `owner-${Date.now()}`,
        name: ownerName,
        email,
        role: 'admin',
      },
    });

    setIsLoading(false);
    navigate('/app');
  };

  return (
    <div className="auth-v2 min-h-screen pt-6">
      <MarketingHeader variant="light" transformOnScroll />

      <main className="mx-auto mt-8 grid w-full max-w-[1240px] gap-8 px-5 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <section className="auth-hero">
          <h1 className="landing-title text-[50px] leading-[0.98] text-[#1f2328] md:text-[76px]">
            Crea tu espacio
            <br />
            para gestionar
            <br />
            <span className="text-[#2563eb]">tu tienda</span>
          </h1>
          <p className="mt-6 max-w-[620px] text-xl text-[#39424d]">
            Registra tu negocio y accede a control de stock, alertas y reportes en minutos.
          </p>
        </section>

        <section className="auth-card">
          <h2 className="landing-card-serif text-4xl text-[#1f2328]">Registro de dueno</h2>
          <p className="mt-2 text-[#62676d]">Completa los datos para activar tu cuenta.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="ownerName">Nombre del dueno</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                <Input
                  id="ownerName"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="Ej: Carlos Mendoza"
                  className="auth-input pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="storeName">Nombre de la tienda</Label>
              <div className="relative">
                <Store className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                <Input
                  id="storeName"
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder="Ej: Bodega Central"
                  className="auth-input pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">Correo</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="dueno@tienda.com"
                    className="auth-input pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefono</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+51 999 999 999"
                    className="auth-input pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="password">Contrasena</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#868b92]" />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="auth-input pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmar contrasena</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="auth-input"
                />
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Checkbox
                id="terms"
                checked={acceptTerms}
                onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
              />
              <Label htmlFor="terms" className="text-sm font-normal text-[#5d646c]">
                Acepto los terminos del servicio y el tratamiento de datos de mi tienda.
              </Label>
            </div>

            <Button type="submit" className="landing-btn-primary h-12 w-full rounded-xl text-base font-semibold" disabled={isLoading}>
              {isLoading ? 'Creando cuenta...' : 'Crear cuenta de dueno'}
            </Button>
          </form>

          <p className="mt-5 text-sm text-[#666c72]">
            Ya tienes cuenta?{' '}
            <Link to="/login" className="font-semibold text-[#2563eb] hover:opacity-80">
              Inicia sesion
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
