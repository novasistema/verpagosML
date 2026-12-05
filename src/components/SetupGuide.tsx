import { useState, type ReactNode } from 'react';
import { AlertCircle, Bell, CheckCircle2, ExternalLink, ShieldCheck, Users } from 'lucide-react';
import { ApiError } from '../api';
import { startMercadoPagoConnection } from '../mercadopagoConnect';
import { AppServerStatus } from '../types';

interface SetupGuideProps {
  status: AppServerStatus;
  alertsReady: boolean;
  onEnableAlerts: () => Promise<void>;
  onOpenTeam: () => void;
  onDismiss: () => void;
}

function Step({ n, done, title, children }: { n: number; done: boolean; title: string; children: ReactNode }) {
  return (
    <li className={`rounded-2xl border p-4 ${done ? 'bg-emerald-50 border-emerald-200' : 'bg-white border-slate-200'}`}>
      <div className="flex items-center gap-2.5">
        {done ? (
          <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
        ) : (
          <span className="w-6 h-6 rounded-full bg-[#009ee3] text-white text-xs font-bold flex items-center justify-center shrink-0">
            {n}
          </span>
        )}
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
      </div>
      <div className="mt-2 pl-8.5 text-xs text-slate-600 space-y-2.5">{children}</div>
    </li>
  );
}

/** First-run guide for the owner: three steps from zero to receiving payments at the counter. */
export function SetupGuide({ status, alertsReady, onEnableAlerts, onOpenTeam, onDismiss }: SetupGuideProps) {
  const [isConnecting, setIsConnecting] = useState(false);
  const [teamDone, setTeamDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const connected = status.configured;
  const reconnect = status.needsReauth;

  const connect = async () => {
    setError(null);
    setIsConnecting(true);
    try {
      await startMercadoPagoConnection();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo abrir Mercado Pago. Probá de nuevo.');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <section id="setup-guide" aria-label="Puesta en marcha" className="mb-6 bg-sky-50 border-2 border-[#009ee3]/40 rounded-2xl p-4 sm:p-5">
      <h2 className="text-base font-bold text-slate-900">
        {reconnect ? 'Volvé a conectar tu Mercado Pago' : connected ? '¡Ya estás conectado! Dos pasos más' : 'Empezá a recibir tus cobros en 3 pasos'}
      </h2>

      {error && (
        <div role="alert" className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      <ol className="mt-4 grid gap-3 lg:grid-cols-3">
        <Step n={1} done={connected} title={connected ? `Mercado Pago conectado: ${status.linkedAccount?.nickname}` : 'Conectá tu Mercado Pago'}>
          {connected ? (
            <p>Los cobros de esta cuenta van a aparecer acá.</p>
          ) : (
            <>
              <p>
                Se abre la página de Mercado Pago. Entrás con <strong>el mismo email y contraseña de siempre</strong> y tocás{' '}
                <strong>Autorizar</strong>. Volvés acá solo.
              </p>
              <button
                id="btn-guide-connect"
                type="button"
                onClick={connect}
                disabled={isConnecting || !status.oauthReady}
                className="w-full py-3 rounded-xl bg-[#009ee3] hover:bg-[#008bd4] text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isConnecting ? 'Abriendo Mercado Pago...' : reconnect ? 'Volver a conectar' : 'Entrar con mi Mercado Pago'}
                <ExternalLink className="w-4 h-4" />
              </button>
              <p className="flex items-start gap-1.5 text-slate-500">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600 mt-0.5" />
                Tu contraseña la escribís en Mercado Pago, no acá. La app solo puede ver tus cobros: no puede mover tu dinero.
              </p>
              {!status.oauthReady && (
                <p className="text-rose-700">La conexión no está habilitada en esta instalación. Avisale a tu proveedor del sistema.</p>
              )}
            </>
          )}
        </Step>

        <Step n={2} done={alertsReady} title="Activá los avisos">
          <p>Para que suene y vibre cuando entra un cobro, y te avise aunque estés en otra ventana.</p>
          {!alertsReady && (
            <button
              id="btn-guide-alerts"
              type="button"
              onClick={onEnableAlerts}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              Activar sonido y avisos
            </button>
          )}
          <p className="text-slate-500">Hacelo en cada celular o computadora donde uses la app.</p>
        </Step>

        <Step n={3} done={teamDone} title="Sumá a tus cajas">
          <p>Mandales un enlace por WhatsApp: entran con su nombre, sin contraseña.</p>
          <button
            id="btn-guide-team"
            type="button"
            onClick={() => {
              setTeamDone(true);
              onOpenTeam();
            }}
            className="w-full py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            Invitar vendedores
          </button>
        </Step>
      </ol>

      {connected && (
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-slate-700">
            <strong>Probalo:</strong> transferí $10 a tu Mercado Pago desde otra cuenta. En menos de un minuto aparece acá con sonido.
          </p>
          <button
            id="btn-guide-dismiss"
            type="button"
            onClick={onDismiss}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 cursor-pointer"
          >
            Listo, ocultar guía
          </button>
        </div>
      )}
    </section>
  );
}
