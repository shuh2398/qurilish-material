import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth';
import { AdminProvider } from './admin';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Profile } from './pages/Profile';
import { AdminLogin } from './pages/AdminLogin';
import { AdminMembers } from './pages/AdminMembers';
import { AdminMeetings } from './pages/AdminMeetings';
import { Meetings } from './pages/Meetings';
import { MeetingDetails } from './pages/MeetingDetails';
import { Issues } from './pages/Issues';
import { AdminIssues } from './pages/AdminIssues';
import { Dues } from './pages/Dues';
import { AdminDues } from './pages/AdminDues';
import { Certifications } from './pages/Certifications';
import { AdminCertifications } from './pages/AdminCertifications';
import { Procurements } from './pages/Procurements';
import { ProcurementDetail } from './pages/ProcurementDetail';
import { AdminProcurement } from './pages/AdminProcurement';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { AdminProjects } from './pages/AdminProjects';
import { Catalog } from './pages/Catalog';
import { MyProducts } from './pages/MyProducts';
import { AdminMarketing } from './pages/AdminMarketing';
import { ExportOrders } from './pages/Export';
import { Finance } from './pages/Finance';
import { AdminFinance } from './pages/AdminFinance';
import { Trainings } from './pages/Trainings';
import { AdminTrainings } from './pages/AdminTrainings';
import { Layout } from './components/Layout';
import { AdminDashboard } from './pages/AdminDashboard';
import { Services } from './pages/Services';
import { AdminServices } from './pages/AdminServices';

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminProvider>
          <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/meetings" element={<Meetings />} />
            <Route path="/meetings/:id" element={<MeetingDetails />} />
            <Route path="/issues" element={<Issues />} />
            <Route path="/dues" element={<Dues />} />
            <Route path="/certifications" element={<Certifications />} />
            <Route path="/procurement" element={<Procurements />} />
            <Route path="/procurement/:id" element={<ProcurementDetail />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/my-products" element={<MyProducts />} />
            <Route path="/export" element={<ExportOrders />} />
            <Route path="/finance" element={<Finance />} />
            <Route path="/trainings" element={<Trainings />} />
            <Route path="/admin/finance" element={<AdminFinance />} />
            <Route path="/admin/trainings" element={<AdminTrainings />} />
            <Route path="/admin/marketing" element={<AdminMarketing />} />
            <Route path="/services" element={<Services />} />
            <Route path="/admin/services" element={<AdminServices />} />
            <Route path="/admin/issues" element={<AdminIssues />} />
            <Route path="/admin/dues" element={<AdminDues />} />
            <Route path="/admin/certifications" element={<AdminCertifications />} />
            <Route path="/admin/procurement" element={<AdminProcurement />} />
            <Route path="/admin/projects" element={<AdminProjects />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/members" element={<AdminMembers />} />
            <Route path="/admin/meetings" element={<AdminMeetings />} />
          </Routes>
          </Layout>
        </AdminProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
