import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth';
import { StorageService } from '../services/storageService';

const router = express.Router();

// Upload single image
router.post('/image', authenticateToken, [
  body('image').isString().notEmpty().withMessage('Image data is required'),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { image } = req.body;
    const userId = req.user.id;

    const result = await StorageService.uploadBase64Image(image, userId);

    res.status(200).json({
      message: 'Image uploaded successfully',
      url: result.url,
      path: result.path,
    });
  } catch (error: any) {
    console.error('Upload image error:', error);
    res.status(500).json({
      message: 'Failed to upload image',
      error: error.message,
    });
  }
});

// Upload multiple images
router.post('/images', authenticateToken, [
  body('images').isArray({ min: 1, max: 6 }).withMessage('Images array is required (1-6 images)'),
  body('images.*').isString().notEmpty().withMessage('Each image must be a valid base64 string'),
], async (req: any, res: any) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { images } = req.body;
    const userId = req.user.id;

    const results = await StorageService.uploadMultipleBase64Images(images, userId);

    res.status(200).json({
      message: 'Images uploaded successfully',
      urls: results.map(r => r.url),
      paths: results.map(r => r.path),
    });
  } catch (error: any) {
    console.error('Upload images error:', error);
    res.status(500).json({
      message: 'Failed to upload images',
      error: error.message,
    });
  }
});

export default router;

