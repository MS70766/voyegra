# Voyagera UI Kit - Complete Setup Guide

## 🚀 Quick Start (5 minutes)

### Step 1: Extract Files
```bash
unzip voyagera-ui-kit.zip
cd voyagera-ui-kit
```

### Step 2: Install Dependencies
Choose your package manager:

**Using pnpm (Recommended):**
```bash
pnpm install
```

**Using npm:**
```bash
npm install
```

**Using yarn:**
```bash
yarn install
```

### Step 3: Start Development Server
```bash
pnpm dev
# or
npm run dev
```

The app will open at `http://localhost:5173`

### Step 4: Start Building!
All pages and components are ready to customize. See [Customization](#customization) section below.

---

## 📋 System Requirements

- **Node.js:** 18.0 or higher
- **npm/pnpm:** Latest version
- **Browser:** Modern browser with ES6+ support
- **Disk Space:** ~500MB (including node_modules)

### Verify Installation
```bash
node --version    # Should be v18.0.0 or higher
npm --version     # Should be v8.0.0 or higher
pnpm --version    # Should be v8.0.0 or higher (if using pnpm)
```

---

## 📂 Project Structure

```
voyagera/
├── client/
│   ├── pages/              # Page components (routes)
│   ├── components/         # Reusable components
│   │   └── ui/            # Base UI component library (50+ components)
│   ├── hooks/             # Custom React hooks
│   ├── contexts/          # React Context (authentication, theme)
│   ├── lib/               # Utility functions
│   ├── App.tsx            # Main app component & routes
│   ├── main.tsx           # Entry point
│   └── global.css         # Global styles & theme
├── public/                # Static assets (images, fonts)
├── server/                # Optional Express backend
├── docs/                  # Documentation files
├── package.json           # Dependencies & scripts
├── tailwind.config.ts     # TailwindCSS configuration
├── tsconfig.json          # TypeScript configuration
├── vite.config.ts         # Vite build configuration
├── README.md              # Project overview
├── LICENSE                # License information
└── CREDITS                # Attribution & sources
```

---

## ⚙️ Available Commands

### Development
```bash
pnpm dev              # Start development server with hot reload
```

### Building
```bash
pnpm build            # Build for production (client + server)
pnpm build:client     # Build client only
pnpm build:server     # Build server only
pnpm preview          # Preview production build locally
```

### Testing & Quality
```bash
pnpm test             # Run unit tests
pnpm typecheck        # Check TypeScript types
pnpm format.fix       # Format code with Prettier
```

### Production
```bash
pnpm start            # Start production server
```

---

## 🎨 Customization Guide

### 1. Change Colors & Theme

Edit `client/global.css` and `tailwind.config.ts`:

**Global CSS (client/global.css):**
```css
:root {
  --sapphire: 59 130 246;      /* Blue */
  --sapphire-light: 96 165 250;
  --sapphire-dark: 29 78 216;
  
  --emerald: 16 185 129;       /* Green */
  --emerald-light: 52 211 153;
  --emerald-dark: 4 120 87;
}
```

**TailwindCSS (tailwind.config.ts):**
```typescript
extend: {
  colors: {
    sapphire: {
      DEFAULT: '#3B82F6',
      light: '#60A5FA',
      dark: '#1D4ED8',
    },
    emerald: {
      DEFAULT: '#10B981',
      light: '#34D399',
      dark: '#047857',
    }
  }
}
```

### 2. Update Branding

**App Name:**
- Update in `client/components/VoyageraNavbar.tsx`
- Update in `client/components/VoyageraFooter.tsx`
- Update in `package.json` and `README.md`

**Logo:**
- Replace the logo component in `client/components/VoyageraNavbar.tsx`
- Add your logo SVG or image to `public/` folder

**Demo Disclaimer:**
- Edit `client/components/DemoDisclaimer.tsx` to customize or disable

### 3. Customize Fonts

**Using Google Fonts:**

1. Add to `client/index.html`:
```html
<link href="https://fonts.googleapis.com/css2?family=Your+Font:wght@400;600;700&display=swap" rel="stylesheet">
```

2. Update `client/global.css`:
```css
body {
  font-family: 'Your Font', sans-serif;
}
```

### 4. Add New Pages

1. Create page file in `client/pages/MyPage.tsx`:
```typescript
export default function MyPage() {
  return (
    <div className="container mx-auto p-6">
      <h1>My Page</h1>
    </div>
  )
}
```

2. Add route in `client/App.tsx`:
```typescript
import MyPage from "./pages/MyPage"

<Routes>
  <Route path="/my-page" element={<MyPage />} />
</Routes>
```

3. Add navigation link in `client/components/VoyageraNavbar.tsx`

### 5. Modify Existing Components

All UI components are in `client/components/ui/`. Example modifications:

**Change Button Style:**
Edit `client/components/ui/button.tsx`

**Modify Card Component:**
Edit `client/components/ui/card.tsx`

**Update Form Fields:**
Edit `client/components/ui/input.tsx`, `client/components/ui/select.tsx`

### 6. Update Content

**Home Page Content:**
Edit `client/pages/Index.tsx` and its components

**Footer Links & Info:**
Edit `client/components/VoyageraFooter.tsx`

**Navigation Links:**
Edit `client/components/VoyageraNavbar.tsx`

---

## 🔧 Environment Variables

Create a `.env.local` file in the root directory:

```bash
# Optional: Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Optional: API Configuration
VITE_API_BASE_URL=http://localhost:3000

# Node environment
NODE_ENV=development
```

⚠️ **Security:** Never commit `.env.local` or any file containing secrets.

---

## 📦 Adding Dependencies

Add new packages with:
```bash
pnpm add package-name
# or
npm install package-name
```

Add dev dependencies:
```bash
pnpm add -D package-name
# or
npm install --save-dev package-name
```

---

## 🔌 Integrating Real Services

### Payment Processing (Stripe)

1. Install Stripe:
```bash
pnpm add @stripe/react-stripe-js @stripe/js
```

2. Add keys to `.env.local`:
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...
VITE_STRIPE_SECRET_KEY=sk_test_...
```

3. Use in components:
```typescript
import { loadStripe } from '@stripe/js'

const stripe = await loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY)
```

### Backend (Supabase/Database)

1. Set up Supabase account
2. Add credentials to `.env.local`
3. Replace mock data with actual API calls
4. Implement real authentication

Example:
```typescript
import { supabase } from '@/lib/supabase'

