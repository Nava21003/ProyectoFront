import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { 
  BusinessSummary, 
  SalesPeriod, 
  TopSellingProduct, 
  ProductProfitability 
} from '../interfaces/dashboard';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = environment.apiUrl + 'dashboard';

  constructor(private http: HttpClient) { }

  private handleError(error: any) {
    console.error('Error en DashboardService:', error);
    return throwError(() => new Error('Ocurrió un error al obtener los datos del dashboard'));
  }

  getBusinessSummary(startDate?: Date, endDate?: Date): Observable<BusinessSummary> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());
    
    return this.http.get<BusinessSummary>(`${this.apiUrl}/resumen-negocio`, { params })
      .pipe(catchError(this.handleError));
  }

  getSalesByPeriod(
    periodType: 'day' | 'week' | 'month' | 'year' = 'month',
    startDate?: Date,
    endDate?: Date
  ): Observable<SalesPeriod[]> {
    let params = new HttpParams().set('periodType', periodType);
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());
    
    return this.http.get<SalesPeriod[]>(`${this.apiUrl}/ventas-por-periodo`, { params })
      .pipe(catchError(this.handleError));
  }

  getTopSellingProducts(topCount: number = 10, startDate?: Date, endDate?: Date): Observable<TopSellingProduct[]> {
    let params = new HttpParams().set('topCount', topCount.toString());
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());
    
    return this.http.get<TopSellingProduct[]>(`${this.apiUrl}/productos-mas-vendidos`, { params })
      .pipe(catchError(this.handleError));
  }

  getProductProfitability(startDate?: Date, endDate?: Date): Observable<ProductProfitability[]> {
    let params = new HttpParams();
    if (startDate) params = params.set('startDate', startDate.toISOString());
    if (endDate) params = params.set('endDate', endDate.toISOString());
    
    return this.http.get<ProductProfitability[]>(`${this.apiUrl}/rentabilidad-productos`, { params })
      .pipe(catchError(this.handleError));
  }
}