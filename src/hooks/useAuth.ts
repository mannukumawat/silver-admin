import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/store';
import { login, logout } from '@/store/slices/authSlice';
import { setTokens, clearTokens } from '@/utils/auth.utils';
import { authApi } from '@/api/auth.api';
import { ROUTES } from '@/constants/routes';
import toast from 'react-hot-toast';

export const useAuth = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const response = await authApi.login({ email, password });
      const { user: userData, accessToken, refreshToken } = response.data;
      setTokens(accessToken, refreshToken);
      dispatch(login({ user: userData, accessToken, refreshToken }));
      navigate(ROUTES.DASHBOARD);
      toast.success(`Welcome back, ${userData.name}!`);
    },
    [dispatch, navigate],
  );

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // silent
    } finally {
      clearTokens();
      dispatch(logout());
      navigate(ROUTES.LOGIN);
    }
  }, [dispatch, navigate]);

  return { user, isAuthenticated, isLoading, signIn, signOut };
};
