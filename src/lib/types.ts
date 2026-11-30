export interface Cancha {
  id: string;
  nombre: string;
  deporte: 'Fútbol' | 'Pádel';
  tipo: 'Fútbol 5' | 'Fútbol 5 Techada' | 'Fútbol 7' | 'Pádel Blindex';
  superficie: string;
  capacidad: number;
  duracionMinutos: 60 | 90;
  precioDia: number;
  precioNoche: number;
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
  fecha: string;
  hora: string;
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