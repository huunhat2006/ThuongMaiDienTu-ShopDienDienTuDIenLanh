import { BrowserRouter } from 'react-router-dom';
import { ToastProvider } from './components/common/ToastProvider.jsx';
import AppRouter from './routes/AppRouter.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </BrowserRouter>
  );
}
