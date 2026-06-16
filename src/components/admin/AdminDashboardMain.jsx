function AdminDashboardMain() {
  const summaryCards = [
    { label: 'Total Users', value: '1,248', note: '+12% this month', tone: 'accent-purple' },
    { label: 'Products', value: '486', note: '24 added this week', tone: 'accent-blue' },
    { label: 'Orders', value: '320', note: '8 pending approval', tone: 'accent-green' },
    { label: 'Returns', value: '19', note: '3 need review', tone: 'accent-gold' },
  ]

  return (
    <section className="dashboard-main-content admin-main-content">
     

      <section className="dashboard-card-grid">
        {summaryCards.map((card) => (
          <article key={card.label} className={`stat-card ${card.tone}`}>
            <p>{card.label}</p>
            <strong>{card.value}</strong>
            <span>{card.note}</span>
          </article>
        ))}
      </section>

      <section className="dashboard-section-grid">
        <article className="panel-card">
          <div className="panel-head">
            <h3>Recent activity</h3>
            <button type="button" className="ghost-btn">View all</button>
          </div>
          <ul className="activity-list">
            <li>New category “Electronics” created by Admin.</li>
            <li>Product stock updated for 18 items.</li>
            <li>Role permissions changed for support team.</li>
            <li>Customer profile verified successfully.</li>
          </ul>
        </article>

        <article className="panel-card info-card">
          <h3>System insights</h3>
          <div className="mini-metric"><strong>92%</strong><span>Inventory sync</span></div>
          <div className="mini-metric"><strong>4.8/5</strong><span>Admin satisfaction</span></div>
          <div className="mini-metric"><strong>7 min</strong><span>Average response time</span></div>
        </article>
      </section>
    </section>
  )
}

export default AdminDashboardMain
