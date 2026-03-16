import { v4 as uuidv4 } from "uuid";
import { cloudinary } from "../config/cloudinary.js";
import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export class StorageService {
  /**
   * Validates MIME type and size then uploads to Cloudinary.
   * @param {Buffer} buffer      - File buffer from multer memoryStorage
   * @param {string} mimetype    - MIME type from multer
   * @param {string} originalname - Original filename
   * @param {object} options     - { tenantId, type: 'invoices'|'documents'|'logos' }
   */
  static async upload(buffer, mimetype, originalname, options) {
    if (!ALLOWED_MIME_TYPES.has(mimetype)) {
      throw new AppError(
        `File type not allowed. Accepted: PDF, JPEG, PNG, WebP, XLSX`,
        415
      );
    }

    if (buffer.length > MAX_BYTES) {
      throw new AppError("File exceeds 10 MB limit", 413);
    }

    const { tenantId, type = "documents" } = options;
    const sanitizedName = originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const publicId = `vpt/${tenantId}/${type}/${uuidv4()}-${sanitizedName}`;

    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          public_id: publicId,
          resource_type: "auto",
          tags: [tenantId.toString(), type],
          folder: `vpt/${tenantId}/${type}`,
        },
        (error, result) => {
          if (error) {
            logger.error({ msg: "Cloudinary upload failed", error: error.message });
            return reject(new AppError("File upload failed", 500));
          }
          resolve({
            cloudinaryPublicId: result.public_id,
            url: result.secure_url,
            format: result.format,
            bytes: result.bytes,
          });
        }
      );
      uploadStream.end(buffer);
    });
  }

  /**
   * Deletes an asset from Cloudinary by its public ID.
   */
  static async delete(publicId) {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "auto" });
    } catch (err) {
      logger.error({ msg: "Cloudinary delete failed", publicId, error: err.message });
    }
  }

  /**
   * Returns a signed, time-limited URL for a private asset.
   * @param {string} publicId
   * @param {number} expiresInSeconds - default 1 hour
   */
  static getSignedUrl(publicId, expiresInSeconds = 3600) {
    return cloudinary.url(publicId, {
      sign_url: true,
      type: "authenticated",
      expires_at: Math.floor(Date.now() / 1000) + expiresInSeconds,
    });
  }
}