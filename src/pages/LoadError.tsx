/**
 * Shown when a page fails to load, most often because the connection dropped or
 * a newer version of the site was deployed while this one was open.
 */
export default function LoadError() {
  return (
    <div role="alert" className="container-x py-24 text-center sm:py-32">
      <h1 className="!text-3xl">This page didn't load</h1>
      <p className="mx-auto mt-3 max-w-md">Check your connection, then reload. Anything in your RFQ basket is still saved.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload page</button>
        <a href="/" className="btn btn-outline">Back to Home</a>
      </div>
    </div>
  )
}
