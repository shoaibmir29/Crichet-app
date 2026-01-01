# Security Checklist

## Before Deployment

### Environment Variables
- [ ] All sensitive data is in environment variables (not in code)
- [ ] `.env.local` is in `.gitignore`
- [ ] Environment variables are set in Netlify dashboard
- [ ] No API keys or secrets are committed to git

### Supabase Security
- [ ] Row Level Security (RLS) is enabled on all tables
- [ ] RLS policies are properly configured for products, orders, and user_profiles
- [ ] Storage policies are set for product-images bucket
- [ ] Admin user has correct role in user_profiles table
- [ ] Service role key is NOT exposed on client side

### API Routes
- [ ] Rate limiting is implemented on all API endpoints
- [ ] Input validation is in place for all user inputs
- [ ] Input sanitization prevents XSS attacks
- [ ] Admin routes require authentication
- [ ] Error messages don't expose sensitive information

### Authentication
- [ ] Supabase Auth is properly configured
- [ ] Admin authentication uses role-based access control
- [ ] OTP verification is working for checkout
- [ ] Session management is secure

### Headers & Security
- [ ] Security headers are configured in netlify.toml
- [ ] Content Security Policy (CSP) is set
- [ ] X-Frame-Options is set to DENY
- [ ] X-Content-Type-Options is set to nosniff
- [ ] HTTPS is enforced

## After Deployment

### Testing
- [ ] Test product browsing as anonymous user
- [ ] Test adding products to cart
- [ ] Test checkout with OTP verification
- [ ] Test order tracking
- [ ] Test admin login
- [ ] Test admin product management
- [ ] Test admin order management

### Monitoring
- [ ] Check Netlify function logs for errors
- [ ] Monitor Supabase dashboard for unusual activity
- [ ] Check rate limiting is working (test with many requests)
- [ ] Verify no errors in browser console

### Performance
- [ ] Images are loading from Supabase Storage
- [ ] Static pages are cached properly
- [ ] API routes respond quickly
- [ ] No memory leaks or performance issues

## Security Best Practices

### Rate Limiting
Current limits:
- Orders: 5 per hour per IP
- Admin actions: 10 per minute per IP
- Auth attempts: 5 per 15 minutes per IP
- OTP requests: 3 per minute per email

### Input Validation
All user inputs are validated for:
- Required fields
- Data types
- Length limits
- Format (email, phone, URL)
- SQL injection patterns

### Data Sanitization
All user inputs are sanitized:
- HTML tags removed
- Special characters escaped
- Length truncated to prevent overflow
- URLs validated

## Incident Response

If a security issue is discovered:

1. **Immediate Actions**
   - Disable affected functionality if possible
   - Rotate any compromised credentials
   - Check Supabase logs for unauthorized access

2. **Investigation**
   - Review Netlify function logs
   - Check Supabase audit logs
   - Identify the vulnerability

3. **Remediation**
   - Fix the vulnerability
   - Deploy the fix immediately
   - Test thoroughly

4. **Post-Incident**
   - Document the incident
   - Update security measures
   - Inform affected users if necessary

## Regular Maintenance

### Monthly
- [ ] Review Netlify function logs
- [ ] Check Supabase storage usage
- [ ] Review rate limiting effectiveness
- [ ] Update dependencies (security patches)

### Quarterly
- [ ] Full security audit
- [ ] Review and update RLS policies
- [ ] Check for outdated dependencies
- [ ] Penetration testing (if possible)

## Contact

For security issues, contact:
- Email: security@example.com
- Emergency: Your emergency contact method

---

**Never commit sensitive data to git repository**
**Always use environment variables for secrets**
**Keep dependencies up to date**
