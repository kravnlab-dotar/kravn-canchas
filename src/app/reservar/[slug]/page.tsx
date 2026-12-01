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

  const [complejo, setComplejo] = useState('Complejo Deportivo Oberá');
  const [filtroDeporte, setFiltroDeporte] = useState<'Todos' | 'Fútbol' | 'Pádel'>('Todos');
  const [canchaSeleccionada, setCanchaSeleccionada] = useState<Cancha>(canchas[0]);
  const [fecha, setFecha] = useState<string>('');
  const [fechasRapidas, setFechasRapidas] = useState<
    { iso: string; etiqueta: string; sub: string }[]
  >([]);
  const [horaSeleccionada, setHoraSeleccionada] = useState<string>('');
  const [nombreJugador, setNombreJugador] = useState('');
  const [telefonoJugador, setTelefonoJugador] = useState('');
  const [modalidadPago, setModalidadPago] = useState<'sena' | 'libre'>('sena');

  const [reservas, setReservas] = useState<ReservaCancha[]>([]);
  const [reservaConfirmada, setReservaConfirmada] = useState<ReservaCancha | null>(null);
  const [procesandoPago, setProcesandoPago] = useState(false);

  const horarios = getHorarios(canchaSeleccionada);

  const canchasFiltradas = canchas.filter((c) =>
    filtroDeporte === 'Todos' ? true : c.deporte === filtroDeporte
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nombreParam = getNombreComplejo(params.get('complejo'));
    setComplejo(nombreParam);

    const canchaParam = params.get('cancha');
    if (canchaParam) {
      const encontrada = canchas.find((c) =>
        c.nombre.toLowerCase().includes(canchaParam.toLowerCase())
      );
      if (encontrada) {
        setCanchaSeleccionada(encontrada);
        if (encontrada.deporte === 'Pádel') {
          setFiltroDeporte('Pádel');
        }
      }
    }

    const hoy = getFechaISO(0);
    setFecha(hoy);
    setFechasRapidas(
      [0, 1, 2, 3].map((offset) => {
        const iso = getFechaISO(offset);
        const d = new Date(`${iso}T12:00:00`);
        const diaSemana = d.toLocaleDateString('es-AR', { weekday: 'short' });
        const diaNum = d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' });
        return {
          iso,
          etiqueta: offset === 0 ? 'Hoy' : offset === 1 ? 'Mañana' : diaSemana.toUpperCase(),
          sub: diaNum,
        };
      })
    );

    setReservas(loadReservas());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
            ? `Turno ${canchaSeleccionada.duracionMinutos} min · Seña 30% Mercado Pago`
            : `Turno ${canchaSeleccionada.duracionMinutos} min · Abona 100% en cancha`,
      };

      const actualizadas = [...reservas, nuevaReserva];
      setReservas(actualizadas);
      saveReservas(actualizadas);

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

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <header className="sticky top-0 z-40 bg-emerald-950 text-white shadow-md">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <QrTurneroModal complejo="{complejo}"/>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-200 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Inicio Demo</span>
          </Link>

          <div className="text-center">
            <span className="font-black text-base text-white block leading-none">
              {complejo}
            </span>
            <span className="text-[11px] text-emerald-300 font-medium">
              Fútbol & Pádel · Turnero 24/7
            </span>
          </div>

          <Link
            href={`/panel?complejo=${encodeURIComponent(complejo)}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg bg-emerald-800/80 text-emerald-100 border border-emerald-700 hover:bg-emerald-700 transition"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Ver Panel Dueño</span>
          </Link>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 pt-8">
        {reservaConfirmada ? (
          <div className="space-y-6 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 uppercase tracking-wider">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Turno Confirmado
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                  ¡Cancha reservada, {reservaConfirmada.clienteNombre}!
                </h1>
              </div>

              <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-emerald-600" />
                <span>+10 Puntos sumados</span>
              </div>
            </div>

            <TicketCanchaCanvas complejo={complejo} reserva={reservaConfirmada} />

            <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-between items-center border-t border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setReservaConfirmada(null);
                  setHoraSeleccionada('');
                }}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
              >
                + Reservar otro turno
              </button>

              <Link
                href={`/panel?complejo=${encodeURIComponent(complejo)}`}
                className="w-full sm:w-auto text-center px-5 py-3 rounded-xl text-sm font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm"
              >
                Ver cómo impactó en el Panel del Dueño →
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleConfirmarReserva} className="space-y-8">
            {/* PASO 1: FILTRO DEPORTE Y ELEGIR CANCHA */}
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800">
                  1. Elegí deporte y cancha
                </h2>

                <div className="flex items-center gap-1.5 bg-slate-200/70 p-1 rounded-xl">
                  {(['Todos', 'Fútbol', 'Pádel'] as const).map((dep) => (
                    <button
                      type="button"
                      key={dep}
                      onClick={() => {
                        setFiltroDeporte(dep);
                        const primera = canchas.find((c) =>
                          dep === 'Todos' ? true : c.deporte === dep
                        );
                        if (primera) {
                          setCanchaSeleccionada(primera);
                          setHoraSeleccionada('');
                        }
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                        filtroDeporte === dep
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {dep === 'Fútbol' ? '⚽ Fútbol' : dep === 'Pádel' ? '🎾 Pádel' : 'Todas'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {canchasFiltradas.map((c) => {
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
                          ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-600/20 shadow-sm'
                          : 'bg-white border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-slate-900">{c.nombre}</span>
                        <span
                          className="text-[10px] font-black px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: c.color }}
                        >
                          {c.duracionMinutos} min
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-1">{c.superficie}</p>
                      <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" /> {c.capacidad} jug.
                        </span>
                        <span className="font-extrabold text-emerald-700">
                          ${c.precioNoche.toLocaleString('es-AR')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* PASO 2: FECHA Y HORARIO */}
            <section className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800">
                  2. Fecha y Horario ({canchaSeleccionada.duracionMinutos} min)
                </h2>

                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <input
                    type="date"
                    value={fecha}
                    min={fechasRapidas[0]?.iso || ''}
                    onChange={(e) => {
                      setFecha(e.target.value);
                      setHoraSeleccionada('');
                    }}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs text-slate-900 outline-none"
                  />
                </div>
              </div>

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
                        ? 'bg-emerald-600 text-white border-emerald-600 font-black shadow-sm'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                    }`}
                  >
                    <span className="block text-xs">{f.etiqueta}</span>
                    <span className="block text-[11px] opacity-85">{f.sub}</span>
                  </button>
                ))}
              </div>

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
                          ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed line-through'
                          : seleccionado
                          ? 'bg-emerald-600 text-white border-emerald-600 font-black shadow-md shadow-emerald-600/20'
                          : 'bg-white border-slate-200 hover:border-emerald-500 text-slate-900 shadow-2xs'
                      }`}
                    >
                      <div className="flex items-center justify-center gap-1 text-sm font-extrabold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{h}</span>
                      </div>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          ocupado
                            ? 'text-rose-500 no-underline font-medium'
                            : seleccionado
                            ? 'text-emerald-100 font-bold'
                            : 'text-slate-500'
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

            {/* PASO 3: DATOS Y CONFIRMACIÓN */}
            {horaSeleccionada && (
              <section className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-md">
                <h2 className="text-sm font-extrabold uppercase tracking-wider text-emerald-800">
                  3. Tus datos y confirmación
                </h2>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {canchaSeleccionada.deporte === 'Pádel'
                        ? 'Jugadores / Pareja *'
                        : 'Nombre del Capitán o Equipo *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={nombreJugador}
                      onChange={(e) => setNombreJugador(e.target.value)}
                      placeholder={
                        canchaSeleccionada.deporte === 'Pádel'
                          ? 'Ej: Martín / Lucas (Dobles)'
                          : 'Ej: Juan Pérez (Los Galácticos)'
                      }
                      className="w-full bg-slate-50 border border-slate-300 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-900 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      WhatsApp de contacto *
                    </label>
                    <input
                      type="tel"
                      required
                      value={telefonoJugador}
                      onChange={(e) => setTelefonoJugador(e.target.value)}
                      placeholder="Ej: 3755 612345"
                      className="w-full bg-slate-50 border border-slate-300 focus:border-emerald-600 focus:bg-white rounded-xl px-4 py-3 text-sm text-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalidadPago('sena')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      modalidadPago === 'sena'
                        ? 'bg-emerald-50 border-emerald-600 ring-1 ring-emerald-600'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-700 flex items-center gap-1">
                        <Zap className="w-3.5 h-3.5" /> CONGELAR CON SEÑA (30%)
                      </span>
                      <span className="font-black text-sm text-slate-900">
                        ${montoSena.toLocaleString('es-AR')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Confirmación prioritaria con Mercado Pago. Pagás el resto ($
                      {(tarifaActual - montoSena).toLocaleString('es-AR')}) en cancha.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setModalidadPago('libre')}
                    className={`p-4 rounded-2xl border text-left transition ${
                      modalidadPago === 'libre'
                        ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-500'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-amber-800 flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" /> RESERVA SIN SEÑA
                      </span>
                      <span className="font-black text-sm text-slate-900">$0 hoy</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      Abonás el total de ${tarifaActual.toLocaleString('es-AR')} al llegar al predio.
                    </p>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={procesandoPago}
                  className="w-full py-4 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-black text-base transition shadow-lg shadow-emerald-600/20"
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