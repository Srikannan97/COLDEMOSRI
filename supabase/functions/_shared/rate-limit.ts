// Rate limiting utilities for Supabase Edge Functions
// Uses a simple in-memory store for rate limiting (production should use Redis)

interface RateLimitOptions {
  windowMs: number; // Time window in milliseconds
  max: number; // Maximum number of requests per window
  keyGenerator?: (req: Request) => string; // Function to generate unique keys
  message?: string; // Error message when rate limit exceeded
}

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

// Simple in-memory store (use Redis in production for multiple instances)
const store = new Map<string, RateLimitEntry>();

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now >= entry.resetTime) {
      store.delete(key);
    }
  }
}, 60000); // Cleanup every minute

export function rateLimit(options: RateLimitOptions) {
  const {
    windowMs,
    max,
    keyGenerator = (req) => getClientIP(req),
    message = 'Too many requests, please try again later.'
  } = options;

  return function rateLimitMiddleware(req: Request): Response | null {
    const key = keyGenerator(req);
    const now = Date.now();
    const resetTime = now + windowMs;

    let entry = store.get(key);
    
    if (!entry || now >= entry.resetTime) {
      // Create new entry or reset expired entry
      entry = { count: 1, resetTime };
      store.set(key, entry);
      return null; // Allow request
    }

    if (entry.count >= max) {
      // Rate limit exceeded
      const headers = {
        'X-RateLimit-Limit': max.toString(),
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': entry.resetTime.toString(),
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      };

      return new Response(
        JSON.stringify({ 
          error: message,
          retryAfter: Math.ceil((entry.resetTime - now) / 1000)
        }),
        { status: 429, headers }
      );
    }

    // Increment counter
    entry.count++;
    store.set(key, entry);

    return null; // Allow request
  };
}

function getClientIP(req: Request): string {
  // Try various headers that might contain the real IP
  const headers = [
    'x-forwarded-for',
    'x-real-ip',
    'x-client-ip',
    'x-forwarded',
    'x-cluster-client-ip',
    'forwarded-for',
    'forwarded'
  ];

  for (const header of headers) {
    const value = req.headers.get(header);
    if (value) {
      // x-forwarded-for can contain multiple IPs, use the first one
      return value.split(',')[0].trim();
    }
  }

  // Fallback to a default if no IP found
  return 'unknown';
}

// Pre-configured rate limiters for common use cases
export const strictRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per 15 minutes
  message: 'Too many requests from this IP, please try again later.'
});

export const moderateRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 minutes
});

export const lenientRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute  
  max: 60, // 60 requests per minute
});

// Email-specific rate limiting
export const emailRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 emails per hour per IP
  message: 'Email rate limit exceeded. Please wait before sending another message.'
});

export const assessmentRateLimit = rateLimit({
  windowMs: 24 * 60 * 60 * 1000, // 24 hours
  max: 50, // 50 assessment submissions per day
  keyGenerator: (req) => {
    // Rate limit by user ID if authenticated, otherwise by IP
    const authHeader = req.headers.get('authorization');
    if (authHeader) {
      // Extract user ID from JWT token (simplified)
      try {
        const token = authHeader.replace('Bearer ', '');
        const payload = JSON.parse(atob(token.split('.')[1]));
        return `user:${payload.sub}`;
      } catch {
        // Fall back to IP if token parsing fails
        return `ip:${getClientIP(req)}`;
      }
    }
    return `ip:${getClientIP(req)}`;
  }
});