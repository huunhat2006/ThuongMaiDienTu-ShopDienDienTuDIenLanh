import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.jsx';
import { store } from './store/index.js';
import { logout } from './store/authSlice.js';
import { clearCartLocal } from './store/cartSlice.js';
import { setUnauthorizedHandler } from './api/axiosClient.js';
import './index.css';

setUnauthorizedHandler(() => {
  store.dispatch(logout());
  store.dispatch(clearCartLocal());
  if (window.location.pathname !== '/login') {
    window.location.assign('/login');
  }
});

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
