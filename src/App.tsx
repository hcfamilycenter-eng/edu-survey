import SurveyPage from './survey/SurveyPage';
import AdminPage from './admin/AdminPage';

// 주소가 /admin 으로 시작하면 관리 화면, 아니면 설문 화면
export default function App() {
  const isAdmin = window.location.pathname.startsWith('/admin');
  return isAdmin ? <AdminPage /> : <SurveyPage />;
}
