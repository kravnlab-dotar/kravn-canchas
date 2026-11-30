import demoData from '@/data/demo-complejo.json';
import { Cancha, ClienteCapitan, ItemCantina, ReservaCancha } from './types';

const STORAGE_KEYS = {
  RESERVAS: 'kravn_canchas_reservas_v2',
  CLIENTES: 'kravn_canchas_clientes_v2',
  NOMBRE: 'kravn_canchas_nombre_v1',
};

export function getFechaISO(diasOffset = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + diasOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCanchas(): Cancha[] {
  return demoData.canchas as Cancha[];
}

export function getCantina(): ItemCantina[] {
  return demoData.cantina as ItemCantina[];
}

export function getHorarios(cancha?: Cancha): string[] {
  if (cancha && cancha.deporte === 'Pádel') {
    return demoData.horariosPadel;
  }
  return demoData.horariosDisponibles;
}

export function calcularTarifaCancha(cancha: Cancha, hora: string): number {
  const h = parseInt(hora.split(':')[0], 10);
  return h >= 19 ? cancha.precioNoche : cancha.precioDia;
}

function generarReservasIniciales(): ReservaCancha[] {
  const hoy = getFechaISO(0);
  const manana = getFechaISO(1);

  return [
    {
      id: 'res-demo-1',
      canchaId: 'cancha-1',
      canchaNombre: 'Cancha 1 · Fútbol 5',
      fecha: hoy,
      hora: '19:00',
      clienteNombre: 'Federico Ríos',
      clienteTelefono: '3755521100',
      tipoReserva: 'puntual',
      estado: 'senada',
      precioCancha: 28000,
      senaAbonada: 8400,
      consumos: [{ itemId: 'cant-2', nombre: 'Gaseosa Cola 2.25L', cantidad: 2, precioUnitario: 4200 }],
      notas: 'Seña pagada por Mercado Pago',
    },
    {
      id: 'res-demo-2',
      canchaId: 'cancha-1',
      canchaNombre: 'Cancha 1 · Fútbol 5',
      fecha: hoy,
      hora: '21:00',
      clienteNombre: 'Martín Benítez (Los Pibes FC)',
      clienteTelefono: '3755612345',
      tipoReserva: 'fijo',
      estado: 'confirmada',
      precioCancha: 28000,
      senaAbonada: 0,
      consumos: [
        { itemId: 'cant-1', nombre: 'Pack Cerveza x6 (1L)', cantidad: 1, precioUnitario: 16500 },
        { itemId: 'cant-8', nombre: 'Bolsa de Hielo + Conservadora', cantidad: 1, precioUnitario: 3500 },
      ],
      notas: 'Turno fijo semanal · Paga total en cancha',
    },
    {
      id: 'res-demo-3',
      canchaId: 'cancha-2',
      canchaNombre: 'Cancha 2 · F5 Techada',
      fecha: hoy,
      hora: '20:00',
      clienteNombre: 'Lucas Da Silva (Deportivo Norte)',
      clienteTelefono: '3755498877',
      tipoReserva: 'fijo',
      estado: 'confirmada',
      precioCancha: 30000,
      senaAbonada: 0,
      consumos: [],
      notas: 'Abono fijo',
    },
    {
      id: 'res-demo-4',
      canchaId: 'cancha-3',
      canchaNombre: 'Cancha 3 · Fútbol 7',
      fecha: hoy,
      hora: '21:00',
      clienteNombre: 'Gonzalo Pereyra (La Banda del Jueves)',
      clienteTelefono: '3755674432',
      tipoReserva: 'fijo',
      estado: 'senada',
      precioCancha: 38000,
      senaAbonada: 11400,
      consumos: [{ itemId: 'cant-7', nombre: 'Alquiler Pelota Fútbol Pro', cantidad: 1, precioUnitario: 3000 }],
    },
    {
      id: 'res-demo-padel-1',
      canchaId: 'cancha-4',
      canchaNombre: 'Cancha Pádel · Blindex',
      fecha: hoy,
      hora: '20:00',
      clienteNombre: 'Sofía / Valentina (Pádel Dobles)',
      clienteTelefono: '3755521100',
      tipoReserva: 'fijo',
      estado: 'senada',
      precioCancha: 22000,
      senaAbonada: 6600,
      consumos: [
        { itemId: 'cant-5', nombre: 'Alquiler Paleta Pádel', cantidad: 2, precioUnitario: 3500 },
      ],
      notas: 'Turno Pádel 90 min · 2 paletas alquiladas',
    },
    {
      id: 'res-demo-5',
      canchaId: 'cancha-1',
      canchaNombre: 'Cancha 1 · Fútbol 5',
      fecha: manana,
      hora: '20:00',
      clienteNombre: 'Martín Benítez (Los Pibes FC)',
      clienteTelefono: '3755612345',
      tipoReserva: 'fijo',
      estado: 'confirmada',
      precioCancha: 28000,
      senaAbonada: 0,
      consumos: [],
    },
  ];
}

export function loadReservas(): ReservaCancha[] {
  if (typeof window === 'undefined') return generarReservasIniciales();
  const raw = localStorage.getItem(STORAGE_KEYS.RESERVAS);
  if (!raw) {
    const iniciales = generarReservasIniciales();
    localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(iniciales));
    return iniciales;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return generarReservasIniciales();
  }
}

export function saveReservas(reservas: ReservaCancha[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(reservas));
}

export function loadClientes(): ClienteCapitan[] {
  if (typeof window === 'undefined') return demoData.clientes as ClienteCapitan[];
  const raw = localStorage.getItem(STORAGE_KEYS.CLIENTES);
  if (!raw) {
    const iniciales = demoData.clientes as ClienteCapitan[];
    localStorage.setItem(STORAGE_KEYS.CLIENTES, JSON.stringify(iniciales));
    return iniciales;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return demoData.clientes as ClienteCapitan[];
  }
}

export function saveClientes(clientes: ClienteCapitan[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.CLIENTES, JSON.stringify(clientes));
}

export function resetDemoData(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEYS.RESERVAS, JSON.stringify(generarReservasIniciales()));
  localStorage.setItem(STORAGE_KEYS.CLIENTES, JSON.stringify(demoData.clientes));
}

export function getNombreComplejo(paramNombre?: string | null): string {
  if (paramNombre && paramNombre.trim()) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.NOMBRE, paramNombre.trim());
    }
    return paramNombre.trim();
  }
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEYS.NOMBRE);
    if (saved) return saved;
  }
  return demoData.nombreDefault;
}

export function limpiarWhatsapp(telefono: string): string {
  const digits = telefono.replace(/\D/g, '');
  if (digits.length === 10) return `549${digits}`;
  if (digits.startsWith('54') && !digits.startsWith('549') && digits.length === 12) {
    return `549${digits.slice(2)}`;
  }
  return digits;
}