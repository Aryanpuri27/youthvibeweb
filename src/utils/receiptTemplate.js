// Receipt Template Generator
// Generates HTML template for PDF receipt

export function generateReceiptHTML(registrationData) {
  const {
    teamName,
    collegeName,
    competitionCategory,
    registrationCode,
    leaderName,
    leaderEmail,
    leaderPhone,
    leaderWhatsapp,
    teamLogoUrl,
    teamMembers,
    genderRatio,
    paymentDetails,
    documentsStatus,
    createdAt,
  } = registrationData;

  const categoryLabels = {
    music: "🎵 Music",
    dance: "💃 Dance",
    technical: "💻 Technical",
    arts: "🎨 Arts",
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>YouthVibe 2026 - Registration Receipt</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Arial', sans-serif;
      background: #f5f5f5;
      padding: 20px;
    }
    
    .receipt {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.1);
    }
    
    .header {
      background: linear-gradient(135deg, #e3a458, #a26833);
      color: white;
      padding: 30px;
      text-align: center;
      position: relative;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      ${
        teamLogoUrl
          ? `background: url('${teamLogoUrl}') center center no-repeat;`
          : ""
      }
      opacity: 0.1;
      background-size: 200px;
    }
    
    .header h1 {
      font-size: 28px;
      margin-bottom: 5px;
      position: relative;
    }
    
    .header p {
      font-size: 14px;
      opacity: 0.9;
      position: relative;
    }
    
    .badge {
      display: inline-block;
      background: rgba(255,255,255,0.2);
      padding: 8px 16px;
      border-radius: 20px;
      margin-top: 15px;
      font-weight: bold;
      position: relative;
    }
    
    .content {
      padding: 30px;
    }
    
    .team-header {
      display: flex;
      align-items: center;
      gap: 20px;
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 2px solid #f0f0f0;
    }
    
    .team-logo {
      width: 80px;
      height: 80px;
      border-radius: 12px;
      object-fit: cover;
      border: 3px solid #e3a458;
    }
    
    .team-logo-placeholder {
      width: 80px;
      height: 80px;
      border-radius: 12px;
      background: linear-gradient(135deg, #e3a458, #a26833);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 40px;
    }
    
    .team-info h2 {
      font-size: 24px;
      color: #523122;
      margin-bottom: 5px;
    }
    
    .team-info p {
      color: #888;
      font-size: 14px;
    }
    
    .reg-code {
      background: #f8f4f0;
      padding: 10px 20px;
      border-radius: 8px;
      margin-left: auto;
      text-align: center;
    }
    
    .reg-code label {
      font-size: 10px;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .reg-code span {
      display: block;
      font-size: 20px;
      font-weight: bold;
      color: #523122;
      letter-spacing: 2px;
    }
    
    .section {
      margin-bottom: 25px;
    }
    
    .section-title {
      font-size: 14px;
      color: #a26833;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 15px;
      padding-bottom: 8px;
      border-bottom: 2px solid #f0f0f0;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
    }
    
    .info-item label {
      font-size: 11px;
      color: #888;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .info-item p {
      font-size: 14px;
      color: #333;
      margin-top: 3px;
      font-weight: 500;
    }
    
    .documents-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
    }
    
    .doc-item {
      background: #f8f8f8;
      padding: 12px;
      border-radius: 8px;
      text-align: center;
    }
    
    .doc-item.verified {
      background: #e8f5e9;
    }
    
    .doc-item span {
      font-size: 24px;
    }
    
    .doc-item p {
      font-size: 11px;
      color: #666;
      margin-top: 5px;
    }
    
    .doc-item .status {
      font-size: 10px;
      color: #4caf50;
      font-weight: bold;
    }
    
    .stats-grid {
      display: flex;
      gap: 20px;
      justify-content: center;
      margin: 20px 0;
    }
    
    .stat-item {
      text-align: center;
      padding: 15px 25px;
      background: #f8f4f0;
      border-radius: 10px;
    }
    
    .stat-item .number {
      font-size: 28px;
      font-weight: bold;
      color: #523122;
    }
    
    .stat-item .label {
      font-size: 11px;
      color: #888;
      text-transform: uppercase;
    }
    
    .payment-box {
      background: #e8f5e9;
      padding: 20px;
      border-radius: 10px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .payment-box.pending {
      background: #fff3e0;
    }
    
    .payment-status span {
      font-size: 24px;
    }
    
    .payment-status p {
      font-size: 12px;
      color: #666;
    }
    
    .payment-status strong {
      color: #4caf50;
    }
    
    .payment-box.pending .payment-status strong {
      color: #ff9800;
    }
    
    .payment-amount {
      text-align: right;
    }
    
    .payment-amount label {
      font-size: 10px;
      color: #888;
    }
    
    .payment-amount span {
      font-size: 24px;
      font-weight: bold;
      color: #333;
    }
    
    .footer {
      background: #523122;
      color: white;
      padding: 20px;
      text-align: center;
    }
    
    .footer p {
      font-size: 12px;
      opacity: 0.8;
    }
    
    .footer .date {
      margin-top: 10px;
      font-size: 11px;
      opacity: 0.6;
    }
    
    @media print {
      body {
        padding: 0;
        background: white;
      }
      
      .receipt {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="receipt">
    <div class="header">
      <h1>🎉 YouthVibe 2026</h1>
      <p>Registration Receipt</p>
      <div class="badge">${
        categoryLabels[competitionCategory] || competitionCategory
      }</div>
    </div>
    
    <div class="content">
      <div class="team-header">
        ${
          teamLogoUrl
            ? `<img src="${teamLogoUrl}" alt="Team Logo" class="team-logo" />`
            : `<div class="team-logo-placeholder">🏆</div>`
        }
        <div class="team-info">
          <h2>${teamName}</h2>
          <p>${collegeName}</p>
        </div>
        <div class="reg-code">
          <label>Registration Code</label>
          <span>${registrationCode}</span>
        </div>
      </div>
      
      <div class="section">
        <h3 class="section-title">👤 Team Leader</h3>
        <div class="info-grid">
          <div class="info-item">
            <label>Full Name</label>
            <p>${leaderName}</p>
          </div>
          <div class="info-item">
            <label>Email</label>
            <p>${leaderEmail}</p>
          </div>
          <div class="info-item">
            <label>Phone</label>
            <p>${leaderPhone}</p>
          </div>
          <div class="info-item">
            <label>WhatsApp</label>
            <p>📱 ${leaderWhatsapp}</p>
          </div>
        </div>
      </div>
      
      <div class="section">
        <h3 class="section-title">📁 Documents</h3>
        <div class="documents-grid">
          <div class="doc-item ${documentsStatus?.idCard ? "verified" : ""}">
            <span>🪪</span>
            <p>University ID</p>
            <span class="status">${
              documentsStatus?.idCard ? "✓ Verified" : "○ Pending"
            }</span>
          </div>
          <div class="doc-item ${documentsStatus?.bonafide ? "verified" : ""}">
            <span>📄</span>
            <p>Bonafide</p>
            <span class="status">${
              documentsStatus?.bonafide ? "✓ Verified" : "○ Pending"
            }</span>
          </div>
          <div class="doc-item ${documentsStatus?.teamLogo ? "verified" : ""}">
            <span>🏆</span>
            <p>Team Logo</p>
            <span class="status">${
              documentsStatus?.teamLogo ? "✓ Uploaded" : "○ Optional"
            }</span>
          </div>
        </div>
      </div>
      
      <div class="section">
        <h3 class="section-title">👥 Team Summary</h3>
        <div class="stats-grid">
          <div class="stat-item">
            <div class="number">${teamMembers?.length || 0}</div>
            <div class="label">Total Members</div>
          </div>
          <div class="stat-item">
            <div class="number">${genderRatio?.male || 0}</div>
            <div class="label">Male</div>
          </div>
          <div class="stat-item">
            <div class="number">${genderRatio?.female || 0}</div>
            <div class="label">Female</div>
          </div>
          <div class="stat-item">
            <div class="number">${genderRatio?.other || 0}</div>
            <div class="label">Other</div>
          </div>
        </div>
      </div>
      
      <div class="section">
        <h3 class="section-title">💳 Payment Status</h3>
        <div class="payment-box ${
          paymentDetails?.status === "SUCCESS" ? "" : "pending"
        }">
          <div class="payment-status">
            <span>${paymentDetails?.status === "SUCCESS" ? "✅" : "⏳"}</span>
            <p>Payment <strong>${
              paymentDetails?.status || "PENDING"
            }</strong></p>
            ${
              paymentDetails?.transactionId
                ? `<small>Txn: ${paymentDetails.transactionId}</small>`
                : ""
            }
          </div>
          <div class="payment-amount">
            <label>Amount</label>
            <span>₹${paymentDetails?.amount || "0"}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="footer">
      <p>This is an official registration receipt for YouthVibe 2026</p>
      <p>Please keep this receipt safe for event check-in</p>
      <p class="date">Generated on: ${formatDate(new Date())}</p>
    </div>
  </div>
</body>
</html>
`;
}

export default generateReceiptHTML;
