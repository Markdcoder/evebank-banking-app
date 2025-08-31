# EveBank Deployment Guide

This comprehensive guide covers all aspects of deploying EveBank from development to production.

## Prerequisites

### Required Accounts and Services
- **Supabase Account**: For backend services and database
- **Vercel/Netlify Account**: For frontend deployment (recommended)
- **Domain Name**: Optional, for custom domain setup
- **SSL Certificate**: Automatic with most hosting providers

### Development Tools
- Node.js 18+
- PNPM package manager
- Supabase CLI
- Git

## Supabase Backend Setup

### 1. Create Supabase Project

1. **Sign up/Login to Supabase**
   - Visit [supabase.com](https://supabase.com)
   - Create a new account or login

2. **Create New Project**
   ```bash
   # Create project via CLI
   npx supabase projects create evebank-production
   ```
   Or use the Supabase dashboard to create a project.

3. **Get Project Credentials**
   - Project URL: `https://your-project-ref.supabase.co`
   - Anon Key: Your public API key
   - Service Role Key: Your private API key (keep secure)

### 2. Database Migration

1. **Initialize Supabase in Project**
   ```bash
   cd EveBank/supabase
   npx supabase init
   npx supabase login
   npx supabase link --project-ref your-project-ref
   ```

2. **Apply Database Migrations**
   ```bash
   # Deploy database schema
   npx supabase db push
   
   # Verify tables are created
   npx supabase db diff
   ```

3. **Enable Row Level Security**
   The migrations automatically enable RLS policies. Verify in Supabase dashboard:
   - Go to Database → Tables
   - Check that RLS is enabled on all tables
   - Verify policies are in place

### 3. Edge Functions Deployment

1. **Deploy All Functions**
   ```bash
   # Deploy all edge functions
   npx supabase functions deploy
   
   # Or deploy individually
   npx supabase functions deploy register-user
   npx supabase functions deploy process-wire-transfer
   npx supabase functions deploy process-bill-payment
   npx supabase functions deploy process-account-transfer
   npx supabase functions deploy process-deposit
   npx supabase functions deploy get-exchange-rates
   npx supabase functions deploy get-notifications
   npx supabase functions deploy manage-profile
   ```

2. **Set Environment Variables for Functions**
   ```bash
   # Set service role key for functions
   npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
   ```

3. **Test Edge Functions**
   ```bash
   # Test function endpoints
   curl -X POST 'https://your-project-ref.supabase.co/functions/v1/get-exchange-rates' \
     -H 'Authorization: Bearer your-anon-key' \
     -H 'Content-Type: application/json'
   ```

### 4. Storage Setup

1. **Create Storage Buckets**
   ```sql
   -- Create profile pictures bucket
   INSERT INTO storage.buckets (id, name, public)
   VALUES ('profile-pictures', 'profile-pictures', true);
   ```

2. **Set Storage Policies**
   ```sql
   -- Allow authenticated users to upload profile pictures
   CREATE POLICY "Authenticated users can upload profile pictures"
   ON storage.objects FOR INSERT TO authenticated
   WITH CHECK (bucket_id = 'profile-pictures');
   ```

## Frontend Deployment

### 1. Environment Configuration

1. **Production Environment File**
   ```bash
   cd EveBank/evebank
   cp .env.example .env.production
   ```

2. **Configure Production Variables**
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key
   VITE_APP_NAME=EveBank
   VITE_NODE_ENV=production
   ```

### 2. Build Application

1. **Production Build**
   ```bash
   cd EveBank/evebank
   pnpm install
   pnpm build:prod
   ```

2. **Verify Build**
   ```bash
   # Preview production build locally
   pnpm preview
   ```

### 3. Deployment Options

#### Option A: Vercel Deployment (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy to Vercel**
   ```bash
   cd EveBank/evebank
   vercel --prod
   ```

3. **Set Environment Variables in Vercel**
   - Go to Vercel dashboard
   - Select your project
   - Settings → Environment Variables
   - Add all production environment variables

4. **Custom Domain (Optional)**
   - Settings → Domains
   - Add your custom domain
   - Configure DNS records

#### Option B: Netlify Deployment

1. **Build and Deploy**
   ```bash
   # Build
   cd EveBank/evebank
   pnpm build:prod
   
   # Deploy via Netlify CLI
   npm install -g netlify-cli
   netlify deploy --prod --dir=dist
   ```

2. **Environment Variables**
   - Go to Netlify dashboard
   - Site settings → Environment variables
   - Add production environment variables

#### Option C: Traditional VPS Deployment

1. **Server Setup**
   ```bash
   # Install Node.js and Nginx
   sudo apt update
   sudo apt install nodejs npm nginx
   
   # Install PNPM
   npm install -g pnpm
   ```

2. **Deploy Application**
   ```bash
   # Clone repository
   git clone https://github.com/your-username/EveBank.git
   cd EveBank/evebank
   
   # Install and build
   pnpm install
   pnpm build:prod
   ```

3. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           root /path/to/EveBank/evebank/dist;
           index index.html;
           try_files $uri $uri/ /index.html;
       }
   }
   ```

## SSL and Security

### 1. HTTPS Configuration

**For Vercel/Netlify**: SSL is automatic

**For VPS Deployment**:
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com
```

### 2. Security Headers

**Add to Nginx configuration**:
```nginx
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
add_header Referrer-Policy strict-origin-when-cross-origin;
```

## Database Configuration

### 1. Production Database Settings

1. **Connection Pooling**
   - Enable in Supabase dashboard
   - Database → Settings → Connection Pooling
   - Use Session mode for better performance

2. **Backup Configuration**
   - Enable daily backups
   - Set retention period
   - Configure backup notifications

### 2. Performance Optimization

1. **Database Indexes**
   ```sql
   -- Add indexes for better query performance
   CREATE INDEX idx_transactions_account_id ON transactions(account_id);
   CREATE INDEX idx_accounts_user_id ON accounts(user_id);
   CREATE INDEX idx_notifications_user_id ON notifications(user_id);
   ```

2. **Query Optimization**
   - Monitor slow queries in Supabase dashboard
   - Add appropriate indexes
   - Use query performance insights

## Monitoring and Maintenance

### 1. Application Monitoring

1. **Supabase Analytics**
   - Monitor API usage
   - Track database performance
   - Set up alerts for issues

2. **Frontend Monitoring**
   ```javascript
   // Add error tracking (example with Sentry)
   import * as Sentry from "@sentry/react";
   
   Sentry.init({
     dsn: process.env.VITE_SENTRY_DSN,
     environment: process.env.VITE_NODE_ENV,
   });
   ```

### 2. Backup Strategy

1. **Database Backups**
   - Automated daily backups via Supabase
   - Weekly full backups
   - Monthly archive backups

2. **Code Backups**
   - Git repository (primary)
   - Automated deployments from main branch
   - Tagged releases for rollback capability

## Scaling Considerations

### 1. Database Scaling

1. **Vertical Scaling**
   - Upgrade Supabase plan as needed
   - Monitor CPU and memory usage
   - Scale compute resources

2. **Horizontal Scaling**
   - Use read replicas for read-heavy operations
   - Implement database sharding if needed
   - Consider caching layers

### 2. Frontend Scaling

1. **CDN Configuration**
   - Enable CDN on hosting platform
   - Configure appropriate cache headers
   - Optimize asset delivery

2. **Performance Optimization**
   - Code splitting for large applications
   - Lazy loading of components
   - Asset optimization and compression

## Troubleshooting

### Common Deployment Issues

1. **Environment Variables**
   ```bash
   # Verify environment variables are loaded
   echo $VITE_SUPABASE_URL
   
   # Check build-time variables
   grep -r "VITE_" dist/
   ```

2. **Database Connection**
   ```bash
   # Test database connection
   npx supabase db ping
   
   # Check database status
   npx supabase status
   ```

3. **Edge Functions**
   ```bash
   # Check function logs
   npx supabase functions logs --function-name register-user
   
   # Test function locally
   npx supabase functions serve
   ```

### Performance Issues

1. **Slow Database Queries**
   - Check query execution plans
   - Add missing indexes
   - Optimize complex queries

2. **Frontend Performance**
   - Use browser dev tools
   - Analyze bundle size
   - Implement code splitting

## Rollback Procedures

### 1. Frontend Rollback

```bash
# Vercel rollback
vercel rollback

# Manual rollback
git checkout previous-stable-tag
pnpm build:prod
# Deploy using your preferred method
```

### 2. Database Rollback

```bash
# Revert migration
npx supabase db reset --db-url your-db-url

# Apply specific migration version
npx supabase db push --db-url your-db-url --migration-version 20240101000000
```

## Security Checklist

- [ ] HTTPS enabled and enforced
- [ ] Environment variables secured
- [ ] Row Level Security enabled
- [ ] Input validation implemented
- [ ] SQL injection protection
- [ ] XSS protection headers
- [ ] Regular security audits
- [ ] Dependency vulnerability scanning
- [ ] Secure backup storage
- [ ] Access logs monitoring

---

**Deployment Complete!** Your EveBank application should now be running in production with all security measures in place.