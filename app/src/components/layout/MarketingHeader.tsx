import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logoImage from '@/imagenes/image.png';

type MarketingHeaderProps = {
  variant?: 'light' | 'dark';
  className?: string;
  transformOnScroll?: boolean;
  switchToLightOnScroll?: boolean;
};

const navItems = [
  { label: 'Inicio', to: '/' },
  { label: 'Precios', to: '/pricing' },
  { label: 'Recursos', to: '/resources' },
  { label: 'Demo', to: '/register' },
];

const searchIndex = [
  { title: 'Inicio', description: 'Vista principal de GSTA', to: '/' },
  { title: 'Precios', description: 'Planes y paquetes de GSTA', to: '/pricing' },
  { title: 'Recursos', description: 'Guias, soporte y blogs', to: '/resources' },
  { title: 'Iniciar sesion', description: 'Acceso al panel', to: '/login' },
  { title: 'Registro demo', description: 'Crear cuenta para demo', to: '/register' },
  { title: 'Blog: quiebres de stock', description: 'Mejores practicas de inventario', to: '/resources#blog-stock-seguro' },
  { title: 'Blog: compras con datos', description: 'Optimizacion de compras', to: '/resources#blog-compras-inteligentes' },
  { title: 'Blog: control de movimientos', description: 'Flujos operativos sin errores', to: '/resources#blog-control-movimientos' },
  { title: 'Guia de implementacion', description: 'Configura GSTA paso a paso', to: '/resources#guia-implementacion' },
  { title: 'Plantillas de operacion', description: 'Formatos para entradas y salidas', to: '/resources#plantillas-operacion' },
  { title: 'Centro de soporte', description: 'Ayuda y contacto de soporte', to: '/resources#centro-soporte' },
];

export function MarketingHeader({
  variant = 'dark',
  className = '',
  transformOnScroll = false,
  switchToLightOnScroll = false,
}: MarketingHeaderProps) {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!transformOnScroll) {
      setIsScrolled(false);
      return;
    }

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [transformOnScroll]);

  const currentVariant = isScrolled && switchToLightOnScroll ? 'light' : variant;
  const darkMode = currentVariant === 'dark';
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const searchResults = searchIndex.filter((item) => {
    if (!normalizedQuery) return true;
    return `${item.title} ${item.description}`.toLowerCase().includes(normalizedQuery);
  });

  const goToResult = (path: string) => {
    navigate(path);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <header
      className={`site-header ${darkMode ? 'site-header-dark' : 'site-header-light'} ${isScrolled ? 'site-header-scrolled' : ''} ${className}`}
    >
      <div className="site-header-inner">
        <Link to="/" className="site-brand">
          <img src={logoImage} alt="Gesta" className="h-9 w-auto object-contain" />
        </Link>

        <nav className="site-nav hidden lg:flex">
          {navItems.map((item) => (
            <Link key={item.label} to={item.to}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="site-actions">
          <button type="button" className="site-search" onClick={() => setIsSearchOpen((prev) => !prev)}>
            <Search className="h-4 w-4" />
          </button>
          <Button asChild variant="secondary" className="site-login-btn">
            <Link to="/login">Iniciar sesion</Link>
          </Button>
          <Button asChild className="site-contact-btn">
            <Link to="/register">Contact Us</Link>
          </Button>
        </div>
      </div>

      {isSearchOpen && (
        <div className="site-search-panel">
          <input
            autoFocus
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setIsSearchOpen(false);
                setSearchQuery('');
              }
              if (e.key === 'Enter' && searchResults.length > 0) {
                goToResult(searchResults[0].to);
              }
            }}
            placeholder="Buscar en GSTA (precios, recursos, blogs...)"
            className="site-search-input"
          />
          <div className="site-search-results">
            {searchResults.length > 0 ? (
              searchResults.slice(0, 8).map((result) => (
                <button key={result.to} type="button" className="site-search-result" onClick={() => goToResult(result.to)}>
                  <strong>{result.title}</strong>
                  <span>{result.description}</span>
                </button>
              ))
            ) : (
              <p className="site-search-empty">No encontramos resultados para tu busqueda.</p>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
