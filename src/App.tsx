import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { Login } from '@/pages/auth/Login';
import { Dashboard } from '@/pages/dashboard/Dashboard';
import { UsersList } from '@/pages/users/UsersList';
import { UserDetail } from '@/pages/users/UserDetail';
import { ProductsList } from '@/pages/products/ProductsList';
import { ProductForm } from '@/pages/products/ProductForm';
import { OrdersList } from '@/pages/orders/OrdersList';
import { OrderDetail } from '@/pages/orders/OrderDetail';
import { CategoriesList } from '@/pages/categories/CategoriesList';
import { Settings } from '@/pages/settings/Settings';
import { ROUTES } from '@/constants/routes';
import { useAppDispatch } from '@/store';
import { setUser, logout, setLoading } from '@/store/slices/authSlice';
import { getAccessToken, isAuthenticated, decodeToken } from '@/utils/auth.utils';
import { authApi } from '@/api/auth.api';

const AppInit = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const init = async () => {
      const token = getAccessToken();
      if (!token || !isAuthenticated()) {
        dispatch(logout());
        return;
      }
      try {
        const response = await authApi.getMe();
        dispatch(setUser(response.data));
      } catch {
        // Token might be valid structurally — try to hydrate from it
        const payload = decodeToken(token);
        if (payload) {
          dispatch(setLoading(false));
        } else {
          dispatch(logout());
        }
      }
    };
    init();
  }, [dispatch]);

  return null;
};

const App = () => {
  return (
    <>
      <AppInit />
      <Routes>
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path={ROUTES.USERS.LIST} element={<UsersList />} />
          <Route path={ROUTES.USERS.DETAIL} element={<UserDetail />} />
          <Route path={ROUTES.PRODUCTS.LIST} element={<ProductsList />} />
          <Route path={ROUTES.PRODUCTS.CREATE} element={<ProductForm />} />
          <Route path={ROUTES.PRODUCTS.EDIT} element={<ProductForm />} />
          <Route path={ROUTES.ORDERS.LIST} element={<OrdersList />} />
          <Route path={ROUTES.ORDERS.DETAIL} element={<OrderDetail />} />
          <Route path={ROUTES.CATEGORIES.LIST} element={<CategoriesList />} />
          <Route path={ROUTES.SETTINGS} element={<Settings />} />
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
      </Routes>
    </>
  );
};

export default App;
