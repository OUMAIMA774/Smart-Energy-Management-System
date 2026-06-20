import { Pipe, PipeTransform } from '@angular/core';

export type EnergyUnit = 'Wh' | 'kWh' | 'MWh' | 'GWh';

@Pipe({
  name: 'energyUnit',
  standalone: true
})
export class EnergyUnitPipe implements PipeTransform {
  /**
   * Transforms energy value to appropriate unit with formatting
   * @param value Energy value in Wh (Watt-hours)
   * @param targetUnit Optional target unit (if not provided, auto-selects best unit)
   * @param decimals Number of decimal places (default: 2)
   * @returns Formatted energy string with unit
   */
  transform(value: number | null | undefined, targetUnit?: EnergyUnit, decimals: number = 2): string {
    if (value === null || value === undefined || isNaN(value)) {
      return '0 Wh';
    }

    // If target unit is specified, convert directly
    if (targetUnit) {
      return this.formatWithUnit(value, targetUnit, decimals);
    }

    // Auto-select appropriate unit based on value magnitude
    return this.autoFormat(value, decimals);
  }

  private autoFormat(valueInWh: number, decimals: number): string {
    const absValue = Math.abs(valueInWh);

    if (absValue >= 1_000_000_000) {
      // GWh (Gigawatt-hours)
      return this.formatWithUnit(valueInWh, 'GWh', decimals);
    } else if (absValue >= 1_000_000) {
      // MWh (Megawatt-hours)
      return this.formatWithUnit(valueInWh, 'MWh', decimals);
    } else if (absValue >= 1_000) {
      // kWh (Kilowatt-hours)
      return this.formatWithUnit(valueInWh, 'kWh', decimals);
    } else {
      // Wh (Watt-hours)
      return this.formatWithUnit(valueInWh, 'Wh', decimals);
    }
  }

  private formatWithUnit(valueInWh: number, unit: EnergyUnit, decimals: number): string {
    const convertedValue = this.convert(valueInWh, unit);
    const formatted = convertedValue.toFixed(decimals);
    
    // Remove trailing zeros and unnecessary decimal point
    const cleaned = parseFloat(formatted).toString();
    
    return `${cleaned} ${unit}`;
  }

  private convert(valueInWh: number, targetUnit: EnergyUnit): number {
    switch (targetUnit) {
      case 'Wh':
        return valueInWh;
      case 'kWh':
        return valueInWh / 1_000;
      case 'MWh':
        return valueInWh / 1_000_000;
      case 'GWh':
        return valueInWh / 1_000_000_000;
      default:
        return valueInWh;
    }
  }
}
