import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import aboutPreview from '@/imagenes/section-about.png';
import extendedPreview from '@/imagenes/section-extended.png';
import trustedPreview from '@/imagenes/section-trusted.png';
import newsPreview from '@/imagenes/section-news.png';

const categoryCards = [
  { title: 'Control de Inventario', subtitle: 'Stock y alertas en tiempo real', tone: 'coral' },
  { title: 'Distribucion', subtitle: 'Pedidos y rutas de entrega', tone: 'blue' },
  { title: 'Compras', subtitle: 'Proveedores y reposicion inteligente', tone: 'indigo' },
  { title: 'Reportes', subtitle: 'Metricas para crecer con datos', tone: 'sky' },
];

const partnerLogos = ['Charles Taylor', 'Honest Grapes', 'Boutinot', 'Friarwood', 'Mackenway', "L'Art de Vin"];

const newsItems = [
  'Que hay de nuevo en Gesta SaaS (24/04/26)',
  'Wave 1 2026: cambios clave para tu operacion',
  'Costo real de sistemas fragmentados',
  'De correccion a confianza: aprendizajes',
];

export function Landing() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % 2);
    }, 6000);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="landing-v3 min-h-screen">
      <main className="landing-showcase w-full overflow-hidden">
        <MarketingHeader variant="dark" className="landing-topbar" transformOnScroll switchToLightOnScroll />

        <section className="landing-hero-v3">
          <div className={`landing-slide ${activeSlide === 0 ? 'is-active' : ''}`}>
            <div className="landing-hero-content">
              <p className="landing-kicker">Featured update</p>
              <h1 className="landing-title-v3">La plataforma para gestionar tu inventario sin friccion</h1>
              <p className="landing-subtitle-v3">
                Controla compras, ventas, stock y reportes desde un solo panel para tomar decisiones mas
                rapidas.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild className="landing-cta-v3">
                  <Link to="/register">Solicitar demo</Link>
                </Button>
                <Button asChild variant="secondary" className="landing-secondary-v3">
                  <Link to="/app">Ver demo interna</Link>
                </Button>
              </div>
            </div>
          </div>

          <div className={`landing-slide ${activeSlide === 1 ? 'is-active' : ''}`}>
            <div className="landing-hero-split">
              <div className="landing-hero-content">
                <p className="landing-kicker">Contacto rapido</p>
                <h2 className="landing-title-v3">Pide mas informacion de GSTA</h2>
                <p className="landing-subtitle-v3">
                  Te ayudamos a elegir el plan ideal y a implementar GSTA en tu negocio paso a paso.
                </p>
              </div>
              <form className="landing-inline-form">
                <div className="landing-form-head">
                  <h3>Solicita asesoria personalizada</h3>
                  <p>Te respondemos en menos de 24 horas con una propuesta para tu negocio.</p>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="name">Nombre</Label>
                  <Input id="name" placeholder="Tu nombre" className="landing-form-input" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="email">Correo</Label>
                  <Input id="email" type="email" placeholder="correo@empresa.com" className="landing-form-input" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="phone">Telefono</Label>
                  <Input id="phone" placeholder="+51 999 999 999" className="landing-form-input" />
                </div>
                <Button type="button" className="landing-cta-v3 landing-form-submit w-full">
                  Enviar solicitud
                </Button>
                <p className="landing-form-note">Tus datos se usan solo para contactarte sobre GSTA.</p>
              </form>
            </div>
          </div>

          <div className="landing-slider-dots">
            <button type="button" onClick={() => setActiveSlide(0)} aria-label="Ir a slide 1">
              <span className={activeSlide === 0 ? 'active' : ''} />
            </button>
            <button type="button" onClick={() => setActiveSlide(1)} aria-label="Ir a slide 2">
              <span className={activeSlide === 1 ? 'active' : ''} />
            </button>
          </div>
        </section>

        <section className="landing-cards-v3" id="funciones">
          {categoryCards.map((card) => (
            <article key={card.title} className={`landing-card-v3 ${card.tone}`}>
              <h3>{card.title}</h3>
              <p>{card.subtitle}</p>
            </article>
          ))}
        </section>
      </main>

      <section className="landing-scroll-section">
        <div className="landing-trusted-wrap">
          <h2>Trusted by</h2>
          <div className="landing-testimonial">
            <img src={trustedPreview} alt="Caso de exito de clientes Gesta" />
            <div>
              <p>
                Implementar Gesta nos permitio estandarizar procesos, reducir errores y mejorar la
                visibilidad financiera en todas las areas del negocio.
              </p>
              <span>James Fernandez, Financial Controller</span>
            </div>
          </div>
          <div className="landing-logo-row">
            {partnerLogos.map((logo) => (
              <article key={logo}>{logo}</article>
            ))}
          </div>
        </div>

        <div className="landing-about-block">
          <h2>About Gesta</h2>
          <p>
            Gesta es la opcion para negocios que necesitan control integral de inventario, compras,
            distribucion, reportes y operacion diaria en una plataforma moderna.
          </p>
          <div className="landing-feature-row">
            <img src={aboutPreview} alt="Vista funcional de Gesta" />
            <div>
              <h3>Drinks Functionality</h3>
              <p>
                Diseñada para distribuidores, bodegas y retail, con una experiencia clara para gestionar
                stock, movimientos y rentabilidad en tiempo real.
              </p>
              <Button className="landing-btn-primary mt-3 h-11 rounded-full px-6">Ver funcionalidad</Button>
            </div>
          </div>
          <div className="landing-feature-row reverse">
            <img src={extendedPreview} alt="Funciones extendidas de Gesta" />
            <div>
              <h3>Extended Functionality</h3>
              <p>
                Integraciones y modulos adicionales para cubrir escenarios avanzados: trazabilidad,
                control por ubicacion, alertas inteligentes y dashboards ejecutivos.
              </p>
              <Button className="landing-btn-primary mt-3 h-11 rounded-full px-6">Explorar modulos</Button>
            </div>
          </div>
        </div>

        <div className="landing-news-block">
          <h2>Latest news at Gesta</h2>
          <div className="landing-news-grid">
            {newsItems.map((item) => (
              <article key={item} className="landing-news-card">
                <img src={newsPreview} alt="Novedades de Gesta" />
                <h3>{item}</h3>
                <Button variant="secondary" className="auth-soft-btn h-9 rounded-full px-5 text-xs font-bold">
                  Ver post
                </Button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
