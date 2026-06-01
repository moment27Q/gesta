import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MarketingHeader } from '@/components/layout/MarketingHeader';
import { MarketingFooter } from '@/components/layout/MarketingFooter';
import { useInventory } from '@/hooks/useInventory';
import type { PlanType } from '@/types';

const plans = [
  {
    key: 'BASICO' as const,
    name: 'Basico mensual',
    price: '$10',
    note: '/mes',
    description: 'Servicio economico para bodegas pequenas que necesitan registrar productos y controlar el stock.',
    features: ['Registro de productos', 'Control de stock', 'Enfoque para bodegas pequenas'],
  },
  {
    key: 'INTERMEDIO' as const,
    name: 'Plan Intermedio mensual',
    price: '$22',
    note: '/mes',
    description: 'Incluye alertas de reposicion, reportes de ventas y control de productos vencidos.',
    features: ['Alertas de reposicion', 'Reportes de ventas', 'Control de productos vencidos'],
  },
  {
    key: 'PREMIUM' as const,
    name: 'Plan Premium mensual',
    price: '$32',
    note: '/mes',
    description: 'Incluye bot con IA, sugerencias de compra y reportes avanzados.',
    features: ['Bot con IA', 'Sugerencias de compra', 'Reportes avanzados'],
  },
];

export function Pricing() {
  const { state, dispatch, getPlanByEmail } = useInventory();
  const [targetEmail, setTargetEmail] = useState('');
  const isMaster = state.currentUser?.role === 'master';

  const assignPlan = (plan: PlanType) => {
    if (!isMaster) {
      return;
    }

    const normalizedEmail = targetEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      return;
    }

    dispatch({
      type: 'ASSIGN_PLAN',
      payload: {
        email: normalizedEmail,
        userName: normalizedEmail.split('@')[0] || normalizedEmail,
        plan,
        assignedBy: state.currentUser?.email ?? 'master@gesta.com',
      },
    });
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6]">
      <section className="bg-gradient-to-r from-[#1d4ed8] via-[#2563eb] to-[#3b82f6] px-5 pb-12 pt-5 text-white md:px-10">
        <MarketingHeader variant="dark" transformOnScroll switchToLightOnScroll />

        <div className="mx-auto mt-14 w-full max-w-[1240px] pb-5 text-center">
          <h1 className="landing-title text-balance text-4xl leading-tight md:text-6xl">
            Gesta SaaS Pricing & Installation Packages
          </h1>
        </div>
      </section>

      <main className="mx-auto w-full max-w-[1240px] px-5 pb-16 pt-5 md:px-10">
        <p className="text-sm text-[#6b7280]">
          <Link to="/" className="font-semibold text-[#2563eb] underline underline-offset-2">
            Home
          </Link>{' '}
          {'>'} Gesta SaaS Pricing & Installation Packages
        </p>

        <div className="mt-10 flex justify-center">
          <Button asChild className="h-11 rounded-full bg-[#2563eb] px-7 text-sm font-bold text-white hover:bg-[#1d4ed8]">
            <Link to="/register">Request a demo</Link>
          </Button>
        </div>

        <section className="mx-auto mt-10 max-w-[700px] text-lg leading-relaxed text-[#4b5563]">
          <p>
            Gesta es un software ERP para empresas de almacenamiento y distribucion. Con herramientas
            practicas y modulos de control, puedes administrar todas las areas desde una sola plataforma.
          </p>
          <p className="mt-4">
            Nuestro paquete <strong>Select</strong> te permite iniciar rapido con una cuota mensual simple,
            sin costos ocultos y con una implementacion guiada para tu equipo.
          </p>
          <p className="mt-4">
            El paquete <strong>Enterprise</strong> esta pensado para operaciones mas grandes que requieren
            personalizacion, soporte prioritario y un plan de despliegue a medida.
          </p>
          <p className="mt-4">
            A continuacion puedes revisar los planes y elegir la opcion ideal segun el crecimiento de tu
            negocio.
          </p>
        </section>

        <section className="mt-14">
          <h2 className="landing-title text-center text-4xl text-[#111827] md:text-5xl">Planes disponibles</h2>
          <p className="mx-auto mt-4 max-w-3xl text-center text-lg text-[#4b5563]">
            Elige el plan ideal para tu etapa actual y escala cuando lo necesites.
          </p>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className="rounded-2xl border border-[#bfdbfe] bg-[#ffffff] p-6 shadow-[0_10px_22px_rgba(37,99,235,0.12)]"
            >
              <p className="text-sm font-semibold uppercase tracking-wide text-[#6b6f74]">{plan.name}</p>
              <p className="mt-2 text-4xl font-extrabold text-[#22262c]">
                {plan.price}
                <span className="ml-1 text-base font-medium text-[#70757c]">{plan.note}</span>
              </p>
              <p className="mt-3 text-[#3e444b]">{plan.description}</p>

              <ul className="mt-5 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-[#2f3439]">
                    <Check className="h-4 w-4 text-[#2563eb]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              {isMaster ? (
                <Button
                  className="landing-btn-primary mt-6 h-11 w-full rounded-xl text-base font-semibold"
                  onClick={() => assignPlan(plan.key as PlanType)}
                  disabled={!targetEmail.trim()}
                >
                  Asignar plan
                </Button>
              ) : (
                <Button className="landing-btn-primary mt-6 h-11 w-full rounded-xl text-base font-semibold">
                  Elegir plan
                </Button>
              )}
            </article>
          ))}
        </section>

        {isMaster && (
          <section className="mt-10 rounded-2xl border border-[#bfdbfe] bg-white p-6">
            <h3 className="text-2xl font-bold text-[#111827]">Panel Master</h3>
            <p className="mt-2 text-[#4b5563]">
              Ingresa el correo de la cuenta y luego usa los botones "Asignar plan".
            </p>
            <div className="mt-4 max-w-[420px]">
              <Input
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                placeholder="cuenta@negocio.com"
              />
            </div>
            {targetEmail.trim() && (
              <p className="mt-3 text-sm text-[#334155]">
                Plan actual:{' '}
                <strong>{getPlanByEmail(targetEmail)?.plan ?? 'SIN PLAN ASIGNADO'}</strong>
              </p>
            )}
            <div className="mt-5">
              <p className="text-sm font-semibold uppercase tracking-wide text-[#6b7280]">
                Cuentas con plan asignado
              </p>
              <div className="mt-3 space-y-2">
                {state.accountPlans.length === 0 ? (
                  <p className="text-sm text-[#6b7280]">Aun no hay asignaciones.</p>
                ) : (
                  state.accountPlans.map((account) => (
                    <div
                      key={account.email}
                      className="flex items-center justify-between rounded-lg border border-[#e5e7eb] px-3 py-2 text-sm"
                    >
                      <span>{account.email}</span>
                      <span className="font-semibold text-[#1d4ed8]">{account.plan}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}
      </main>
      <MarketingFooter />
    </div>
  );
}
