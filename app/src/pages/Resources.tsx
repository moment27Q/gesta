import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, LifeBuoy, MessageSquare, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';

const resourceCards = [
  {
    id: 'guia-implementacion',
    title: 'Guia de implementacion',
    description: 'Paso a paso para configurar inventario, categorias y proveedores.',
    icon: BookOpen,
    content:
      'Aprende a configurar tu catalogo inicial, niveles de stock, movimientos y permisos del equipo en menos de una hora.',
  },
  {
    id: 'plantillas-operacion',
    title: 'Plantillas de operacion',
    description: 'Formatos recomendados para entradas, salidas y auditorias semanales.',
    icon: FileText,
    content:
      'Incluye plantillas para control diario de inventario, checklist de recepcion de mercaderia y formatos de corte semanal.',
  },
  {
    id: 'centro-soporte',
    title: 'Centro de soporte',
    description: 'Canales de ayuda para resolver dudas de tu equipo en minutos.',
    icon: LifeBuoy,
    content:
      'Accede a soporte por correo, base de conocimientos y sesiones guiadas para resolver incidencias operativas rapidamente.',
  },
];

const blogPosts = [
  {
    id: 'blog-stock-seguro',
    title: '5 practicas para evitar quiebres de stock',
    description: 'Estrategias practicas para reducir faltantes y mejorar disponibilidad de productos.',
    date: 'Mar 2026',
  },
  {
    id: 'blog-compras-inteligentes',
    title: 'Como optimizar compras con datos reales',
    description: 'Aprende a comprar con mejor criterio usando rotacion, demanda y tiempos de reposicion.',
    date: 'Mar 2026',
  },
  {
    id: 'blog-control-movimientos',
    title: 'Control de movimientos sin errores',
    description: 'Metodologia para entradas y salidas mas ordenadas en equipos de tienda y almacen.',
    date: 'Mar 2026',
  },
];

const faqItems = [
  'Como migrar mis productos desde Excel?',
  'Puedo gestionar mas de una tienda?',
  'Que reportes incluye cada plan?',
  'Como agrego usuarios de mi equipo?',
];

type ResourceModalItem = {
  type: 'blog' | 'recurso';
  title: string;
  description: string;
};

