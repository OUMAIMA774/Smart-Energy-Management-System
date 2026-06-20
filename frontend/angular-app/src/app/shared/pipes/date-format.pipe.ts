import { Pipe, PipeTransform } from '@angular/core';

export type DateFormatType = 'short' | 'medium' | 'long' | 'full' | 'time' | 'date' | 'datetime' | 'relative';

@Pipe({
  name: 'dateFormat',
  standalone: true
})
export class DateFormatPipe implements PipeTransform {
  /**
   * Formats date according to specified format type
   * @param value Date value (string, number, or Date)
   * @param format Format type (default: 'medium')
   * @param locale Locale for formatting (default: 'fr-FR')
   * @returns Formatted date string
   */
  transform(
    value: string | number | Date | null | undefined,
    format: DateFormatType = 'medium',
    locale: string = 'fr-FR'
  ): string {
    if (!value) {
      return '';
    }

    const date = this.parseDate(value);
    if (!date || isNaN(date.getTime())) {
      return '';
    }

    switch (format) {
      case 'short':
        return this.formatShort(date, locale);
      case 'medium':
        return this.formatMedium(date, locale);
      case 'long':
        return this.formatLong(date, locale);
      case 'full':
        return this.formatFull(date, locale);
      case 'time':
        return this.formatTime(date, locale);
      case 'date':
        return this.formatDate(date, locale);
      case 'datetime':
        return this.formatDateTime(date, locale);
      case 'relative':
        return this.formatRelative(date, locale);
      default:
        return this.formatMedium(date, locale);
    }
  }

  private parseDate(value: string | number | Date): Date {
    if (value instanceof Date) {
      return value;
    }
    if (typeof value === 'number') {
      return new Date(value);
    }
    return new Date(value);
  }

  private formatShort(date: Date, locale: string): string {
    // 18/11/25 14:30
    return new Intl.DateTimeFormat(locale, {
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  private formatMedium(date: Date, locale: string): string {
    // 18 nov. 2025 à 14:30
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  }

  private formatLong(date: Date, locale: string): string {
    // 18 novembre 2025 à 14:30:45
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  }

  private formatFull(date: Date, locale: string): string {
    // lundi 18 novembre 2025 à 14:30:45
    return new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  }

  private formatTime(date: Date, locale: string): string {
    // 14:30:45
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  }

  private formatDate(date: Date, locale: string): string {
    // 18/11/2025
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(date);
  }

  private formatDateTime(date: Date, locale: string): string {
    // 18/11/2025 14:30:45
    return new Intl.DateTimeFormat(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(date);
  }

  private formatRelative(date: Date, locale: string): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (diffSec < 60) {
      return 'à l\'instant';
    } else if (diffMin < 60) {
      return `il y a ${diffMin} minute${diffMin > 1 ? 's' : ''}`;
    } else if (diffHour < 24) {
      return `il y a ${diffHour} heure${diffHour > 1 ? 's' : ''}`;
    } else if (diffDay < 7) {
      return `il y a ${diffDay} jour${diffDay > 1 ? 's' : ''}`;
    } else if (diffDay < 30) {
      const weeks = Math.floor(diffDay / 7);
      return `il y a ${weeks} semaine${weeks > 1 ? 's' : ''}`;
    } else if (diffDay < 365) {
      const months = Math.floor(diffDay / 30);
      return `il y a ${months} mois`;
    } else {
      const years = Math.floor(diffDay / 365);
      return `il y a ${years} an${years > 1 ? 's' : ''}`;
    }
  }
}
