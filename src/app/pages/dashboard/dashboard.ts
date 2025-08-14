import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common'; // Para CurrencyPipe
import { NgApexchartsModule } from 'ng-apexcharts'; // Para directivas ApexCharts
import {
  BusinessSummary,
  SalesPeriod,
  TopSellingProduct,
  ProductProfitability
} from '../../interfaces/dashboard';

import {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexPlotOptions,
  ApexResponsive,
  ApexXAxis,
  ApexLegend,
  ApexFill,
  ApexTitleSubtitle,
  ApexTooltip,
  ApexNonAxisChartSeries,
  ApexStroke
} from 'ng-apexcharts';
import { DashboardService } from '../../services/dashboard';

export type AxisChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  dataLabels: ApexDataLabels;
  plotOptions: ApexPlotOptions;
  responsive?: ApexResponsive[];
  xaxis: ApexXAxis;
  legend?: ApexLegend;
  fill?: ApexFill;
  title: ApexTitleSubtitle;
  tooltip?: ApexTooltip;
  stroke?: ApexStroke;
};

export type DonutChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  title: ApexTitleSubtitle;
  responsive: ApexResponsive[];
  legend: ApexLegend;
};

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
  standalone: true,
  imports: [CommonModule, NgApexchartsModule]
})
export class DashboardComponent implements OnInit {
  businessSummary?: BusinessSummary;
  loading = true;
  error = false;

  salesChartOptions: AxisChartOptions;
  topProductsChartOptions: AxisChartOptions;
  profitabilityChartOptions: AxisChartOptions;
  quotesConversionChartOptions: DonutChartOptions;

  constructor(private dashboardService: DashboardService) {
    // Inicializa con valores por defecto para evitar undefined
    this.salesChartOptions = this.getDefaultSalesChartOptions();
    this.topProductsChartOptions = this.getDefaultTopProductsChartOptions();
    this.profitabilityChartOptions = this.getDefaultProfitabilityChartOptions();
    this.quotesConversionChartOptions = this.getDefaultQuotesConversionChartOptions();
  }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.error = false;

    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(endDate.getMonth() - 6);

    this.dashboardService.getBusinessSummary(startDate, endDate).subscribe({
      next: (summary) => {
        this.businessSummary = summary;
        this.updateQuotesConversionChart(summary);
      },
      error: (err) => {
        console.error('Error loading summary:', err);
        this.error = true;
        this.loading = false;
      }
    });

    this.dashboardService.getSalesByPeriod('month', startDate, endDate).subscribe({
      next: (salesData) => {
        this.updateSalesChart(salesData);
      },
      error: (err) => {
        console.error('Error loading sales data:', err);
      }
    });

    this.dashboardService.getTopSellingProducts(5, startDate, endDate).subscribe({
      next: (products) => {
        this.updateTopProductsChart(products);
      },
      error: (err) => {
        console.error('Error loading top products:', err);
      }
    });

    this.dashboardService.getProductProfitability(startDate, endDate).subscribe({
      next: (profitability) => {
        this.updateProfitabilityChart(profitability);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading profitability:', err);
        this.loading = false;
      }
    });
  }

  private getDefaultSalesChartOptions(): AxisChartOptions {
    return {
      series: [],
      chart: {
        type: 'area',
        height: 350,
        zoom: { enabled: false },
        toolbar: { show: false }
      },
      dataLabels: { enabled: false },
      stroke: { curve: 'smooth', width: 2 },
      fill: {
        type: 'gradient',
        gradient: { shadeIntensity: 1, opacityFrom: 0.7, opacityTo: 0.3, stops: [0, 90, 100] }
      },
      title: {
        text: 'Ventas por Período',
        align: 'left',
        style: { fontSize: '16px', fontWeight: '600', color: '#333' }
      },
      xaxis: { type: 'category', categories: [] },
      tooltip: { y: { formatter: (val: number) => `$${val.toLocaleString()}` } },
      plotOptions: {}  // <-- aquí lo agregas vacío
    };
  }


  private getDefaultTopProductsChartOptions(): AxisChartOptions {
    return {
      series: [],
      chart: {
        type: 'bar',
        height: 350,
        stacked: false,
        toolbar: { show: false }
      },
      plotOptions: { bar: { horizontal: false, columnWidth: '45%' } },
      dataLabels: { enabled: false },
      title: {
        text: 'Productos Más Vendidos',
        align: 'left',
        style: { fontSize: '16px', fontWeight: '600', color: '#333' }
      },
      xaxis: { type: 'category', categories: [] },
      tooltip: { y: { formatter: (val: number) => `$${val.toLocaleString()}` } }
    };
  }

  private getDefaultProfitabilityChartOptions(): AxisChartOptions {
    return {
      series: [],
      chart: { type: 'bar', height: 350, toolbar: { show: false } },
      plotOptions: { bar: { borderRadius: 4, horizontal: true } },
      dataLabels: { enabled: false },
      title: {
        text: 'Productos Más Rentables',
        align: 'left',
        style: { fontSize: '16px', fontWeight: '600', color: '#333' }
      },
      xaxis: { type: 'category', categories: [] }
    };
  }

  private getDefaultQuotesConversionChartOptions(): DonutChartOptions {
    return {
      series: [],
      chart: { type: 'donut', height: 350 },
      labels: ['Aprobadas', 'Convertidas', 'Rechazadas', 'Pendientes'],
      title: {
        text: 'Conversión de Cotizaciones',
        align: 'left',
        style: { fontSize: '16px', fontWeight: '600', color: '#333' }
      },
      responsive: [
        {
          breakpoint: 480,
          options: { chart: { width: 200 }, legend: { position: 'bottom' } }
        }
      ],
      legend: { position: 'right', offsetY: 0, height: 230 }
    };
  }

  private updateSalesChart(data: SalesPeriod[]): void {
    this.salesChartOptions.series = [
      {
        name: 'Ventas',
        data: data.map(item => ({
          x: item.monthName || item.weekStartDate || item.period,
          y: item.totalSales
        }))
      }
    ];
    this.salesChartOptions.xaxis = {
      ...this.salesChartOptions.xaxis,
      categories: data.map(item => item.monthName || item.weekStartDate || item.period)
    };
  }

  private updateTopProductsChart(products: TopSellingProduct[]): void {
    this.topProductsChartOptions.series = [
      { name: 'Cantidad Vendida', data: products.map(p => p.totalVendido) },
      { name: 'Ingresos', data: products.map(p => p.totalIngresos) }
    ];
    this.topProductsChartOptions.xaxis = {
      ...this.topProductsChartOptions.xaxis,
      categories: products.map(p => p.productoNombre)
    };
  }

  private updateProfitabilityChart(data: ProductProfitability[]): void {
    const topProfitable = [...data]
      .sort((a, b) => b.margenGananciaPorcentaje - a.margenGananciaPorcentaje)
      .slice(0, 5);

    this.profitabilityChartOptions.series = [
      { name: 'Margen de Ganancia (%)', data: topProfitable.map(p => p.margenGananciaPorcentaje) }
    ];
    this.profitabilityChartOptions.xaxis = {
      ...this.profitabilityChartOptions.xaxis,
      categories: topProfitable.map(p => p.productoNombre)
    };
  }

  private updateQuotesConversionChart(summary: BusinessSummary): void {
    this.quotesConversionChartOptions.series = [
      summary.cotizacionesAprobadas,
      summary.cotizacionesConvertidas,
      summary.cotizacionesRechazadas,
      summary.cotizacionesPendientes
    ];
  }
}
