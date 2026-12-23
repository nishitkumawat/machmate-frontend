function SkeletonBar({ className = "", style }) {
  return <span className={`skeleton-bar ${className}`} style={style} aria-hidden="true" />;
}

function WorkspaceSkeleton() {
  return (
    <section className="workspace-skeleton" aria-label="Loading workspace" aria-busy="true">
      <div className="skeleton-heading">
        <SkeletonBar style={{ width: 115, height: 12 }} />
        <SkeletonBar style={{ width: "min(310px, 68vw)", height: 34, marginTop: 12 }} />
        <SkeletonBar style={{ width: "min(420px, 82vw)", height: 15, marginTop: 10 }} />
      </div>
      <div className="skeleton-metrics">
        {[1, 2, 3].map((item) => <div className="skeleton-card" key={item}><SkeletonBar style={{ width: 95, height: 13 }} /><SkeletonBar style={{ width: 65, height: 25, marginTop: 18 }} /><SkeletonBar style={{ width: "80%", height: 12, marginTop: 10 }} /></div>)}
      </div>
      <div className="skeleton-section-head"><SkeletonBar style={{ width: 190, height: 21 }} /><SkeletonBar style={{ width: 90, height: 32 }} /></div>
      <div className="skeleton-rows">
        {[1, 2, 3, 4].map((item) => <div className="skeleton-row" key={item}><SkeletonBar className="skeleton-avatar" /><div className="skeleton-row-copy"><SkeletonBar style={{ width: `${42 + item * 8}%`, height: 15 }} /><SkeletonBar style={{ width: "76%", height: 12, marginTop: 10 }} /></div><SkeletonBar style={{ width: 80, height: 20 }} /></div>)}
      </div>
    </section>
  );
}

function BillingSkeleton() {
  return (
    <section className="billing-skeleton" aria-label="Loading billing data" aria-busy="true">
      <div className="skeleton-metrics">
        {[1, 2, 3].map((item) => <div className="skeleton-card" key={item}><SkeletonBar style={{ width: 90, height: 13 }} /><SkeletonBar style={{ width: 145, height: 22, marginTop: 18 }} /><SkeletonBar style={{ width: "78%", height: 12, marginTop: 10 }} /></div>)}
      </div>
      <SkeletonBar style={{ width: 225, height: 23, marginTop: 18 }} />
      <div className="skeleton-rows">
        {[1, 2, 3, 4].map((item) => <div className="skeleton-row" key={item}><SkeletonBar className="skeleton-avatar" /><div className="skeleton-row-copy"><SkeletonBar style={{ width: `${48 + item * 7}%`, height: 15 }} /><SkeletonBar style={{ width: "65%", height: 12, marginTop: 10 }} /></div><SkeletonBar style={{ width: 80, height: 19 }} /></div>)}
      </div>
    </section>
  );
}

function FormSkeleton() {
  return (
    <section className="form-panel form-skeleton" aria-label="Loading profile" aria-busy="true">
      <SkeletonBar style={{ width: 110, height: 12 }} />
      <SkeletonBar style={{ width: 230, height: 24, marginTop: 14 }} />
      <SkeletonBar style={{ width: "min(440px, 90%)", height: 14, marginTop: 10 }} />
      {[1, 2, 3, 4].map((item) => <div key={item}><SkeletonBar style={{ width: 115, height: 12, marginTop: 20 }} /><SkeletonBar style={{ width: "100%", height: 44, marginTop: 8 }} /></div>)}
      <SkeletonBar style={{ width: 150, height: 43, marginTop: 22 }} />
    </section>
  );
}

function QuotationListSkeleton() {
  return <div className="skeleton-rows" aria-label="Loading quotations" aria-busy="true">{[1, 2, 3].map((item) => <div className="skeleton-row" key={item}><SkeletonBar className="skeleton-avatar" /><div className="skeleton-row-copy"><SkeletonBar style={{ width: "60%", height: 14 }} /><SkeletonBar style={{ width: "88%", height: 12, marginTop: 10 }} /><SkeletonBar style={{ width: "42%", height: 12, marginTop: 8 }} /></div></div>)}</div>;
}

export { BillingSkeleton, FormSkeleton, QuotationListSkeleton, WorkspaceSkeleton };
