import { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { storefrontApi } from '../../api/storefrontApi.js';
import { useToast } from '../common/ToastProvider.jsx';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import { fetchCart } from '../../store/cartSlice.js';

export default function MainLayout() {
  const { showToast } = useToast();
  const [catalog, setCatalog] = useState({ categories: [], brands: [] });
  useEffect(() => {
    let active = true;
    Promise.all([storefrontApi.getCategories(), storefrontApi.getBrands()])
      .then(([categories, brands]) => { if (active) setCatalog({ categories, brands }); })
      .catch(err => { if (active) showToast(err.message, 'error'); });
    return () => { active = false; };
  }, [showToast]);

  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [isAuthenticated, dispatch]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F5F5]">
      <Header />
      <main className="flex-1 w-full">
        <Outlet context={catalog} />
      </main>
      <Footer categories={catalog.categories} />
    </div>
  );
}
