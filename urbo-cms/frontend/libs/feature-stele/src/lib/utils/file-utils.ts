export class FileUtils {
  static getExtension(filename: string): string | null {
    const name = (filename || '').toLowerCase();
    const idx = name.lastIndexOf('.');
    return idx > -1 ? name.slice(idx) : null;
  }

  static guessMimeFromFilename(filename: string): string {
    switch (this.getExtension(filename)) {
      case '.pdf':
        return 'application/pdf';
      case '.jpg':
      case '.jpeg':
        return 'image/jpeg';
      case '.png':
        return 'image/png';
      case '.gif':
        return 'image/gif';
      case '.mp4':
        return 'video/mp4';
      default:
        return 'application/octet-stream';
    }
  }

  static isAllowedFile(
    file: File,
    allowedMimeTypes: Set<string>,
    allowedExtensions: Set<string>,
  ): boolean {
    const mime = (file.type || '').toLowerCase();
    if (mime && allowedMimeTypes.has(mime)) {
      return true;
    }

    const ext = this.getExtension(file.name);
    return !!ext && allowedExtensions.has(ext);
  }
}
