import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ScrollToTop from "./components/ScrollToTop";
import PrivateRoute from "./components/PrivateRoute";
import HomePage from "./pages/HomePage";
import PostDetailPage from "./pages/PostDetailPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import PrivacyPage from "./pages/PrivacyPage";
import HelpPage from "./pages/HelpPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import MessagesPage from "./pages/MessagesPage";
import AuthorPage from "./pages/AuthorPage";
import BookmarksPage from "./pages/BookmarksPage";
import NotificationsPage from "./pages/NotificationsPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import VerifyBanner from "./components/VerifyBanner";
import NotFoundPage from "./pages/NotFoundPage";
import { t, useLanguage } from "./utils/i18n";

// The text editor is large, and most visitors never open these
const EditorPage = lazy(() => import("./pages/EditorPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const StatsPage = lazy(() => import("./pages/StatsPage"));

const privatePages = () => [
  ["/dashboard", <DashboardPage />],
  ["/write/:id?", <EditorPage />],
  ["/stats", <StatsPage />],
  ["/bookmarks", <BookmarksPage />],
  ["/notifications", <NotificationsPage />],
  ["/profile", <ProfilePage />],
  ["/messages", <MessagesPage />],
  ["/admin", <AdminPage />],
];

function App() {
  useLanguage();
  return (
    <div className="flex flex-col min-h-screen">
      <ScrollToTop />
      <Navbar />
      <VerifyBanner />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/post/:slug" element={<PostDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/author/:id" element={<AuthorPage />} />
          {privatePages().map(([path, page]) => (
            <Route
              key={path}
              path={path}
              element={
                <PrivateRoute>
                  <Suspense fallback={<p className="p-12 text-center text-gray-600">{t("লোড হচ্ছে...", "Loading...")}</p>}>
                    {page}
                  </Suspense>
                </PrivateRoute>
              }
            />
          ))}
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default App;
