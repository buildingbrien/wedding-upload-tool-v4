/**
 * Authentication middleware for API endpoints
 */
function authenticateToken(req, res, next) {
  // Get token from Authorization header or query parameter
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1] || req.query.token;
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized',
      message: 'Access token is required'
    });
  }
  
  // Verify token matches the configured access token
  if (token !== process.env.ACCESS_TOKEN) {
    return res.status(403).json({
      success: false,
      error: 'Forbidden',
      message: 'Invalid access token'
    });
  }
  
  // Token is valid, proceed to next middleware
  next();
}

module.exports = {
  authenticateToken
};

