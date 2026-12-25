import { Link } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'

export default function NotFound() {
  useSeo('Page Not Found', 'The page you were looking for does not exist.', true)
  return (
    <div className="container-x py-24 text-center sm:py-32">
      <p className="bg-gradient-to-r from-brand to-green bg-clip-text text-7xl font-extrabold text-transparent">404</p>
      <h1 className="mt-4 !text-3xl">We could not find that page</h1>
      <p className="mx-auto mt-3 max-w-md">The link may be out of date, or the product may have been renamed.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn btn-primary">Back to Home</Link>
        <Link to="/products" className="btn btn-outline">Browse Products</Link>
      </div>
    </div>
  )
}
