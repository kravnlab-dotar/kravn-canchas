'use client';

import React, { useState } from 'react';
import { QrCode, Download, Copy, Check, X } from 'lucide-react';

interface QrTurneroModalProps {
  complejo: string;
}

export default function QrTurneroModal({ complejo }: QrTurneroModalProps) {
  const [abierto, setAbierto] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const urlTurnero = `https://canchas.kravn.ar/reservar/demo?complejo=${encodeURIComponent(
    complejo
  )}`;
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&margin=12&color=022c22&bgcolor=ffffff&data=${encodeURIComponent(
    urlTurnero
  )}`;

  const handleCopiar = () => {
    navigator.clipboard.writeText(urlTurnero);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  const handleDescargarPng = async () => {
    try {
      const response = await fetch(qrApiUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `QR-Turnero-${complejo.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(qrApiUrl, '_blank');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition"
        title="Ver y descargar código QR del turnero para la cantina"
      >
        <QrCode className="w-3.5 h-3.5 text-emerald-300" />
        <span className="hidden sm:inline">QR Cantina</span>
      </button>

      {abierto && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 text-slate-900">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-sm w-full p-6 space-y-5 shadow-2xl text-center relative">
            <button
              type="button"
              onClick={() => setAbierto(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                Acceso Directo Jugadores
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-0.5">{complejo}</h3>
              <p className="text-xs text-slate-500 mt-1">
                Escaneá con la cámara del celular para reservar cancha sin esperar respuesta.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border-2 border-dashed border-emerald-600/30 inline-block mx-auto">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrApiUrl}
                alt={`QR Turnero ${complejo}`}
                className="w-48 h-48 mx-auto rounded-xl bg-white p-2 shadow-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopiar}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
              >
                {copiado ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>¡Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDescargarPng}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs transition shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar PNG</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}