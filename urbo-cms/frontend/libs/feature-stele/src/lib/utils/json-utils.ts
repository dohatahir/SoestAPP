export class JsonUtils {
  static tryParseRecord(json?: string): Record<string, unknown> | null {
    if (!json) return null;

    try {
      const parsed: unknown = JSON.parse(json);
      return this.isRecord(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  static isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
  }

  static getString(record: Record<string, unknown>, key: string): string | null {
    const value = record[key];
    return typeof value === 'string' ? value : null;
  }

  static getTrimmedString(record: Record<string, unknown>, key: string): string | null {
    const value = this.getString(record, key);
    if (!value) return null;
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  }

  static getBoolean(record: Record<string, unknown>, key: string): boolean | null {
    const value = record[key];
    return typeof value === 'boolean' ? value : null;
  }

  static getUnknown(record: Record<string, unknown>, key: string): unknown {
    return record[key];
  }
}
