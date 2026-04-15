import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/contexts/AuthContext";
import ScrollToTop from "@/components/ScrollToTop";
import Index from "./pages/Index";
import CategoryPage from "./pages/CategoryPage";
import YouthCoursesPage from "./pages/YouthCoursesPage";
import EmploymentPage from "./pages/EmploymentPage";
import SocialHelpPage from "./pages/SocialHelpPage";
import HelpRequestPage from "./pages/HelpRequestPage";
import QueuePage from "./pages/QueuePage";
import AuthPage from "./pages/AuthPage";
import ProfilePage from "./pages/ProfilePage";
import CourseDetailPage from "./pages/CourseDetailPage";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/AdminLogin";
import AdminLayout from "./pages/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminQueues from "./pages/admin/AdminQueues";
import AdminServices from "./pages/admin/AdminServices";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminJobs from "./pages/admin/AdminJobs";
import AdminSocialHelp from "./pages/admin/AdminSocialHelp";
import AdminHelpRequests from "./pages/admin/AdminHelpRequests";

const queryClient = new QueryClient();

const App = () => (
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/category/:categoryId" element={<CategoryPage />} />
              <Route path="/yoshlar-kurslari" element={<YouthCoursesPage />} />
              <Route path="/kurs/:courseId" element={<CourseDetailPage />} />
              <Route path="/bandlik" element={<EmploymentPage />} />
              <Route path="/ijtimoiy-yordam" element={<SocialHelpPage />} />
              <Route path="/murojaat" element={<HelpRequestPage />} />
              <Route path="/navbat" element={<QueuePage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="queues" element={<AdminQueues />} />
                <Route path="services" element={<AdminServices />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="announcements" element={<AdminAnnouncements />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="social-help" element={<AdminSocialHelp />} />
                <Route path="help-requests" element={<AdminHelpRequests />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </ThemeProvider>
);

export default App;
