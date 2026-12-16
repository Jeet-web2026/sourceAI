import { RouterProvider } from 'react-router'
import './App.css'
import { router } from './app/router'
import { useDispatch } from 'react-redux'
import { useEffect } from 'react'
import { authService } from './services/auth/auth'
import { setUser } from './store/auth/authSlice'

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    authService.restoreSession().then((user) => dispatch(setUser(user)));
  }, [dispatch]);
  return <RouterProvider router={router} />;
}
