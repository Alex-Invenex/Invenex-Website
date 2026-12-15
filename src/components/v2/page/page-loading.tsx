/*
 * Shown while a server-rendered inner page loads (most read the visitor's
 * currency). A quiet white placeholder in the redesign's shapes: an eyebrow,
 * two headline bars and a soft block. No spinner.
 */
export function PageLoading() {
  return (
    <div className="v2 v2-page" role="status" aria-busy="true" aria-label="Loading page">
      <section className="ihead">
        <div className="wrap pg-skel">
          <i style={{ width: 90, height: 14 }} />
          <i style={{ width: 'min(760px,90%)', height: 'clamp(50px,7vw,120px)' }} />
          <i style={{ width: 'min(520px,70%)', height: 'clamp(50px,7vw,120px)' }} />
        </div>
      </section>
      <section className="blk">
        <div className="wrap pg-skel">
          <i style={{ height: 'clamp(260px,34vw,520px)', borderRadius: 28 }} />
        </div>
      </section>
    </div>
  )
}
