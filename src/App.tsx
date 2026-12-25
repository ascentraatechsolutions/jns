import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import MainLayout from './layouts/MainLayout'
import Home from './pages/Home'
import NotFound from './pages/NotFound'
import LoadError from './pages/LoadError'
import { policies } from './data/policies'
import { RfqProvider } from './hooks/useRFQ'
import { ToastProvider } from './components/common/Toast'

const About = lazy(() => import('./pages/About'))
const Products = lazy(() => import('./pages/Products'))
const ProductDetails = lazy(() => import('./pages/ProductDetails'))
const RFQ = lazy(() => import('./pages/RFQ'))
const RFQConfirmation = lazy(() => import('./pages/RFQConfirmation'))
const Careers = lazy(() => import('./pages/Careers'))
const Contact = lazy(() => import('./pages/Contact'))
const PolicyPage = lazy(() => import('./pages/PolicyPage'))

const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      {
        // Catches a page that fails to load, keeping the header and footer in place.
        errorElement: <LoadError />,
        children: [
          { path: '/', element: <Home /> },
          { path: '/about', element: <About /> },
          { path: '/products', element: <Products /> },
          { path: '/products/:slug', element: <ProductDetails /> },
          { path: '/rfq', element: <RFQ /> },
          { path: '/rfq/confirmation', element: <RFQConfirmation /> },
          { path: '/careers', element: <Careers /> },
          { path: '/contact', element: <Contact /> },
          { path: '/privacy-policy', element: <PolicyPage key="privacy" policy={policies.privacy} /> },
          { path: '/terms-and-conditions', element: <PolicyPage key="terms" policy={policies.terms} /> },
          { path: '/refund-policy', element: <PolicyPage key="refund" policy={policies.refund} /> },
          { path: '/shipping-policy', element: <PolicyPage key="shipping" policy={policies.shipping} /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
])

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <RfqProvider>
          <RouterProvider router={router} />
        </RfqProvider>
      </ToastProvider>
    </MotionConfig>
  )
}
