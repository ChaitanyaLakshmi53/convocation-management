import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import UploadDocuments from "./pages/UploadDocuments";
import ConvocationRegistration from "./pages/ConvocationRegistration";
import ApplicationStatus from "./pages/ApplicationStatus";
import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ManageStudents from "./pages/ManageStudents";
import DocumentVerification from "./pages/DocumentVerification";
import PaymentManagement from "./pages/PaymentManagement";
import CertificateManagement from "./pages/CertificateManagement";
import NoticeManagement from "./pages/NoticeManagement";
import EventManagement from "./pages/EventManagement";
import Reports from "./pages/Reports";
import ForgotPassword from "./pages/ForgotPassword";
import AssignSeat from "./pages/AssignSeat";
import MySeat from "./pages/MySeat";
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/register" element={<Register />} />

        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={<StudentDashboard />}
        />

        <Route
          path="/upload-documents"
          element={<UploadDocuments />}
        />

        <Route
          path="/convocation-registration"
          element={<ConvocationRegistration />}
        />
        <Route
  path="/application-status"
  element={<ApplicationStatus />}
/>
<Route
  path="/admin-login"
  element={<AdminLogin />}
/>
<Route
  path="/admin-dashboard"
  element={<AdminDashboard />}
/>
<Route
  path="/manage-students"
  element={<ManageStudents />}
/>
<Route
  path="/document-verification"
  element={<DocumentVerification />}
/>
<Route
  path="/admin/payments"
  element={<PaymentManagement />}
/>

<Route
  path="/admin/certificates"
  element={<CertificateManagement />}
/>
<Route
  path="/admin/notices"
  element={<NoticeManagement />}
/>
<Route
  path="/admin/events"
  element={<EventManagement />}
/>
<Route
  path="/admin/Reports"
  element={<Reports />}
/>
<Route
  path="/forgot-password"
  element={<ForgotPassword />}
/>
<Route path="/admin/seating" element={<AssignSeat />} />
<Route path="/admin/MySeat" element={<MySeat />} />
      </Routes>
      
    </BrowserRouter>
  );
}

export default App;