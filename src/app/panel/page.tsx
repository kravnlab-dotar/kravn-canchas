'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Beer,
  Trophy,
  Plus,
  Unlock,
  MessageCircle,
  ArrowLeft,
  ExternalLink,
  CheckCircle2,
  Repeat,
  X,
  DollarSign, Share2, Check, QrCode
} from 'lucide-react';
import {
  getCanchas,
  getCantina,
  getHorarios,
  getFechaISO,
  calcularTarifaCancha,
  loadReservas,
  saveReservas,
  loadClientes,
  saveClientes,
  getNombreComplejo,
  limpiarWhatsapp,
} from '@/lib/storage';
import { ClienteCapitan, ReservaCancha } from '@/lib/types';

export default function PanelAdminCanchas() {
  const canchas = getCanchas();
  const catalogoCantina = getCantina();
  const horarios = [
    '14:00', '15:00', '15:30', '16:00', '17:00', '18:00',
    '18:30', '19:00', '20:00', '21:00', '21:30', '22:00', '23:00',
  ];

  const [complejo, setComplejo] = useState('Complejo Deportivo Oberá');
  const [tab, setTab] = useState<'agenda' | 'clientes' | 'cantina'>('agenda');
  const [fechaActiva, setFechaActiva] = useState<string>('');
  const [hoyISO, setHoyISO] = useState<string>('');
  const [mananaISO, setMananaISO] = useState<string>('');
  const [reservas, setReservas] = useState<ReservaCancha[]>([]);
  const [clientes, setClientes] = useState<ClienteCapitan[]>([]);
  const [linkCopiado, setLinkCopiado] = useState(false);

  const [turnoSeleccionado, setTurnoSeleccionado] = useState<ReservaCancha | null>(null);

  const [modalNuevoAbierto, setModalNuevoAbierto] = useState(false);
  const [nuevoCanchaId, setNuevoCanchaId] = useState(canchas[0].id);
  const [nuevoHora, setNuevoHora] = useState('20:00');
  const [nuevoCliente, setNuevoCliente] = useState('');
  const [nuevoTelefono, setNuevoTelefono] = useState('');
  const [esTurnoFijo, setEsTurnoFijo] = useState(false);
  const [semanasFijo, setSemanasFijo] = useState(4);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setComplejo(getNombreComplejo(params.get('complejo')));
    const hoy = getFechaISO(0);
    const manana = getFechaISO(1);
    setHoyISO(hoy);
    setMananaISO(manana);
    setFechaActiva(hoy);
    setReservas(loadReservas());
    setClientes(loadClientes());
  }, []);

  const reservasDelDia = reservas.filter(
    (r) => r.fecha === fechaActiva && r.estado !== 'liberada'
  );

  const ingresosCanchaDia = reservasDelDia.reduce((acc, r) => acc + r.precioCancha, 0);
  const ingresosCantinaDia = reservasDelDia.reduce(
    (acc, r) =>
      acc + r.consumos.reduce((s, c) => s + c.cantidad * c.precioUnitario, 0),
    0
  );
  const senasCobradasDia = reservasDelDia.reduce((acc, r) => acc + r.senaAbonada, 0);

  const handleAgregarConsumo = (itemId: string) => {
    if (!turnoSeleccionado) return;
    const item = catalogoCantina.find((i) => i.id === itemId);
    if (!item) return;

    const actualizadas = reservas.map((r) => {
      if (r.id !== turnoSeleccionado.id) return r;
      const existente = r.consumos.find((c) => c.itemId === itemId);
      const nuevosConsumos = existente
        ? r.consumos.map((c) =>
            c.itemId === itemId ? { ...c, cantidad: c.cantidad + 1 } : c
          )
        : [
            ...r.consumos,
            {
              itemId: item.id,
              nombre: item.nombre,
              cantidad: 1,
              precioUnitario: item.precio,
            },
          ];
      const actualizado = { ...r, consumos: nuevosConsumos };
      setTurnoSeleccionado(actualizado);
      return actualizado;
    });

    setReservas(actualizadas);
    saveReservas(actualizadas);
  };

  const handleLiberarTurno = (reservaId: string) => {
    const actualizadas = reservas.map((r) =>
      r.id === reservaId ? { ...r, estado: 'liberada' as const } : r
    );
    setReservas(actualizadas);
    saveReservas(actualizadas);
    setTurnoSeleccionado(null);
  };

  const handleCrearTurnoManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoCliente.trim() || !fechaActiva) return;

    const cancha = canchas.find((c) => c.id === nuevoCanchaId) || canchas[0];
    const precio = calcularTarifaCancha(cancha, nuevoHora);
    const repeticiones = esTurnoFijo ? semanasFijo : 1;
    const nuevas: ReservaCancha[] = [];

    for (let i = 0; i < repeticiones; i++) {
      const baseDate = new Date(`${fechaActiva}T12:00:00`);
      baseDate.setDate(baseDate.getDate() + i * 7);
      const fechaIter = baseDate.toISOString().split('T')[0];

      nuevas.push({
        id: `res-man-${Date.now()}-${i}`,
        canchaId: cancha.id,
        canchaNombre: cancha.nombre,
        fecha: fechaIter,
        hora: nuevoHora,
        clienteNombre: nuevoCliente.trim(),
        clienteTelefono: nuevoTelefono.trim() || '3755000000',
        tipoReserva: esTurnoFijo ? 'fijo' : 'puntual',
        estado: 'confirmada',
        precioCancha: precio,
        senaAbonada: 0,
        consumos: [],
        notas: esTurnoFijo ? 'Abono fijo semanal' : 'Cargado por administración',
      });
    }

    const actualizadas = [...reservas, ...nuevas];
    setReservas(actualizadas);
    saveReservas(actualizadas);

    setModalNuevoAbierto(false);
    setNuevoCliente('');
    setNuevoTelefono('');
    setEsTurnoFijo(false);
  };

  const handleCanjearPuntos = (clienteId: string) => {
    const actualizados = clientes.map((c) =>
      c.id === clienteId && c.puntos >= 100
        ? { ...c, puntos: c.puntos - 100 }
        : c
    );
    setClientes(actualizados);
    saveClientes(actualizados);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      {/* Header Verde Cancha Oscuro para contraste institucional */}
      <header className="sticky top-0 z-40 bg-emerald-950 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <QrTurneroModal complejo="{complejo}"/>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-emerald-200 hover:text-white transition"
              title="Volver al inicio"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-black text-base sm:text-lg text-white leading-none">
                {complejo}
              </h1>
              <span className="text-[11px] text-emerald-300 font-semibold">
                Panel de Administración · Kravn Canchas
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Botón principal para que el dueño mande el link por WhatsApp */}
            <button
              type="button"
              onClick={() => {
                const urlTurnero = `https://canchas.kravn.ar/reservar/demo?complejo=${encodeURIComponent(
                  complejo
                )}`;
                if (navigator.share) {
                  navigator.share({
                    title: `Reservas Online · ${complejo}`,
                    text: `Reservá tu cancha online en ${complejo}:`,
                    url: urlTurnero,
                  });
                } else {
                  navigator.clipboard.writeText(urlTurnero);
                  setLinkCopiado(true);
                  setTimeout(() => setLinkCopiado(false), 2200);
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-emerald-900/90 text-emerald-100 border border-emerald-700 hover:bg-emerald-800 transition"
              title="Copiar o compartir el enlace del turnero por WhatsApp"
            >
              {linkCopiado ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>¡Link copiado!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="hidden sm:inline">Compartir Link</span>
                </>
              )}
            </button>

            {/* Descarga directa del PNG del QR para imprimir cartel de mostrador */}
            <a
              href={`https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=16&color=022c22&bgcolor=ffffff&data=${encodeURIComponent(
                `https://canchas.kravn.ar/reservar/demo?complejo=${encodeURIComponent(complejo)}`
              )}`}
              download={`QR-Mostrador-${complejo.replace(/\s+/g, '-')}.png`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition"
              title="Descargar imagen QR para imprimir cartel en la cantina"
            >
              <QrCode className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden md:inline">QR Mostrador</span>
            </a>

            <Link
              href={`/reservar/demo?complejo=${encodeURIComponent(complejo)}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Ver Turnero</span>
            </Link>

            <button
              type="button"
              onClick={() => setModalNuevoAbierto(true)}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo Turno</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 pt-6 space-y-6">
        {/* KPIs del Día */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <span className="text-xs text-slate-500 font-semibold">Turnos Activos Hoy</span>
            <p className="text-2xl font-black text-slate-900 mt-1">
              {reservasDelDia.length}{' '}
              <span className="text-xs font-normal text-slate-400">
                / {canchas.length * 10} bloques
              </span>
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <span className="text-xs text-slate-500 font-semibold">Alquiler Canchas (Día)</span>
            <p className="text-2xl font-black text-emerald-700 mt-1">
              ${ingresosCanchaDia.toLocaleString('es-AR')}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <span className="text-xs text-slate-500 font-semibold">Cantina y Bebidas (Día)</span>
            <p className="text-2xl font-black text-amber-600 mt-1">
              ${ingresosCantinaDia.toLocaleString('es-AR')}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs">
            <span className="text-xs text-slate-500 font-semibold">Señas Mercado Pago</span>
            <p className="text-2xl font-black text-sky-700 mt-1">
              ${senasCobradasDia.toLocaleString('es-AR')}
            </p>
          </div>
        </div>

        {/* Pestañas y Filtro de Fecha */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('agenda')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                tab === 'agenda'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Grilla de Canchas</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('clientes')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                tab === 'clientes'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Trophy className="w-4 h-4" />
              <span>Clientes y Club de Puntos</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('cantina')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                tab === 'cantina'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Beer className="w-4 h-4" />
              <span>Lista de Cantina</span>
            </button>
          </div>

          {tab === 'agenda' && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFechaActiva(hoyISO)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  fechaActiva === hoyISO
                    ? 'bg-emerald-950 text-white border-emerald-950'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Hoy
              </button>
              <button
                type="button"
                onClick={() => setFechaActiva(mananaISO)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  fechaActiva === mananaISO
                    ? 'bg-emerald-950 text-white border-emerald-950'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Mañana
              </button>
              <input
                type="date"
                value={fechaActiva}
                onChange={(e) => setFechaActiva(e.target.value)}
                className="bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-xs text-slate-900 outline-none"
              />
            </div>
          )}
        </div>

        {/* TAB 1: GRILLA DE CANCHAS */}
        {tab === 'agenda' && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-slate-200 bg-emerald-50/70">
                  <th className="p-3.5 text-xs font-extrabold text-emerald-950 w-24">Hora</th>
                  {canchas.map((c) => (
                    <th key={c.id} className="p-3.5 text-xs font-extrabold text-slate-900">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: c.color }}
                        />
                        <span>{c.nombre}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {horarios.map((hora) => (
                  <tr key={hora} className="hover:bg-slate-50/80">
                    <td className="p-3 text-xs font-black text-slate-700 align-top">
                      {hora} hs
                    </td>

                    {canchas.map((cancha) => {
                      const reserva = reservasDelDia.find(
                        (r) => r.canchaId === cancha.id && r.hora === hora
                      );
                      const horariosValidosCancha = getHorarios(cancha);
                      const esHorarioValido = horariosValidosCancha.includes(hora);

                      if (!reserva) {
                        if (!esHorarioValido) {
                          return (
                            <td key={cancha.id} className="p-2">
                              <div className="w-full py-3 px-3 rounded-xl bg-slate-50 border border-slate-100 text-center text-[11px] text-slate-300 select-none">
                                —
                              </div>
                            </td>
                          );
                        }

                        return (
                          <td key={cancha.id} className="p-2">
                            <button
                              type="button"
                              onClick={() => {
                                setNuevoCanchaId(cancha.id);
                                setNuevoHora(hora);
                                setModalNuevoAbierto(true);
                              }}
                              className="w-full py-3 px-3 rounded-xl border border-dashed border-slate-300 hover:border-emerald-500 hover:bg-emerald-50/60 text-left text-xs text-slate-400 hover:text-emerald-700 transition flex items-center justify-between"
                            >
                              <span>Disponible</span>
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        );
                      }

                      const totalBebidas = reserva.consumos.reduce(
                        (s, c) => s + c.cantidad * c.precioUnitario,
                        0
                      );

                      return (
                        <td key={cancha.id} className="p-2">
                          <button
                            type="button"
                            onClick={() => setTurnoSeleccionado(reserva)}
                            className={`w-full p-3 rounded-xl border text-left transition shadow-2xs ${
                              reserva.senaAbonada > 0
                                ? 'bg-emerald-50 border-emerald-400 hover:border-emerald-600'
                                : reserva.tipoReserva === 'fijo'
                                ? 'bg-sky-50 border-sky-300 hover:border-sky-500'
                                : 'bg-amber-50 border-amber-300 hover:border-amber-500'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-extrabold text-xs text-slate-900 truncate">
                                {reserva.clienteNombre}
                              </span>
                              {reserva.tipoReserva === 'fijo' && (
                                <span className="shrink-0 text-[10px] font-black px-1.5 py-0.5 rounded bg-sky-200/80 text-sky-900">
                                  FIJO
                                </span>
                              )}
                              {reserva.senaAbonada > 0 && (
                                <span className="shrink-0 text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-200/80 text-emerald-900">
                                  ⚡ SEÑADO
                                </span>
                              )}
                            </div>

                            <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-600">
                              <span className="font-semibold">
                                Cancha: ${(reserva.precioCancha / 1000).toFixed(0)}k
                              </span>
                              {totalBebidas > 0 && (
                                <span className="text-amber-700 font-extrabold flex items-center gap-1">
                                  <Beer className="w-3 h-3" /> +$
                                  {totalBebidas.toLocaleString('es-AR')}
                                </span>
                              )}
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB 2: CLIENTES Y CLUB DE PUNTOS */}
        {tab === 'clientes' && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
            <div className="p-4 border-b border-slate-200 bg-slate-50/60 flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-base text-slate-900">
                  Capitanes y Programa de Puntos
                </h2>
                <p className="text-xs text-slate-500">
                  Cada partido suma 10 puntos. Al llegar a 100 puntos pueden canjear una hora tarde o pack de bebidas.
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {clientes.map((c) => (
                <div
                  key={c.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{c.nombre}</span>
                      {c.esAbonadoFijo && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                          Abonado Fijo
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-500">
                      Tel: {c.telefono} · {c.partidosJugados} partidos jugados
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-black">
                      🏆 {c.puntos} pts
                    </div>

                    {c.puntos >= 100 && (
                      <button
                        type="button"
                        onClick={() => handleCanjearPuntos(c.id)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition"
                      >
                        Canjear Premio (-100)
                      </button>
                    )}

                    <a
                      href={`https://wa.me/${limpiarWhatsapp(c.telefono)}?text=${encodeURIComponent(
                        `Hola ${c.nombre}! Te escribimos desde ${complejo} ⚽`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition"
                      title="Enviar WhatsApp"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CATÁLOGO DE CANTINA */}
        {tab === 'cantina' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {catalogoCantina.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-white border border-slate-200 shadow-2xs flex items-center justify-between"
              >
                <div>
                  <span className="text-[11px] font-extrabold uppercase text-emerald-700">
                    {item.categoria}
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 mt-0.5">{item.nombre}</h3>
                </div>
                <span className="font-black text-base text-slate-900">
                  ${item.precio.toLocaleString('es-AR')}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* MODAL DETALLE DE TURNO + CANTINA + LIBERAR FECHA */}
      {turnoSeleccionado && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-extrabold text-emerald-700 uppercase">
                  {turnoSeleccionado.canchaNombre} · {turnoSeleccionado.hora} hs
                </span>
                <h2 className="text-xl font-black text-slate-900 mt-0.5">
                  {turnoSeleccionado.clienteNombre}
                </h2>
                <p className="text-xs text-slate-500">
                  {turnoSeleccionado.notas || 'Reserva activa'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setTurnoSeleccionado(null)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
                <Beer className="w-4 h-4" />
                <span>Cargar Bebidas / Equipamiento al Turno</span>
              </label>

              <div className="flex flex-wrap gap-1.5">
                {catalogoCantina.slice(0, 6).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => handleAgregarConsumo(item.id)}
                    className="text-xs px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-600 hover:text-white text-slate-800 border border-slate-200 font-semibold transition"
                  >
                    + {item.nombre} (${(item.precio / 1000).toFixed(1)}k)
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-700">
                <span>Alquiler Cancha</span>
                <span className="font-bold">
                  ${turnoSeleccionado.precioCancha.toLocaleString('es-AR')}
                </span>
              </div>

              {turnoSeleccionado.consumos.map((c) => (
                <div key={c.itemId} className="flex justify-between text-amber-700">
                  <span>
                    {c.cantidad}x {c.nombre}
                  </span>
                  <span className="font-bold">
                    ${(c.cantidad * c.precioUnitario).toLocaleString('es-AR')}
                  </span>
                </div>
              ))}

              {turnoSeleccionado.senaAbonada > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Seña abonada (Mercado Pago)</span>
                  <span className="font-bold">
                    -${turnoSeleccionado.senaAbonada.toLocaleString('es-AR')}
                  </span>
                </div>
              )}

              <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                <span className="flex items-center gap-1">
                  <DollarSign className="w-4 h-4 text-emerald-600" /> Saldo a cobrar en cancha
                </span>
                <span>
                  $
                  {(
                    turnoSeleccionado.precioCancha +
                    turnoSeleccionado.consumos.reduce(
                      (s, c) => s + c.cantidad * c.precioUnitario,
                      0
                    ) -
                    turnoSeleccionado.senaAbonada
                  ).toLocaleString('es-AR')}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <a
                href={`https://wa.me/${limpiarWhatsapp(
                  turnoSeleccionado.clienteTelefono
                )}?text=${encodeURIComponent(
                  `Hola ${turnoSeleccionado.clienteNombre}! Te recordamos tu turno hoy a las ${turnoSeleccionado.hora} hs en ${complejo} (${turnoSeleccionado.canchaNombre}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Recordar por WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => handleLiberarTurno(turnoSeleccionado.id)}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs transition"
                title="Libera este horario para que vuelva a aparecer disponible en la web"
              >
                <Unlock className="w-4 h-4" />
                <span>Liberar Fecha</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CARGA MANUAL / TURNO FIJO SEMANAL */}
      {modalNuevoAbierto && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCrearTurnoManual}
            className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-slate-900">Cargar Reserva Manual</h2>
              <button
                type="button"
                onClick={() => setModalNuevoAbierto(false)}
                className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Cancha</label>
                <select
                  value={nuevoCanchaId}
                  onChange={(e) => {
                    setNuevoCanchaId(e.target.value);
                    setNuevoHora('20:00');
                  }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900"
                >
                  {canchas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Horario</label>
                <select
                  value={nuevoHora}
                  onChange={(e) => setNuevoHora(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900"
                >
                  {getHorarios(canchas.find((c) => c.id === nuevoCanchaId)).map((h) => (
                    <option key={h} value={h}>
                      {h} hs
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Capitán / Equipo *</label>
              <input
                type="text"
                required
                value={nuevoCliente}
                onChange={(e) => setNuevoCliente(e.target.value)}
                placeholder="Ej: Los Amigos FC"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Teléfono WhatsApp</label>
              <input
                type="tel"
                value={nuevoTelefono}
                onChange={(e) => setNuevoTelefono(e.target.value)}
                placeholder="3755..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-emerald-600"
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 space-y-2.5">
              <label className="flex items-center gap-2 text-xs font-bold text-sky-900 cursor-pointer">
                <input
                  type="checkbox"
                  checked={esTurnoFijo}
                  onChange={(e) => setEsTurnoFijo(e.target.checked)}
                  className="rounded"
                />
                <Repeat className="w-4 h-4 text-sky-700" />
                <span>Repetir todas las semanas (Turno Fijo)</span>
              </label>

              {esTurnoFijo && (
                <div className="flex items-center justify-between text-xs text-slate-700 pt-1">
                  <span>Cantidad de semanas:</span>
                  <select
                    value={semanasFijo}
                    onChange={(e) => setSemanasFijo(Number(e.target.value))}
                    className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-slate-900"
                  >
                    <option value={4}>4 semanas (1 mes)</option>
                    <option value={8}>8 semanas (2 meses)</option>
                    <option value={12}>12 semanas (3 meses)</option>
                  </select>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm transition flex items-center justify-center gap-2 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Guardar en Agenda</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}