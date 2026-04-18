import { BadRequestException } from '@nestjs/common';
import { UploadsService } from './uploads.service';

describe('UploadsService', () => {
  let service: UploadsService;

  beforeEach(() => {
    service = new UploadsService({} as any);
  });

  // ─── getFileUrl ────────────────────────────────────────────
  describe('getFileUrl', () => {
    it('should return correct URL for a filename', () => {
      const url = service.getFileUrl('abc-123.jpg');
      expect(url).toBe('/uploads/abc-123.jpg');
    });

    it('should handle filenames with special characters', () => {
      const url = service.getFileUrl('my-file (1).png');
      expect(url).toBe('/uploads/my-file (1).png');
    });

    it('should handle empty filename', () => {
      const url = service.getFileUrl('');
      expect(url).toBe('/uploads/');
    });
  });

  // ─── extractFilenameFromUrl ────────────────────────────────
  describe('extractFilenameFromUrl', () => {
    it('should extract filename from valid URL', () => {
      const result = service.extractFilenameFromUrl('/uploads/abc-123.jpg');
      expect(result).toBe('abc-123.jpg');
    });

    it('should return null for non-upload URL', () => {
      const result = service.extractFilenameFromUrl('/images/photo.jpg');
      expect(result).toBeNull();
    });

    it('should return null for empty string', () => {
      const result = service.extractFilenameFromUrl('');
      expect(result).toBeNull();
    });

    it('should return null for null-like input', () => {
      const result = service.extractFilenameFromUrl(null as any);
      expect(result).toBeNull();
    });

    it('should handle full URLs with /uploads/ path', () => {
      const result = service.extractFilenameFromUrl('http://localhost:4000/uploads/test.png');
      expect(result).toBe('test.png');
    });
  });

  // ─── validateFile ──────────────────────────────────────────
  describe('validateFile', () => {
    const validFile = {
      fieldname: 'file',
      originalname: 'photo.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      size: 1024 * 100, // 100KB
      destination: './public/uploads',
      filename: 'abc-123.jpg',
      path: './public/uploads/abc-123.jpg',
      buffer: Buffer.from(''),
      stream: null as any,
    } as Express.Multer.File;

    it('should accept valid JPEG file', () => {
      expect(() => service.validateFile(validFile)).not.toThrow();
    });

    it('should accept valid PNG file', () => {
      expect(() =>
        service.validateFile({ ...validFile, mimetype: 'image/png' }),
      ).not.toThrow();
    });

    it('should accept valid WebP file', () => {
      expect(() =>
        service.validateFile({ ...validFile, mimetype: 'image/webp' }),
      ).not.toThrow();
    });

    it('should accept valid GIF file', () => {
      expect(() =>
        service.validateFile({ ...validFile, mimetype: 'image/gif' }),
      ).not.toThrow();
    });

    it('should throw BadRequestException for no file', () => {
      expect(() => service.validateFile(null as any)).toThrow(BadRequestException);
      expect(() => service.validateFile(null as any)).toThrow('No file uploaded');
    });

    it('should throw BadRequestException for undefined file', () => {
      expect(() => service.validateFile(undefined as any)).toThrow(BadRequestException);
    });

    it('should throw BadRequestException for invalid mime type', () => {
      expect(() =>
        service.validateFile({ ...validFile, mimetype: 'application/pdf' }),
      ).toThrow('Invalid file type');
    });

    it('should throw BadRequestException for SVG files', () => {
      expect(() =>
        service.validateFile({ ...validFile, mimetype: 'image/svg+xml' }),
      ).toThrow(BadRequestException);
    });

    it('should throw BadRequestException for files over 5MB', () => {
      expect(() =>
        service.validateFile({ ...validFile, size: 6 * 1024 * 1024 }),
      ).toThrow('File too large. Maximum size is 5MB');
    });

    it('should accept files exactly at 5MB limit', () => {
      expect(() =>
        service.validateFile({ ...validFile, size: 5 * 1024 * 1024 }),
      ).not.toThrow();
    });

    it('should reject files just over 5MB', () => {
      expect(() =>
        service.validateFile({ ...validFile, size: 5 * 1024 * 1024 + 1 }),
      ).toThrow(BadRequestException);
    });
  });
});
