import React, { lazy, Suspense } from 'react';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { trackOrderClick } from '@/lib/track-order-click';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';

const IndexPage = lazy(() => import('./pages/Index'));
const SobrePage = lazy(() => import('./pages/Sobre'));
const ContatoPage = lazy(() => import('./pages/Contato'));
const DeliveryPage = lazy(() => import('./pages/Delivery'));
const NotFoundPage = lazy(() => import('./pages/NotFound'));
const PoliticaPrivacidadePage = lazy(
  () => import('./pages/PoliticaPrivacidade'),
);
const TermosServicoPage = lazy(() => import('./pages/TermosServico'));

const PainelPage = lazy(() => import('./pages/painel/Painel'));

const queryClient = new QueryClient();

const Loading = () => (
  <div className="flex justify-center items-center h-screen">Carregando...</div>
);

const SiteLayout = () => (
  <div className="flex flex-col min-h-screen" onClickCapture={trackOrderClick}>
    <Navbar />
    <main className="flex-grow">
      <Suspense fallback={<Loading />}>
        <Outlet />
      </Suspense>
    </main>
    <Footer />
    <FloatingWhatsApp />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route
            path="/painel"
            element={
              <Suspense fallback={<Loading />}>
                <PainelPage />
              </Suspense>
            }
          />
          <Route element={<SiteLayout />}>
            <Route path="/" element={<IndexPage />} />
            <Route path="/sobre" element={<SobrePage />} />
            <Route path="/contato" element={<ContatoPage />} />
            <Route path="/delivery" element={<DeliveryPage />} />
            <Route
              path="/politica-privacidade"
              element={<PoliticaPrivacidadePage />}
            />
            <Route path="/termos-servico" element={<TermosServicoPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
