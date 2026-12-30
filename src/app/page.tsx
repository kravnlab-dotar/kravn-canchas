'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  LayoutDashboard,
  Sparkles,
  CheckCircle2,
  Beer,
  Trophy,
  CreditCard,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { getNombreComplejo, resetDemoData } from '@/lib/storage';

export default function HomeDemoCanchas() {
  const [complejo, setComplejo] = useState('Complejo Deportivo Oberá');
  const [reiniciado, setReiniciado] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nombre = getNombreComplejo(params.get('complejo'));
    setComplejo(nombre);
  }, []);

  const handleGuardarNombre = (valor: string) => {
    setComplejo(valor);
    getNombreComplejo(valor);
  };

  const handleReset = () => {
    resetDemoData();
    setReiniciado(true);
    setTimeout(() => setReiniciado(false), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white font-black flex items-center justify-center shadow-sm shadow-emerald-600/20">
              K
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-slate-900 block leading-none">
                Kravn Canchas
              </span>
              <span className="text-[11px] text-emerald-700 font-semibold">
                Sistema Integral para Complejos Deportivos
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition"
            title="Restaurar reservas y datos de demostración"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{reiniciado ? 'Datos restaurados ✓' : 'Reiniciar Demo'}</span>
          </button>
        </div>
      </header>

      {/* HERO CON IMAGEN DE FONDO */}
      <section className="relative overflow-hidden bg-slate-950">
        {/* Imagen desde /public (recordá usar encodeURI si tiene espacios) */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105"
          style={{
            backgroundImage: `url('/hero%20fondo%20futbol%20paddle.png')`,
          }}
        />
        {/* Overlay oscuro degradado para legibilidad */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-emerald-950/70 to-slate-950/40" />

        <div className="relative max-w-5xl mx-auto px-4 pt-16 pb-24 md:pt-20 md:pb-28 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Entorno Interactivo · Oberá, Misiones</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-sm">
            Gestión de Canchas y Reservas Online 24/7
          </h1>

          <p className="text-emerald-50/90 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Probá en vivo tanto la experiencia del jugador que reserva desde el celular como el panel de control del dueño del predio.
          </p>

          {/* Personalizador rápido de nombre para la reunión */}
          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-2.5">
            <label className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
              Complejo en pantalla:
            </label>
            <input
              type="text"
              value={complejo}
              onChange={(e) => handleGuardarNombre(e.target.value)}
              className="bg-white/95 border border-white/30 focus:border-emerald-400 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-900 outline-none w-72 text-center sm:text-left shadow-lg backdrop-blur-sm"
            />
          </div>
        </div>
      </section>

      {/* Main (las tarjetas montan levemente sobre el hero) */}
      <main className="max-w-5xl mx-auto px-4 -mt-10 pb-12 md:pb-16 relative z-10 space-y-10 w-full">
        {/* Dos tarjetas de acceso directo */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Vista 1: Turnero Público */}
          <div className="rounded-3xl p-7 bg-white border border-slate-200 hover:border-emerald-500 transition shadow-lg flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 block">
                Vista 1 · Para los Jugadores
              </span>
              <h2 className="text-2xl font-black text-slate-900">Turnero Público Online</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                El enlace que compartís en Instagram, WhatsApp y tu página web. El capitán elige cancha, fecha y hora, abona seña opcional con Mercado Pago y descarga su ticket PNG para mandar al grupo.
              </p>
            </div>

            <Link
              href={`/reservar/demo?complejo=${encodeURIComponent(complejo)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-4 px-6 rounded-2xl text-sm transition shadow-md shadow-emerald-600/20"
            >
              <span>Abrir Turnero del Jugador</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Vista 2: Panel Administrativo */}
          <div className="rounded-3xl p-7 bg-white border border-slate-200 hover:border-emerald-600 transition shadow-lg flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-950 text-emerald-400 flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 block">
                Vista 2 · Para el Dueño / Encargado
              </span>
              <h2 className="text-2xl font-black text-slate-900">Panel de Control y Cantina</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Grilla diaria de canchas, carga rápida de turnos fijos semanales, liberación de fechas puntuales, control de bebidas de cantina por partido y club de puntos para clientes.
              </p>
            </div>

            <Link
              href={`/panel?complejo=${encodeURIComponent(complejo)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-950 hover:bg-emerald-900 text-white font-extrabold py-4 px-6 rounded-2xl text-sm transition shadow-md"
            >
              <span>Abrir Panel del Complejo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          {[
            { icon: CreditCard, label: 'Señas con Mercado Pago', desc: 'Cero plantones en hora pico' },
            { icon: CheckCircle2, label: 'Turnos Fijos Inteligentes', desc: 'Liberá fechas sueltas en 1 clic' },
            { icon: Beer, label: 'Control de Cantina', desc: 'Bebidas sumadas a cada turno' },
            { icon: Trophy, label: 'Club de Puntos', desc: 'Fidelización automática' },
          ].map((item) => (
            <div
              key={item.label}
              className="p-4 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-1.5"
            >
              <item.icon className="w-5 h-5 text-emerald-600" />
              <p className="font-bold text-xs text-slate-900">{item.label}</p>
              <p className="text-[11px] text-slate-500">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        Desarrollado por <strong className="text-slate-800">Kravn</strong> · Soluciones Digitales y Automatización
      </footer>
    </div>
  );
}