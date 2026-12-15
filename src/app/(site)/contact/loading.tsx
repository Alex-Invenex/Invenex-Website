/* Shown while /contact renders on the server (it reads the visitor's currency).
   A quiet white placeholder in the redesign's shapes, no spinner. */
export default function ContactLoading() {
  return (
    <div className="v2 v2-page" role="status" aria-busy="true" aria-label="Loading page">
      <section className="ihead">
        <div className="wrap cx-skel">
          <i style={{ width: 90, height: 14 }} />
          <i style={{ width: 'min(760px,90%)', height: 'clamp(50px,7vw,120px)' }} />
          <i style={{ width: 'min(520px,70%)', height: 'clamp(50px,7vw,120px)' }} />
        </div>
      </section>
      <section className="blk">
        <div className="wrap cx-grid">
          <div className="cx-skel">
            <i style={{ height: 56 }} />
            <i style={{ height: 56 }} />
            <i style={{ height: 150 }} />
          </div>
          <div className="cx-skel">
            <i style={{ height: 420, borderRadius: 28 }} />
          </div>
        </div>
      </section>
    </div>
  );
}
