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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center">
              K
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight block leading-none">
                Kravn Canchas
              </span>
              <span className="text-[11px] text-emerald-400">
                Sistema Integral para Complejos Deportivos
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition"
            title="Restaurar reservas y datos de demostración"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{reiniciado ? 'Datos restaurados ✓' : 'Reiniciar Demo'}</span>
          </button>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 py-12 md:py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Entorno Interactivo · Oberá, Misiones</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Gestión de Canchas y Reservas Online 24/7
          </h1>

          <p className="text-slate-400 text-base sm:text-lg">
            Probá en vivo tanto la experiencia del jugador que reserva desde el celular como el panel de control del dueño del predio.
          </p>

          {/* Personalizador rápido de nombre para la reunión */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
            <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Complejo en pantalla:
            </label>
            <input
              type="text"
              value={complejo}
              onChange={(e) => handleGuardarNombre(e.target.value)}
              className="bg-slate-900 border border-slate-700 focus:border-emerald-400 rounded-xl px-4 py-2 text-sm font-bold text-white outline-none w-72 text-center sm:text-left"
            />
          </div>
        </div>

        {/* Dos tarjetas de acceso directo */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Vista 1: Turnero Público */}
          <div className="rounded-3xl p-7 bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <Calendar className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
                Vista 1 · Para los Jugadores
              </span>
              <h2 className="text-2xl font-black text-white">Turnero Público Online</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                El enlace que compartís en Instagram, WhatsApp y tu página web. El capitán elige cancha, fecha y hora, abona seña opcional con Mercado Pago y descarga su ticket PNG para mandar al grupo.
              </p>
            </div>

            <Link
              href={`/reservar/demo?complejo=${encodeURIComponent(complejo)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-4 px-6 rounded-2xl text-sm transition shadow-lg shadow-emerald-500/20"
            >
              <span>Abrir Turnero del Jugador</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Vista 2: Panel Administrativo */}
          <div className="rounded-3xl p-7 bg-slate-900/90 border border-slate-800 hover:border-amber-400/50 transition flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/15 text-amber-400 flex items-center justify-center">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">
                Vista 2 · Para el Dueño / Encargado
              </span>
              <h2 className="text-2xl font-black text-white">Panel de Control y Cantina</h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                Grilla diaria de canchas, carga rápida de turnos fijos semanales, liberación de fechas puntuales, control de bebidas de cantina por partido y club de puntos para clientes.
              </p>
            </div>

            <Link
              href={`/panel?complejo=${encodeURIComponent(complejo)}`}
              className="w-full inline-flex items-center justify-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-4 px-6 rounded-2xl text-sm transition shadow-lg shadow-amber-400/20"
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
              className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 space-y-1.5"
            >
              <item.icon className="w-5 h-5 text-emerald-400" />
              <p className="font-bold text-xs text-white">{item.label}</p>
              <p className="text-[11px] text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500">
        Desarrollado por <strong className="text-slate-300">Kravn</strong> · Soluciones Digitales y Automatización
      </footer>
    </div>
  );
}