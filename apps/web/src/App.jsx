import { lazy, Suspense } from "react";
import { AppPreloader, Preloader3D } from "./components/Preloader3D";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider } from "./contexts/AuthContext";
import { VoyageraNavbar } from "./components/VoyageraNavbar";
import { VoyageraFooter } from "./components/VoyageraFooter";
import { VoyageraChatbot } from "./components/VoyageraChatbot";
import { Toaster } from "./components/ui/toaster";
import { useScrollToTop } from "./hooks/use-scroll-to-top";
import Index from "./pages/Index";

const Destinations = lazy(() => import("./pages/Destinations"));
const About = lazy(() => import("./pages/About"));
const Accommodation = lazy(() => import("./pages/Accommodation"));
const Flights = lazy(() => import("./pages/Flights"));
const Guides = lazy(() => import("./pages/Guides"));
const BookGuide = lazy(() => import("./pages/BookGuide"));
const Location = lazy(() => import("./pages/Location"));
const AIRecommendations = lazy(() => import("./pages/AIRecommendations"));
const Profile = lazy(() => import("./pages/Profile"));
const BookingHistory = lazy(() => import("./pages/BookingHistory"));
const TravelBrochures = lazy(() => import("./pages/TravelBrochures"));
const VirtualTours = lazy(() => import("./pages/VirtualTours"));
const ExpertTips = lazy(() => import("./pages/ExpertTips"));
const TravelFAQ = lazy(() => import("./pages/TravelFAQ"));
const InteractiveMaps = lazy(() => import("./pages/InteractiveMaps"));
const RoutePlanning = lazy(() => import("./pages/RoutePlanning"));
const GlobalInsights = lazy(() => import("./pages/GlobalInsights"));
const SignIn = lazy(() => import("./pages/SignIn"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const SignUp = lazy(() => import("./pages/SignUp"));
const Privacy = lazy(() => import("./pages/Privacy"));
const Terms = lazy(() => import("./pages/Terms"));
const Cookies = lazy(() => import("./pages/Cookies"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const TravelInsurance = lazy(() => import("./pages/TravelInsurance"));
const SafetyGuidelines = lazy(() => import("./pages/SafetyGuidelines"));
const NotFound = lazy(() => import("./pages/NotFound"));

function RouteErrorBoundary({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

function ScrollToTopWrapper() {
  useScrollToTop();
  return null;
}

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center pt-20" role="status" aria-label="Loading page">
      <div className="h-9 w-9 rounded-full border-2 border-sapphire/30 border-t-emerald animate-spin" />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
    <ThemeProvider defaultTheme="dark" storageKey="voyagera-theme">
      <AppPreloader />
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTopWrapper />
          <div className="min-h-screen flex flex-col parallax-bg">
            <VoyageraNavbar />
            <main className="flex-1">
              <RouteErrorBoundary>
              <Suspense fallback={<Preloader3D compact message="Loading page..." />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/destinations" element={<Destinations />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/signin" element={<SignIn />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/signup" element={<SignUp />} />
                  <Route path="/accommodation" element={<Accommodation />} />
                  <Route path="/flights" element={<Flights />} />
                  <Route path="/guides" element={<Guides />} />
                  <Route path="/book-guide" element={<BookGuide />} />
                  <Route path="/book" element={<BookGuide />} />
                  <Route path="/guides/ai/activate" element={<BookGuide />} />
                  <Route path="/location" element={<Location />} />
                  <Route path="/ai-recommendations" element={<AIRecommendations />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/booking-history" element={<BookingHistory />} />
                  <Route path="/booking-status" element={<BookingHistory />} />
                  <Route path="/brochures" element={<TravelBrochures />} />
                  <Route path="/virtual-tours" element={<VirtualTours />} />
                  <Route path="/expert-tips" element={<ExpertTips />} />
                  <Route path="/faq" element={<TravelFAQ />} />
                  <Route path="/maps" element={<InteractiveMaps />} />
                  <Route path="/route-planning" element={<RoutePlanning />} />
                  <Route path="/global-insights" element={<GlobalInsights />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/cookies" element={<Cookies />} />
                  <Route path="/help-center" element={<HelpCenter />} />
                  <Route path="/travel-insurance" element={<TravelInsurance />} />
                  <Route path="/safety-guidelines" element={<SafetyGuidelines />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              </RouteErrorBoundary>
            </main>
            <VoyageraFooter />
            <VoyageraChatbot />
            <Toaster />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;