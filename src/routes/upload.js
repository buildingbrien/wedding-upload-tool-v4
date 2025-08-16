const express = require('express');
const router = express.Router();
const { supabase, BUCKETS } = require('../config/supabase');
const { authenticateToken } = require('../middleware/auth');
const { upload, handleMulterError } = require('../middleware/upload');
const { generateFileName, formatFileSize, validateFileType, sanitizeVenueName } = require('../utils/fileUtils');

// Upload photos endpoint
router.post('/photos', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { venueName, category } = req.body;
    const files = req.files;

    if (!venueName || !venueName.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Venue name is required'
      });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'At least one file is required'
      });
    }

    const uploadResults = [];
    const sanitizedVenue = sanitizeVenueName(venueName);

    for (const file of files) {
      try {
        // Validate file type
        if (!validateFileType(file.originalname, 'photos')) {
          uploadResults.push({
            originalName: file.originalname,
            success: false,
            error: 'Invalid file type for photos. Allowed: JPG, PNG, WebP, GIF'
          });
          continue;
        }

        // Generate unique filename
        const fileName = generateFileName(file.originalname, venueName, category);
        const filePath = category ? `${sanitizedVenue}/${category}/${fileName}` : `${sanitizedVenue}/${fileName}`;

        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from(BUCKETS.PHOTOS)
          .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false
          });

        if (error) {
          console.error('Supabase upload error:', error);
          uploadResults.push({
            originalName: file.originalname,
            success: false,
            error: `Upload failed: ${error.message}`
          });
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from(BUCKETS.PHOTOS)
          .getPublicUrl(filePath);

        uploadResults.push({
          originalName: file.originalname,
          fileName: fileName,
          filePath: filePath,
          url: urlData.publicUrl,
          size: file.size,
          formattedSize: formatFileSize(file.size),
          category: category || 'general',
          success: true
        });

      } catch (fileError) {
        console.error('File processing error:', fileError);
        uploadResults.push({
          originalName: file.originalname,
          success: false,
          error: `Processing failed: ${fileError.message}`
        });
      }
    }

    const successCount = uploadResults.filter(result => result.success).length;
    const totalCount = uploadResults.length;

    res.json({
      success: successCount > 0,
      message: `Uploaded ${successCount} of ${totalCount} files successfully`,
      results: uploadResults,
      summary: {
        total: totalCount,
        successful: successCount,
        failed: totalCount - successCount,
        venueName: venueName,
        bucket: BUCKETS.PHOTOS
      }
    });

  } catch (error) {
    console.error('Upload photos error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'An unexpected error occurred during upload'
    });
  }
});

// Upload menus endpoint
router.post('/menus', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { venueName } = req.body;
    const files = req.files;

    if (!venueName || !venueName.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Venue name is required'
      });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'At least one file is required'
      });
    }

    const uploadResults = [];
    const sanitizedVenue = sanitizeVenueName(venueName);

    for (const file of files) {
      try {
        // Validate file type
        if (!validateFileType(file.originalname, 'menus')) {
          uploadResults.push({
            originalName: file.originalname,
            success: false,
            error: 'Invalid file type for menus. Allowed: PDF, DOC, DOCX, JPG, PNG'
          });
          continue;
        }

        // Generate unique filename
        const fileName = generateFileName(file.originalname, venueName);
        const filePath = `${sanitizedVenue}/${fileName}`;

        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from(BUCKETS.MENUS)
          .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false
          });

        if (error) {
          console.error('Supabase upload error:', error);
          uploadResults.push({
            originalName: file.originalname,
            success: false,
            error: `Upload failed: ${error.message}`
          });
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from(BUCKETS.MENUS)
          .getPublicUrl(filePath);

        uploadResults.push({
          originalName: file.originalname,
          fileName: fileName,
          filePath: filePath,
          url: urlData.publicUrl,
          size: file.size,
          formattedSize: formatFileSize(file.size),
          success: true
        });

      } catch (fileError) {
        console.error('File processing error:', fileError);
        uploadResults.push({
          originalName: file.originalname,
          success: false,
          error: `Processing failed: ${fileError.message}`
        });
      }
    }

    const successCount = uploadResults.filter(result => result.success).length;
    const totalCount = uploadResults.length;

    res.json({
      success: successCount > 0,
      message: `Uploaded ${successCount} of ${totalCount} files successfully`,
      results: uploadResults,
      summary: {
        total: totalCount,
        successful: successCount,
        failed: totalCount - successCount,
        venueName: venueName,
        bucket: BUCKETS.MENUS
      }
    });

  } catch (error) {
    console.error('Upload menus error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'An unexpected error occurred during upload'
    });
  }
});

// Upload pricing endpoint
router.post('/pricing', authenticateToken, upload.array('files', 10), async (req, res) => {
  try {
    const { venueName } = req.body;
    const files = req.files;

    if (!venueName || !venueName.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'Venue name is required'
      });
    }

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Validation error',
        message: 'At least one file is required'
      });
    }

    const uploadResults = [];
    const sanitizedVenue = sanitizeVenueName(venueName);

    for (const file of files) {
      try {
        // Validate file type
        if (!validateFileType(file.originalname, 'pricing')) {
          uploadResults.push({
            originalName: file.originalname,
            success: false,
            error: 'Invalid file type for pricing. Allowed: PDF, DOC, DOCX, XLS, XLSX, JPG, PNG'
          });
          continue;
        }

        // Generate unique filename
        const fileName = generateFileName(file.originalname, venueName);
        const filePath = `${sanitizedVenue}/${fileName}`;

        // Upload to Supabase Storage
        const { data, error } = await supabase.storage
          .from(BUCKETS.PRICING)
          .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false
          });

        if (error) {
          console.error('Supabase upload error:', error);
          uploadResults.push({
            originalName: file.originalname,
            success: false,
            error: `Upload failed: ${error.message}`
          });
          continue;
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from(BUCKETS.PRICING)
          .getPublicUrl(filePath);

        uploadResults.push({
          originalName: file.originalname,
          fileName: fileName,
          filePath: filePath,
          url: urlData.publicUrl,
          size: file.size,
          formattedSize: formatFileSize(file.size),
          success: true
        });

      } catch (fileError) {
        console.error('File processing error:', fileError);
        uploadResults.push({
          originalName: file.originalname,
          success: false,
          error: `Processing failed: ${fileError.message}`
        });
      }
    }

    const successCount = uploadResults.filter(result => result.success).length;
    const totalCount = uploadResults.length;

    res.json({
      success: successCount > 0,
      message: `Uploaded ${successCount} of ${totalCount} files successfully`,
      results: uploadResults,
      summary: {
        total: totalCount,
        successful: successCount,
        failed: totalCount - successCount,
        venueName: venueName,
        bucket: BUCKETS.PRICING
      }
    });

  } catch (error) {
    console.error('Upload pricing error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: 'An unexpected error occurred during upload'
    });
  }
});

// Upload status endpoint
router.get('/status', authenticateToken, (req, res) => {
  res.json({
    success: true,
    message: 'Upload service is running',
    endpoints: {
      photos: 'POST /api/upload/photos',
      menus: 'POST /api/upload/menus',
      pricing: 'POST /api/upload/pricing'
    },
    buckets: BUCKETS,
    maxFileSize: process.env.MAX_FILE_SIZE,
    timestamp: new Date().toISOString()
  });
});

// Apply multer error handling
router.use(handleMulterError);

module.exports = router;