export function Resources() {
  const [selectedItem, setSelectedItem] = useState<ResourceModalItem | null>(null);

  return (
    <div id="top" className="landing-v2 min-h-screen pt-6">
      <MarketingHeader variant="light" transformOnScroll />

      <main className="mx-auto mt-10 w-full max-w-[1240px] px-5 md:px-10">
        <h1 className="landing-title text-[48px] leading-[0.98] text-[#1f2328] md:text-[72px]">
          Recursos para tu equipo
        </h1>
        <p className="mt-5 max-w-3xl text-xl text-[#39424d]">
          Todo lo necesario para implementar, capacitar y operar tu inventario con buenas practicas.
        </p>

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          {resourceCards.map((card) => (
            <article
              key={card.title}
              className="rounded-2xl border border-[#bfdbfe] bg-[#ffffff] p-6 shadow-[0_10px_22px_rgba(37,99,235,0.12)]"
            >
              <card.icon className="h-6 w-6 text-[#2563eb]" />
              <h2 className="mt-4 text-2xl font-bold text-[#22262c]">{card.title}</h2>
              <p className="mt-3 text-[#3e444b]">{card.description}</p>
              <Button
                className="landing-btn-primary mt-6 h-11 rounded-xl px-5 text-base font-semibold"
                onClick={() =>
                  setSelectedItem({
                    type: 'recurso',
                    title: card.title,
                    description: card.content,
                  })
                }
              >
                Ver recurso
              </Button>
            </article>
          ))}
        </section>

        <section className="mt-12 rounded-2xl border border-[#bfdbfe] bg-[#ffffff] p-6">
          <div className="grid gap-4 xl:grid-cols-[260px_1fr]">
            <aside className="rounded-xl bg-[#f8fbff] p-4">
              <h2 className="landing-card-serif text-5xl text-[#1f2328]">Blogs</h2>
              <p className="mt-3 text-[#5f6872]">
                Mantente al dia con novedades, ideas y mejoras para optimizar tu operacion.
              </p>
              <div className="mt-5 space-y-2">
                <Button
                  className="h-10 w-full rounded-full bg-[#f59e0b] text-white hover:bg-[#d97706]"
                  onClick={() =>
                    setSelectedItem({
                      type: 'blog',
                      title: 'Todos los blogs de GSTA',
                      description:
                        'Aqui veras articulos de implementacion, buenas practicas de inventario, optimizacion de compras y casos reales de negocio.',
                    })
                  }
                >
                  Browse all Blogs
                </Button>
                <Button
                  className="h-10 w-full rounded-full bg-[#2563eb] text-white hover:bg-[#1d4ed8]"
                  onClick={() =>
                    setSelectedItem({
                      type: 'blog',
                      title: 'Blogs de Tvision/GSTA',
                      description:
                        'Contenido especializado sobre control de stock, dashboards, operaciones y recomendaciones para escalar tu equipo.',
                    })
                  }
                >
                  GSTA Blogs
                </Button>
              </div>
            </aside>

            <div className="grid gap-4 md:grid-cols-3">
              {blogPosts.map((post) => (
                <article
                  key={post.id}
                  className="overflow-hidden rounded-xl border border-[#dbeafe] bg-white shadow-[0_8px_20px_rgba(37,99,235,0.08)]"
                >
                  <div className="relative h-32 bg-gradient-to-r from-[#1d4ed8] to-[#60a5fa]">
                    <div className="absolute right-2 top-2 rounded-md bg-[#f59e0b] px-2 py-1 text-xs font-bold text-white">
                      {post.date}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-2xl font-bold leading-tight text-[#f97316]">{post.title}</h3>
                    <p className="mt-2 text-sm text-[#4b5563]">{post.description}</p>
                    <Button
                      className="mt-4 h-10 rounded-full bg-[#ff6b57] px-6 text-white hover:bg-[#ef5b46]"
                      onClick={() =>
                        setSelectedItem({
                          type: 'blog',
                          title: post.title,
                          description: post.description,
                        })
                      }
                    >
                      View post
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-12 space-y-4">
          {resourceCards.map((card) => (
            <article
              id={card.id}
              key={card.id}
              className="rounded-2xl border border-[#bfdbfe] bg-[#ffffff] p-6 shadow-[0_10px_22px_rgba(37,99,235,0.09)]"
            >
              <h3 className="landing-card-serif text-3xl text-[#1f2328]">{card.title}</h3>
              <p className="mt-3 text-[#425466]">{card.content}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild className="landing-btn-primary h-10 rounded-lg px-4 font-semibold">
                  <Link to="/register">Solicitar demo</Link>
                </Button>
                <Button
                  variant="secondary"
                  className="auth-soft-btn h-10 rounded-lg px-4 font-semibold"
                  onClick={() =>
                    setSelectedItem({
                      type: 'recurso',
                      title: card.title,
                      description: card.content,
                    })
                  }
                >
                  Abrir detalle
                </Button>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-12 space-y-4">
          {blogPosts.map((post) => (
            <article
              id={post.id}
              key={post.id}
              className="rounded-2xl border border-[#bfdbfe] bg-[#ffffff] p-6 shadow-[0_10px_22px_rgba(37,99,235,0.09)]"
            >
              <h3 className="landing-card-serif text-3xl text-[#1f2328]">{post.title}</h3>
              <p className="mt-3 text-[#425466]">
                {post.description} Este articulo incluye recomendaciones accionables, errores comunes y un
                plan de aplicacion para equipos de operaciones.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Button asChild className="landing-btn-primary h-10 rounded-lg px-4 font-semibold">
                  <Link to="/register">Quiero implementarlo</Link>
                </Button>
                <Button
                  variant="secondary"
                  className="auth-soft-btn h-10 rounded-lg px-4 font-semibold"
                  onClick={() =>
                    setSelectedItem({
                      type: 'blog',
                      title: post.title,
                      description: post.description,
                    })
                  }
                >
                  Abrir detalle
                </Button>
              </div>
            </article>
          ))}
        </section>

        <section className="mt-12 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-[#bfdbfe] bg-[#eff6ff] p-6">
            <h3 className="landing-card-serif text-4xl text-[#1f2328]">Preguntas frecuentes</h3>
            <ul className="mt-5 space-y-3">
              {faqItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-[#2f3439]">
                  <Check className="mt-1 h-4 w-4 text-[#2563eb]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="rounded-2xl border border-[#bfdbfe] bg-[#ffffff] p-6">
            <div className="flex items-center gap-2 text-[#1f2328]">
              <MessageSquare className="h-5 w-5 text-[#2563eb]" />
              <h3 className="landing-card-serif text-4xl">Habla con soporte</h3>
            </div>
            <p className="mt-4 text-[#3e444b]">
              Nuestro equipo te ayuda a configurar flujos, capacitar personal y resolver dudas operativas.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild className="landing-btn-primary h-11 rounded-xl px-5 text-base font-semibold">
                <a
                  href="https://wa.me/51971471039?text=Hola%2C%20quiero%20hablar%20con%20soporte%20de%20GSTA."
                  target="_blank"
                  rel="noreferrer"
                >
                  Contactar soporte
                </a>
              </Button>
              <Button asChild variant="secondary" className="auth-soft-btn h-11 rounded-xl px-5 text-base font-semibold">
                <Link to="/pricing">Ver planes</Link>
              </Button>
            </div>
          </article>
        </section>
      </main>
      <div className="mt-24">
        <MarketingFooter />
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f172a]/60 px-4 py-8">
          <article className="w-full max-w-2xl rounded-2xl border border-[#bfdbfe] bg-white p-6 shadow-[0_25px_60px_rgba(15,23,42,0.35)]">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#2563eb]">{selectedItem.type}</p>
            <h3 className="mt-2 text-3xl font-bold text-[#1f2937]">{selectedItem.title}</h3>
            <p className="mt-4 leading-relaxed text-[#4b5563]">
              {selectedItem.description} Te podemos compartir una version extendida y guia de aplicacion
              para tu negocio cuando lo necesites.
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button
                variant="secondary"
                className="auth-soft-btn h-10 rounded-lg px-4 font-semibold"
                onClick={() => setSelectedItem(null)}
              >
                Cerrar
              </Button>
              <Button asChild className="landing-btn-primary h-10 rounded-lg px-4 font-semibold">
                <Link to="/register">Solicitar demo</Link>
              </Button>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}
