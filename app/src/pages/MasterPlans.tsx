import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MainLayout } from '@/components/layout/MainLayout';
import { useInventory } from '@/hooks/useInventory';
import { useState } from 'react';
import type { PlanType } from '@/types';

const plans: { key: PlanType; title: string; price: string; note: string; features: string[] }[] = [
  {
    key: 'BASICO',
    title: 'Plan Basico mensual',
    price: '$10',
    note: '/mes',
    features: [
      'Servicio economico para bodegas pequenas',
      'Registrar productos',
      'Controlar el stock',
    ],
  },
  {
    key: 'INTERMEDIO',
    title: 'Plan Intermedio mensual',
    price: '$22',
    note: '/mes',
    features: [
      'Alertas de reposicion',
      'Reportes de ventas',
      'Control de productos vencidos',
    ],
  },
  {
    key: 'PREMIUM',
    title: 'Plan Premium mensual',
    price: '$32',
    note: '/mes',
    features: ['Bot con IA', 'Sugerencias de compra', 'Reportes avanzados'],
  },
];

export function MasterPlans() {
  const { state, dispatch, getPlanByEmail, getAccountsByQuery } = useInventory();
  const [targetEmail, setTargetEmail] = useState('');

  const assignPlan = (plan: PlanType) => {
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

  const currentPlan = targetEmail.trim() ? getPlanByEmail(targetEmail.trim()) : undefined;
  const filteredAccounts = getAccountsByQuery(targetEmail);

  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Asignacion de Planes</h1>
        <p className="mt-1 text-gray-500">
          Como master puedes asignar los planes existentes a cualquier cuenta.
        </p>
      </div>

      <section className="rounded-2xl border border-[#bfdbfe] bg-white p-6">
        <div className="flex items-center gap-2 text-[#1d4ed8]">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-sm font-semibold uppercase tracking-wide">Panel Master</span>
        </div>

        <div className="mt-4 max-w-[420px]">
          <Input
            value={targetEmail}
            onChange={(e) => setTargetEmail(e.target.value)}
            placeholder="cuenta@negocio.com"
          />
        </div>

        <div className="mt-3 max-w-[560px] space-y-2">
          {filteredAccounts.length === 0 ? (
            <p className="text-sm text-[#6b7280]">No se encontraron cuentas.</p>
          ) : (
            filteredAccounts.map((account) => (
              <button
                key={account.email}
                type="button"
                className="flex w-full items-center justify-between rounded-lg border border-[#e5e7eb] px-3 py-2 text-left text-sm hover:bg-[#f8fafc]"
                onClick={() => setTargetEmail(account.email)}
              >
                <span>{account.email}</span>
                <span className="text-xs uppercase tracking-wide text-[#6b7280]">{account.role}</span>
              </button>
            ))
          )}
        </div>

        {targetEmail.trim() && (
          <p className="mt-3 text-sm text-[#334155]">
            Plan actual: <strong>{currentPlan?.plan ?? 'SIN PLAN ASIGNADO'}</strong>
          </p>
        )}
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.key} className="rounded-2xl border border-[#bfdbfe] bg-white p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#6b6f74]">{plan.title}</p>
            <p className="mt-2 text-4xl font-extrabold text-[#22262c]">
              {plan.price}
              <span className="ml-1 text-base font-medium text-[#70757c]">{plan.note}</span>
            </p>

            <ul className="mt-4 space-y-2 text-[#2f3439]">
              {plan.features.map((feature) => (
                <li key={feature}>- {feature}</li>
              ))}
            </ul>

            <Button
              className="landing-btn-primary mt-6 h-11 w-full rounded-xl text-base font-semibold"
              onClick={() => assignPlan(plan.key)}
              disabled={!targetEmail.trim()}
            >
              Asignar plan
            </Button>
          </article>
        ))}
      </section>

      <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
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
      </section>
    </MainLayout>
  );
}
