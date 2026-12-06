import { Route, Routes } from "react-router-dom";
import AppLayout from "@/components/layout/AppLayout";
import AdminHomePage from "@/pages/admin/AdminHomePage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        {/* หน้าแอดมินทั้งหมดอยู่ใต้ /admin (TODO: กันด้วย role เมื่อมีระบบ login) */}
        <Route path="admin">
          <Route index element={<AdminHomePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