// Fetch real data
const { data, error } = await supabase
  .from('hotels')
  .select('*')
```

### Authentication

Current demo uses mock auth in `client/contexts/AuthContext.tsx`. Replace with real provider:

Options:
- Supabase Auth
- Firebase Auth
- Auth0
- NextAuth.js

---

## 🧪 Testing

### Run Tests
```bash
pnpm test
```

### Add New Tests

Create test files alongside components:
```
component.tsx
component.test.tsx
```

Example test:
```typescript
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import MyComponent from './MyComponent'

describe('MyComponent', () => {
  it('renders correctly', () => {
    render(<MyComponent />)
    expect(screen.getByText(/hello/i)).toBeInTheDocument()
  })
})
```

---

## 🚀 Deploying

### Netlify (Recommended)

1. Push code to Git repository
2. Connect repository to Netlify
3. Build settings:
   - Build command: `pnpm build`
   - Publish directory: `dist/spa`

### Vercel

1. Push code to Git repository
2. Import project in Vercel dashboard
3. Auto-detected settings work out of the box

### Self-Hosted

```bash
# Build
pnpm build

# Start server
pnpm start

# Server runs on http://localhost:3000
```

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5173
# macOS/Linux:
lsof -ti:5173 | xargs kill -9

# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

### Dependencies Won't Install
```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Build Fails
```bash
# Check TypeScript errors
pnpm typecheck

# Fix formatting
pnpm format.fix

# Clean build
rm -rf dist
pnpm build
```

### Hot Reload Not Working
```bash
# Restart dev server
pnpm dev

# If still not working, clear Vite cache
rm -rf dist node_modules/.vite
pnpm dev
```

### Memory Issues During Build
```bash
# Increase Node memory
NODE_OPTIONS=--max-old-space-size=4096 pnpm build
```

---

## 📱 Testing Responsiveness

### Browser DevTools
- Open DevTools (F12 or Cmd+Option+I)
- Click responsive design mode (Cmd+Shift+M)
- Test on different screen sizes

### Common Breakpoints
```
Mobile:  < 640px
Tablet:  640px - 1024px
Desktop: > 1024px
```

### TailwindCSS Breakpoints in Code
```typescript
// Mobile-first approach
<div className="
  w-full              // Default (mobile)
  sm:w-1/2            // 640px+
  md:w-1/3            // 768px+
  lg:w-1/4            // 1024px+
  xl:w-1/5            // 1280px+
">
```

---

## ♿ Accessibility Checklist

- [ ] Proper heading hierarchy (h1, h2, h3...)
- [ ] Alt text on all images
- [ ] Color contrast ratios meet WCAG AA
- [ ] Keyboard navigation works
- [ ] Forms have proper labels
- [ ] Links describe their purpose
- [ ] ARIA labels where needed
- [ ] Skip navigation links (if needed)

Test with:
- Tab key navigation
- Screen reader (VoiceOver, NVDA)
- Color contrast tools
- Lighthouse audit (DevTools)

---

## 📚 Learning Resources

- [React Documentation](https://react.dev)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [React Router Guide](https://reactrouter.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Radix UI Components](https://www.radix-ui.com)
- [Lucide Icons](https://lucide.dev)

---

## 🤝 Support

If you encounter issues:

1. Check the README.md for overview
2. Review inline code comments
3. Check component examples
4. Review TypeScript types for API documentation
5. Search existing issues in documentation

---

## ✅ Pre-Launch Checklist

Before going live:

- [ ] All pages tested and working
- [ ] Responsive on mobile, tablet, desktop
- [ ] No console errors in production build
- [ ] All links working correctly
- [ ] Performance optimized (Lighthouse >90)
- [ ] Accessibility tested (WCAG AA)
- [ ] SEO optimized (meta tags, titles)
- [ ] Custom domain set up
- [ ] SSL certificate enabled
- [ ] Analytics configured
- [ ] Backup strategy in place
- [ ] Monitoring set up

---

## 📞 Next Steps

1. **Customize the design** - Change colors, fonts, branding
2. **Update content** - Add your own text, images, data
3. **Add real features** - Integrate actual services
4. **Test thoroughly** - Across browsers and devices
5. **Deploy** - Use Netlify, Vercel, or self-host
6. **Monitor** - Set up analytics and error tracking

---

**Happy building! 🎉**

For more information, see README.md, CREDITS, and LICENSE files.
