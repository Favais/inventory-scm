import { Controller, Get, Header, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { ReportQueryDto } from './dto/report-query.dto.js';
import { ReportsService } from './reports.service.js';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('inventory-valuation')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CLERK, UserRole.VIEWER)
  inventoryValuation(@Query() query: ReportQueryDto) {
    return this.reportsService.inventoryValuation(query);
  }

  @Get('stock-movement')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CLERK, UserRole.VIEWER)
  stockMovement(@Query() query: ReportQueryDto) {
    return this.reportsService.stockMovement(query);
  }

  @Get('low-stock')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CLERK, UserRole.VIEWER)
  lowStock(@Query() query: ReportQueryDto) {
    return this.reportsService.lowStock(query);
  }

  @Get('export')
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CLERK, UserRole.VIEWER)
  async export(
    @Query('type') type: 'inventory-valuation' | 'stock-movement' | 'low-stock',
    @Query('format') format: 'csv' | 'pdf',
    @Query() query: ReportQueryDto,
    @Res() response: Response,
  ) {
    const report = await this.reportsService.getExportData(type, query);

    if (format === 'pdf') {
      const document = await this.reportsService.buildPdf(type, report);
      response.setHeader('Content-Type', 'application/pdf');
      response.setHeader(
        'Content-Disposition',
        `attachment; filename="${type}.pdf"`,
      );
      document.pipe(response);
      document.end();
      return;
    }

    const csv = this.reportsService.buildCsv(report);
    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader(
      'Content-Disposition',
      `attachment; filename="${type}.csv"`,
    );
    return response.send(csv);
  }
}
