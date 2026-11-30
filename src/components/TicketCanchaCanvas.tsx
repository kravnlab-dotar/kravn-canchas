'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Download, Share2, CheckCircle2 } from 'lucide-react';
import { ReservaCancha } from '@/lib/types';

interface Props {
  complejo: string;
  reserva: ReservaCancha;
}

export default function TicketCanchaCanvas({ complejo, reserva }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pngUrl, setPngUrl] = useState<string>('');

  const totalConsumos = reserva.consumos.reduce(
    (acc, c) => acc + c.cantidad * c.precioUnitario,
    0
  );
  const totalGeneral = reserva.precioCancha + totalConsumos;
  const saldoPendiente = Math.max(0, totalGeneral - reserva.senaAbonada);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 640;
    const height = 430;
    canvas.width = width;
    canvas.height = height;

    // Fondo oscuro deportivo
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Borde sutil esmeralda
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, width - 28, height - 28);

    // Encabezado
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('COMPROBANTE OFICIAL DE TURNO', 36, 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 28px sans-serif';
    ctx.fillText(complejo.toUpperCase(), 36, 86);

    // Badge Estado
    const esSenada = reserva.senaAbonada > 0;
    ctx.fillStyle = esSenada ? '#10b981' : '#f59e0b';
    ctx.fillRect(36, 104, 230, 28);
    ctx.fillStyle = '#090d16';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(
      esSenada ? '⚡ SEÑA ABONADA · CONFIRMADO' : '🕒 RESERVA REGISTRADA',
      46,
      123
    );

    // Línea punteada divisoria
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(36, 152);
    ctx.lineTo(width - 36, 152);
    ctx.stroke();
    ctx.setLineDash([]);

    // Datos del partido
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px sans-serif';
    ctx.fillText('CANCHA', 36, 182);
    ctx.fillText('FECHA Y HORA', 340, 182);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText(reserva.canchaNombre, 36, 208);
    ctx.fillText(`${reserva.fecha} · ${reserva.hora} hs`, 340, 208);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px sans-serif';
    ctx.fillText('CAPITÁN / RESPONSABLE', 36, 250);
    ctx.fillText('CÓDIGO DE TURNO', 340, 250);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(reserva.clienteNombre, 36, 275);
    ctx.fillText(`#${reserva.id.slice(-6).toUpperCase()}`, 340, 275);

    // Caja financiera inferior
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fillRect(36, 300, width - 72, 74);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '13px sans-serif';
    ctx.fillText('Valor Cancha', 52, 325);
    ctx.fillText('Seña Abonada', 240, 325);
    ctx.fillText('Saldo en Cancha', 430, 325);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(`$${totalGeneral.toLocaleString('es-AR')}`, 52, 353);

    ctx.fillStyle = '#34d399';
    ctx.fillText(`$${reserva.senaAbonada.toLocaleString('es-AR')}`, 240, 353);

    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`$${saldoPendiente.toLocaleString('es-AR')}`, 430, 353);

    // Footer marca
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.font = '12px sans-serif';
    ctx.fillText('Turnos online gestionados por Kravn · canchas.kravn.ar', 36, 402);

    setPngUrl(canvas.toDataURL('image/png'));
  }, [complejo, reserva, totalGeneral, saldoPendiente]);

  const descargarPng = () => {
    if (!pngUrl) return;
    const link = document.createElement('a');
    link.download = `turno-${reserva.fecha}-${reserva.hora.replace(':', '')}.png`;
    link.href = pngUrl;
    link.click();
  };

  const compartirWhatsapp = async () => {
    const texto = `⚽ *Turno confirmado en ${complejo}*\n📅 *Fecha:* ${reserva.fecha} a las ${reserva.hora} hs\n🏟️ *Cancha:* ${reserva.canchaNombre}\n💰 *Saldo a pagar en cancha:* $${saldoPendiente.toLocaleString('es-AR')}\n\nReservá online acá 👉 https://canchas.kravn.ar/reservar/demo`;

    if (navigator.share && pngUrl) {
      try {
        const res = await fetch(pngUrl);
        const blob = await res.blob();
        const file = new File([blob], 'turno-cancha.png', { type: 'image/png' });
        await navigator.share({
          title: `Turno en ${complejo}`,
          text: texto,
          files: [file],
        });
        return;
      } catch {
        // Fallback a enlace web de WhatsApp
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(texto)}`, '_blank');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
        <CheckCircle2 className="w-5 h-5" />
        <span>¡Listo! Compartí el ticket en el grupo de WhatsApp del partido</span>
      </div>

      <div className="rounded-2xl overflow-hidden border border-emerald-500/30 shadow-xl bg-slate-950">
        <canvas ref={canvasRef} className="w-full h-auto block" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={compartirWhatsapp}
          className="flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 px-4 rounded-xl text-sm transition"
        >
          <Share2 className="w-4 h-4" />
          <span>Enviar al Grupo por WhatsApp</span>
        </button>

        <button
          type="button"
          onClick={descargarPng}
          className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold py-3 px-4 rounded-xl text-sm border border-slate-700 transition"
        >
          <Download className="w-4 h-4" />
          <span>Descargar Ticket PNG</span>
        </button>
      </div>
    </div>
  );
}