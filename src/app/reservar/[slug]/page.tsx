'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  CheckCircle2,
  ShieldCheck,
  Zap,
  ArrowLeft,
  LayoutDashboard,
  Users,
  Trophy,
} from 'lucide-react';
import {
  getCanchas,
  getHorarios,
  getFechaISO,
  calcularTarifaCancha,
  loadReservas,
  saveReservas,
  loadClientes,
  saveClientes,
  getNombreComplejo,
} from '@/lib/storage';
import { Cancha, ReservaCancha } from '@/lib/types';
import TicketCanchaCanvas from '@/components/TicketCanchaCanvas';

export default function TurneroPublicoPage() {
  const canchas = getCanchas();
  const horarios = getHorarios();

  const [complejo, setComplejo] = useState('Complejo Deportivo Oberá');
  const [canchaSeleccionada, setCanchaSeleccionada] = useState<Cancha>(canchas[0]);
  const [fecha, setFecha] = useState<string>(getFechaISO(0));
  const [horaSeleccionada, setHoraSeleccionada] = useState<string>('');
  const [nombreJugador, setNombreJugador] = useState('');
  const [telefonoJugador, setTelefonoJugador] = useState('');
  const [modalidadPago, setModalidadPago] = useState<'sena' | 'libre'>('sena');

  const [reservas, setReservas] = useState<ReservaCancha[]>([]);
  const [reservaConfirmada, setReservaConfirmada] = useState<ReservaCancha | null>(null);
  const [procesandoPago, setProcesandoPago] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nombreParam = getNombreComplejo(params.get('complejo'));
    setComplejo(nombreParam);

    const canchaParam = params.get('cancha');
    if (canchaParam) {
      const encontrada = canchas.find((c) =>
        c.nombre.toLowerCase().includes(canchaParam.toLowerCase())
      );
      if (encontrada) setCanchaSeleccionada(encontrada);
    }

    setReservas(loadReservas());
  }, []);

  // Verifica qué horarios están ocupados para la cancha y fecha elegida
  const horariosOcupados = reservas
    .filter(
      (r) =>
        r.canchaId === canchaSeleccionada.id &&
        r.fecha === fecha &&
        r.estado !== 'liberada'
    )
    .map((r) => r.hora);

  const tarifaActual = horaSeleccionada
    ? calcularTarifaCancha(canchaSeleccionada, horaSeleccionada)
    : canchaSeleccionada.precioNoche;
  const montoSena = Math.round(tarifaActual * 0.3);

  const handleConfirmarReserva = (e: React.FormEvent) => {
    e.preventDefault();
    if (!horaSeleccionada || !nombreJugador.trim() || !telefonoJugador.trim()) return;

    setProcesandoPago(true);

    // Simula breve latencia de confirmación / redirección Mercado Pago
    setTimeout(() => {
      const nuevaReserva: ReservaCancha = {
        id: `res-${Date.now()}`,
        canchaId: canchaSeleccionada.id,
        canchaNombre: canchaSeleccionada.nombre,
        fecha,
        hora: horaSeleccionada,
        clienteNombre: nombreJugador.trim(),
        clienteTelefono: telefonoJugador.trim(),
        tipoReserva: 'puntual',
        estado: modalidadPago === 'sena' ? 'senada' : 'confirmada',
        precioCancha: tarifaActual,
        senaAbonada: modalidadPago === 'sena' ? montoSena : 0,
        consumos: [],
        notas:
          modalidadPago === 'sena'
            ? 'Seña 30% abonada online vía Mercado Pago'
            : 'Reserva web · Abona 100% en cancha',
      };

      const actualizadas = [...reservas, nuevaReserva];
      setReservas(actualizadas);
      saveReservas(actualizadas);

      // Actualiza o registra cliente en el Club de Puntos (+10 pts por partido)
      const clientes = loadClientes();
      const telLimpio = telefonoJugador.replace(/\D/g, '');
      const idx = clientes.findIndex((c) => c.telefono.replace(/\D/g, '') === telLimpio);
      if (idx >= 0) {
        clientes[idx].partidosJugados += 1;
        clientes[idx].puntos += 10;
      } else {
        clientes.push({
          id: `cli-${Date.now()}`,
          nombre: nombreJugador.trim(),
          telefono: telefonoJugador.trim(),
          partidosJugados: 1,
          puntos: 10,
          esAbonadoFijo: false,
        });
      }
      saveClientes(clientes);

      setProcesandoPago(false);
      setReservaConfirmada(nuevaReserva);
    }, 650);
  };

  // Botones rápidos de fecha (Hoy, Mañana, Pasado, +3 días)
  const fechasRapidas = [0, 1, 2, 3].map((offset) => {
    const iso = getFechaISO(offset);
    const d = new Date(`${iso}T12:00:00`);
    const diaSemana = d.toLocaleDateString('es-AR', { weekday: 'short' });
    const diaNum = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
    return {
      iso,
      etiqueta: offset === 0 ? 'Hoy' : offset === 1 ? 'Mañana' : diaSemana.toUpperCase(),
      sub: diaNum,
    };
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* Topbar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur border-b border-slate-800">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Inicio Demo</span>
          </Link>

          <div className="text-center">
            <span className="font-black text-base text-white block leading-none">
              {complejo}
            </span>
            <span className="text-[11px] text-emerald-400 font-medium">
              Turnero Online 24/7
            </span>
          </div>

          <Link
            href={`/panel?complejo=${encodeURIComponent(complejo)}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/30 hover:bg-amber-400/25 transition"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ver Panel Dueño</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-8">
        {reservaConfirmada ? (
          /* PANTALLA DE ÉXITO + TICKET PNG */
          <div className="space-y-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4" />
                  Turno Confirmado
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-white mt-1">
                  ¡Cancha reservada, {reservaConfirmada.clienteNombre}!
                </h1>
              </div>

              <div className="px-3.5 py-2 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                <Trophy className="w-4 h-4" />
                <span>+10 Puntos sumados</span>
              </div>
            </div>

            <TicketCanchaCanvas complejo={complejo} reserva={reservaConfirmada} />

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-between items-center border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setReservaConfirmada(null);
                  setHoraSeleccionada('');
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-bold bg-slate-800 hover:bg-slate-700 text-white transition"
              >
                + Reservar otro turno
              </button>

              <Link
                href={`/panel?complejo=${encodeURIComponent(complejo)}`}
                className="w-full sm:w-auto text-center px-5 py-3 rounded-xl text-sm font-extrabold bg-amber-400 hover:bg-amber-300 text-slate-950 transition"
              >
                Ver cómo impactó en el Panel del Dueño →
              </Link>
            </div>
          </div>
        ) : (
          /* FLUJO DE RESERVA EN 3 PASOS */
          <form onSubmit={handleConfirmarReserva} className="space-y-8">
            {/* PASO 1: ELEGIR CANCHA */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400">
                  1. Elegí tu cancha
                </h2>
                <span className="text-xs text-slate-400">Bloques de 60 min</span>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                {canchas.map((c) => {
                  const activa = c.id === canchaSeleccionada.id;
                  return (
                    <button
                      type="button"
                      key={c.id}
                      onClick={() => {
                        setCanchaSeleccionada(c);
                        setHoraSeleccionada('');
                      }}
                      className={`text-left p-4 rounded-2xl border transition ${
                        activa
                          ? 'bg-emerald-500/15 border-emerald-400 shadow-lg shadow-emerald-500/10'
                          : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-white">{c.nombre}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                      </div>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{c.superficie}</p>
                      <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs">
                        <span className="text-slate-400 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> {c.capacidad} jug.
                        </span>
                        <span className="font-bold text-emerald-400">
                          ${c.precioNoche.toLocaleString('es-AR')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* PASO 2: ELEGIR FECHA Y HORARIO */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400">
                  2. Fecha y Horario Disponible
                </h2>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={fecha}
                    min={getFechaISO(0)}
                    onChange={(e) => {
                      setFecha(e.target.value);
                      setHoraSeleccionada('');
                    }}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-white outline-none"
                  />
                </div>
              </div>

              {/* Atajos de fecha */}
              <div className="grid grid-cols-4 gap-2">
                {fechasRapidas.map((f) => (
                  <button
                    type="button"
                    key={f.iso}
                    onClick={() => {
                      setFecha(f.iso);
                      setHoraSeleccionada('');
                    }}
                    className={`py-2.5 px-2 rounded-xl border text-center transition ${
                      fecha === f.iso
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="block text-xs">{f.etiqueta}</span>
                    <span className="block text-[11px] opacity-80">{f.sub}</span>
                  </button>
                ))}
              </div>

              {/* Grilla de horarios */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {horarios.map((h) => {
                  const ocupado = horariosOcupados.includes(h);
                  const seleccionado = horaSeleccionada === h;
                  const precioHora = calcularTarifaCancha(canchaSeleccionada, h);
                  const esNoche = parseInt(h.split(':')[0], 10) >= 19;

                  return (
                    <button
                      type="button"
                      key={h}
                      disabled={ocupado}
                      onClick={() => setHoraSeleccionada(h)}
                      className={`p-3 rounded-xl border text-center transition ${
                        ocupado
                          ? 'bg-slate-900/40 border-slate-800/60 text-slate-600 cursor-not-allowed line-through'
                          : seleccionado
                          ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-black shadow-lg shadow-emerald-500/20'
                          : 'bg-slate-900 border-slate-800 hover:border-emerald-500/50 text-white'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 text-sm font-extrabold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{h}</span>
                      </div>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          ocupado
                            ? 'text-rose-400/70 no-underline'
                            : seleccionado
                            ? 'text-slate-900 font-bold'
                            : 'text-slate-400'
                        }`}
                      >
                        {ocupado
                          ? 'Ocupado'
                          : `$${(precioHora / 1000).toFixed(0)}k ${esNoche ? '💡' : '☀️'}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* PASO 3: DATOS DEL CAPITÁN Y SEÑA */}
            {horaSeleccionada && (
              <section className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-400">
                  3. Tus datos y confirmación
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      Nombre del Capitán o Equipo *
                    </label>
                    <input
                      type="text"
                      required
                      value={nombreJugador}
                      onChange={(e) => setNombreJugador(e.target.value)}
                      placeholder="Ej: Juan Pérez (Los Galácticos)"
                      className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                      WhatsApp de contacto *
                    </label>
                    <input
                      type="tel"
                      required
                      value={telefonoJugador}
                      onChange={(e) => setTelefonoJugador(e.target.value)}
                      placeholder="Ej: 3755 612345"
                      className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-400 rounded-xl px-4 py-3 text-sm text-white outline-none"
                    />
                  </div>
                </div>

                {/* Modalidad: Seña MP vs Reserva Libre */}
                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalidadPago('sena')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      modalidadPago === 'sena'
                        ? 'bg-emerald-500/15 border-emerald-400'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-400 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" /> CONGELAR CON SEÑA (30%)
                      </span>
                      <span className="font-black text-sm text-white">
                        ${montoSena.toLocaleString('es-AR')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Confirmación prioritaria con Mercado Pago. Pagás el resto ($
                      {(tarifaActual - montoSena).toLocaleString('es-AR')}) en cancha.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalidadPago('libre')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      modalidadPago === 'libre'
                        ? 'bg-amber-400/15 border-amber-400'
                        : 'bg-slate-950 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-400 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> RESERVA SIN SEÑA
                      </span>
                      <span className="font-black text-sm text-white">$0 hoy</span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      Abonás el total de ${tarifaActual.toLocaleString('es-AR')} al llegar al predio.
                    </p>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={procesandoPago}
                  className="w-full py-4 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-60 text-slate-950 font-black text-base transition shadow-lg shadow-emerald-500/20"
                >
                  {procesandoPago
                    ? 'Procesando confirmación...'
                    : modalidadPago === 'sena'
                    ? `Confirmar y Señar $${montoSena.toLocaleString('es-AR')} con Mercado Pago`
                    : `Confirmar Turno (${horaSeleccionada} hs)`}
                </button>
              </section>
            )}
          </form>
        )}
      </main>
    </div>
  );
}