import { Routes, Route } from 'react-router';
import { AppLayout } from '@/app/layouts';
import { InventoryPage } from '@/pages/inventory';

export const AppRoutes = () => {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<InventoryPage />} />
        <Route path="/inventory" element={<InventoryPage />} />
      </Route>
    </Routes>
  );
};
