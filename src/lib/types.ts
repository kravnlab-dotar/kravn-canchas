export interface Cancha {
  id: string;
  nombre: string;
  tipo: 'Fútbol 5' | 'Fútbol 5 Techada' | 'Fútbol 7';
  superficie: string;
  capacidad: number;
  precioDia: number;
  precioNoche: number; // A partir de las 19:00
  color: string;
}

export interface ItemCantina {
  id: string;
  nombre: string;
  categoria: 'Bebidas' | 'Equipamiento' | 'Tercer Tiempo';
  precio: number;
}

export interface ConsumoTurno {
  itemId: string;
  nombre: string;
  cantidad: number;
  precioUnitario: number;
}

export interface ReservaCancha {
  id: string;
  canchaId: string;
  canchaNombre: string;
  fecha: string; // YYYY-MM-DD
  hora: string; // HH:00
  clienteNombre: string;
  clienteTelefono: string;
  tipoReserva: 'puntual' | 'fijo';
  estado: 'confirmada' | 'senada' | 'pendiente' | 'liberada';
  precioCancha: number;
  senaAbonada: number;
  consumos: ConsumoTurno[];
  notas?: string;
}

export interface ClienteCapitan {
  id: string;
  nombre: string;
  telefono: string;
  partidosJugados: number;
  puntos: number;
  esAbonadoFijo: boolean;
}