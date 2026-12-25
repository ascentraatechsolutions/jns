import { CircleCheck } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'
import Steps from '../components/rfq/Steps'

interface Summary {
  name: string
  items: { name: string; quantity: string; unit: string }[]
  requirements: string
}

export default function RFQConfirmation() {
  useSeo('Enquiry Confirmation', 'Demonstration confirmation of a quotation request.', true)
  const state = useLocation().state as Summary | null
  if (!state) return <Navigate to="/rfq" replace />
  return (
    <div className="container-x max-w-3xl py-12 sm:py-16">
      <div className="mb-6 flex justify-center"><Steps current={2} /></div>
      <div className="card border-t-4 !border-t-green p-6 text-center sm:p-10">
        <CircleCheck className="count-pop mx-auto size-16 text-green-dark" strokeWidth={1.4} aria-hidden />
        <h1 className="mt-4 !text-3xl [overflow-wrap:anywhere]">Thank you, {state.name}</h1>
        <p className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-900">Frontend demonstration: this enquiry was simulated. Nothing was sent to JNS Organics.</p>
        <div className="mt-8 text-left">
          {state.items.length > 0 && (
            <>
              <h2 className="mb-2 !text-lg">Requested products</h2>
              <ul className="divide-y divide-line rounded-xl border border-line">
                {state.items.map((i) => (
                  <li key={i.name} className="flex justify-between gap-4 px-4 py-3 text-sm font-semibold">
                    <span className="text-navy [overflow-wrap:anywhere]">{i.name}</span>
                    <span className="shrink-0">{i.quantity ? `${i.quantity} ${i.unit}` : 'Quantity not given'}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {state.requirements && (<><h2 className="mt-6 mb-2 !text-lg">Your requirement</h2><p className="whitespace-pre-line [overflow-wrap:anywhere]">{state.requirements}</p></>)}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/products" className="btn btn-primary">Continue browsing</Link>
          <Link to="/" className="btn btn-outline">Back to Home</Link>
        </div>
      </div>
    </div>
  )
}
