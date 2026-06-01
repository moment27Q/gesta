import { Link } from 'react-router-dom';
import logoImage from '@/imagenes/image.png';

export function MarketingFooter() {
  return (
    <footer className="landing-footer-v3" id="contacto">
      <div className="landing-footer-inner">
        <div>
          <img src={logoImage} alt="Gesta" className="h-9 w-auto object-contain" />
          <p>Business software para inventario, compras y distribucion.</p>
        </div>
        <div>
          <h4>Contacto</h4>
          <p>hola@gesta.app</p>
          <p>+51 999 999 999</p>
        </div>
        <div>
          <h4>Recursos</h4>
          <Link to="/pricing">Precios</Link>
          <Link to="/resources">Recursos</Link>
          <Link to="/register">Demo</Link>
        </div>
        <div className="landing-footer-logo-box">
          <img src={logoImage} alt="Logo Gesta" className="landing-footer-brand-image" />
          <p className="landing-footer-brand-text">GESTA</p>
        </div>
      </div>
    </footer>
  );
}
