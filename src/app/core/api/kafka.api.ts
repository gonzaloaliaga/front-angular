import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

/** Un evento de pedido guardado desde Kafka (tópico pedidos.eventos), con su partición y offset. */
export interface EventoKafkaApi {
  id: number;
  topico: string;
  particion: number;
  offset: number;
  clave: string | null;
  tipo: string;
  pedidoId: number;
  localId: number | null;
  estado: string | null;
  total: number | null;
  ocurridoEn: string | null;
  recibidoEn: string | null;
}

/** Unidades vendidas de un producto, calculadas por inventario a partir de los eventos de Kafka. */
export interface ProductoVendidoApi {
  productoId: number;
  nombre: string;
  unidades: number;
}

/** Último stock conocido de un producto (tópico compactado inventario.stock). */
export interface StockActualApi {
  productoId: number;
  nombreProducto: string | null;
  localId: number | null;
  stock: number;
  ocurridoEn: string | null;
  actualizadoEn: string | null;
}

/**
 * Datos que el backend calcula a partir de Kafka. Solo lectura: el navegador nunca se conecta a Kafka,
 * consulta estos endpoints (solo rol AUDITORIA) a través del API Gateway.
 */
@Injectable({ providedIn: 'root' })
export class KafkaApi {
  private http = inject(HttpClient);
  private urlPedidos = environment.apiPedidosUrl;
  // Pedidos e inventario comparten la URL del API Gateway en producción; en local, inventario tiene la suya.
  private urlInventario =
    (environment as unknown as Record<string, string | undefined>)['apiInventarioUrl'] ?? environment.apiPedidosUrl;

  historialEventos(): Observable<EventoKafkaApi[]> {
    return this.http.get<EventoKafkaApi[]>(`${this.urlPedidos}/auditoria-kafka`);
  }

  productosMasVendidos(limite = 5): Observable<ProductoVendidoApi[]> {
    return this.http.get<ProductoVendidoApi[]>(`${this.urlInventario}/analitica/productos-mas-vendidos`, {
      params: { limite }
    });
  }

  stockActual(): Observable<StockActualApi[]> {
    return this.http.get<StockActualApi[]>(`${this.urlPedidos}/stock-actual`);
  }
}
