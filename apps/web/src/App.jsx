import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider } from "./contexts/AuthContext";
import { VoyageraNavbar } from "./components/VoyageraNavbar";
import { VoyageraFooter } from "./components/VoyageraFooter";
import { VoyageraChatbot } from "./components/VoyageraChatbot";
import { Toaster } from "./components/ui/toaster";
import { useScrollToTop } from "./hooks/use-scroll-to-top";
// Pages
import Index from "./pages/Index";
import Destinations from "./pages/Destinations";
import About from "./pages/About";
import Accommodation from "./pages/Accommodation";
import Flights from "./pages/Flights";
import Guides from "./pages/Guides";
import BookGuide from "./pages/BookGuide";
import Location from "./pages/Location";
import AIRecommendations from "./pages/AIRecommendations";
import Profile from "./pages/Profile";
import BookingHistory from "./pages/BookingHistory";
import TravelBrochures from "./pages/TravelBrochures";
import VirtualTours from "./pages/VirtualTours";
import ExpertTips from "./pages/ExpertTips";
import TravelFAQ from "./pages/TravelFAQ";
import InteractiveMaps from "./pages/InteractiveMaps";
import RoutePlanning from "./pages/RoutePlanning";
import GlobalInsights from "./pages/GlobalInsights";
import SignIn from "./pages/SignIn";
import ForgotPassword from "./pages/ForgotPassword";
import SignUp from "./pages/SignUp";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Cookies from "./pages/Cookies";
import HelpCenter from "./pages/HelpCenter";
import TravelInsurance from "./pages/TravelInsurance";
import SafetyGuidelines from "./pages/SafetyGuidelines";
import NotFound from "./pages/NotFound";
function ScrollToTopWrapper() {
    useScrollToTop();
    return null;
}
function App() {
    return (<ThemeProvider defaultTheme="dark" storageKey="voyagera-theme">
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTopWrapper />
          <div className="min-h-screen flex flex-col parallax-bg">
            <VoyageraNavbar />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<Index />}/>
                <Route path="/destinations" element={<Destinations />}/>
                <Route path="/about" element={<About />}/>
                <Route path="/signin" element={<SignIn />}/>
                <Route path="/forgot-password" element={<ForgotPassword />}/>
                <Route path="/signup" element={<SignUp />}/>
                <Route path="/accommodation" element={<Accommodation />}/>
                <Route path="/flights" element={<Flights />}/>
                <Route path="/guides" element={<Guides />}/>
                <Route path="/book-guide" element={<BookGuide />}/>
                <Route path="/book" element={<BookGuide />}/>
                <Route path="/guides/ai/activate" element={<BookGuide />}/>
                <Route path="/location" element={<Location />}/>
                <Route path="/ai-recommendations" element={<AIRecommendations />}/>
                <Route path="/profile" element={<Profile />}/>
                <Route path="/booking-history" element={<BookingHistory />}/><Route path="/booking-status" element={<BookingHistory />}/>
                <Route path="/brochures" element={<TravelBrochures />}/>
                <Route path="/virtual-tours" element={<VirtualTours />}/>
                <Route path="/expert-tips" element={<ExpertTips />}/>
                <Route path="/faq" element={<TravelFAQ />}/>
                <Route path="/maps" element={<InteractiveMaps />}/>
                <Route path="/route-planning" element={<RoutePlanning />}/>
                <Route path="/global-insights" element={<GlobalInsights />}/>
                <Route path="/privacy" element={<Privacy />}/>
                <Route path="/terms" element={<Terms />}/>
                <Route path="/cookies" element={<Cookies />}/>
                <Route path="/help-center" element={<HelpCenter />}/>
                <Route path="/travel-insurance" element={<TravelInsurance />}/>
                <Route path="/safety-guidelines" element={<SafetyGuidelines />}/>
                <Route path="*" element={<NotFound />}/>
              </Routes>
            </main>
            <VoyageraFooter />
            <VoyageraChatbot />
            <Toaster />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>);
}
export default App;
