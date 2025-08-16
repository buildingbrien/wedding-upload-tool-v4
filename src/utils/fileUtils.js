const { v4: uuidv4 } = require('uuid');

/**
 * Sanitize venue name for use in file paths
 */
function sanitizeVenueName(venueName) {
  return venueName
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .trim();
}

/**
 * Generate a unique filename for uploaded files
 */
function generateFileName(originalName, venueName, category = null) {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const uniqueId = uuidv4().split('-')[0]; // Use first part of UUID for brevity
  const extension = originalName.split('.').pop();
  const sanitizedVenue = sanitizeVenueName(venueName);
  
  if (category) {
    return `${sanitizedVenue}_${category}_${timestamp}_${uniqueId}.${extension}`;
  }
  
  return `${sanitizedVenue}_${timestamp}_${uniqueId}.${extension}`;
}

/**
 * Format file size in human readable format
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Validate file type based on bucket
 */
function validateFileType(filename, bucket) {
  const extension = filename.split('.').pop().toLowerCase();
  
  const allowedTypes = {
    photos: ['jpg', 'jpeg', 'png', 'webp', 'gif'],
    menus: ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'],
    pricing: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png']
  };
  
  return allowedTypes[bucket]?.includes(extension) || false;
}

module.exports = {
  sanitizeVenueName,
  generateFileName,
  formatFileSize,
  validateFileType
};

