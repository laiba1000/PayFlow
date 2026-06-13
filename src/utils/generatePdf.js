import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

const formatCurrency = (val) =>
  `Rs. ${parseFloat(val).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const generateAndSharePDF = async (result) => {
  if (!result) return;

  const {
    employeeName,
    position,
    proRatedSalary,
    allowances,
    kpiBonus,
    overtimePay,
    taxRate,
    taxDeduction,
    grossSalary,
    netSalary,
    actualHoursWorked,
    totalShortfallHours,
    totalOvertimeHours,
    standardMonthlyHours,
    paidOffHoursCredit,
  } = result;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      background: #f0f2f5;
      color: #1a202c;
      padding: 32px;
    }
    .payslip {
      max-width: 640px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 24px rgba(0,0,0,0.12);
    }
    /* Header */
    .header {
      background: linear-gradient(135deg, #6C63FF 0%, #4f46e5 100%);
      color: white;
      padding: 32px 36px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .company-name { font-size: 28px; font-weight: 900; letter-spacing: 1px; }
    .company-tag  { font-size: 13px; opacity: 0.75; margin-top: 4px; }
    .doc-label    { text-align: right; }
    .doc-title    { font-size: 20px; font-weight: 700; }
    .doc-period   { font-size: 12px; opacity: 0.85; margin-top: 4px; font-weight: 500; }

    /* Employee info band */
    .emp-band {
      background: #2d3748;
      color: white;
      padding: 18px 36px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .emp-name     { font-size: 18px; font-weight: 700; }
    .emp-position { font-size: 13px; opacity: 0.7; margin-top: 3px; }
    .badge {
      background: rgba(255,255,255,0.15);
      border-radius: 8px;
      padding: 6px 14px;
      font-size: 12px;
      font-weight: 600;
    }

    /* Content */
    .content { padding: 28px 36px; }

    /* Stats row */
    .stats-row {
      display: flex;
      gap: 14px;
      margin-bottom: 28px;
    }
    .stat-box {
      flex: 1;
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 16px;
      text-align: center;
    }
    .stat-value { font-size: 20px; font-weight: 800; color: #6C63FF; }
    .stat-label { font-size: 10px; color: #718096; margin-top: 4px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.4px; }

    /* Section headings */
    h3 {
      font-size: 12px;
      font-weight: 700;
      color: #718096;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 12px;
    }

    /* Tabular Layout */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 28px;
    }
    thead tr { background: #6C63FF; color: white; }
    thead th { padding: 12px 16px; text-align: left; font-size: 13px; font-weight: 700; }
    tbody td { padding: 12px 16px; font-size: 14px; color: #2d3748; border-bottom: 1px solid #e2e8f0; }

    /* Total calculations */
    .summary-section {
      border-top: 2px dashed #e2e8f0;
      padding-top: 20px;
      margin-bottom: 24px;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 16px;
      font-size: 14px;
      color: #4a5568;
    }
    .summary-row.total {
      background: linear-gradient(135deg, #6C63FF 0%, #4f46e5 100%);
      border-radius: 14px;
      padding: 22px 24px;
      color: white;
      margin-top: 12px;
    }
    .summary-row.total .total-label { font-size: 16px; font-weight: 700; }
    .summary-row.total .total-sub { font-size: 12px; opacity: 0.8; margin-top: 4px; }
    .summary-row.total .total-amount { font-size: 28px; font-weight: 900; }

    /* Footer */
    .footer {
      background: #f7fafc;
      border-top: 1px solid #e2e8f0;
      padding: 16px 36px;
      text-align: center;
      font-size: 11px;
      color: #a0aec0;
    }
  </style>
</head>
<body>
<div class="payslip">

  <!-- Header -->
  <div class="header">
    <div>
      <div class="company-name">PayFlow</div>
      <div class="company-tag">Payroll Administration Suite</div>
    </div>
    <div class="doc-label">
      <div class="doc-title">PAYSLIP</div>
      <div class="doc-period">Target: ${standardMonthlyHours} Hours</div>
    </div>
  </div>

  <!-- Employee Band -->
  <div class="emp-band">
    <div>
      <div class="emp-name">${employeeName || 'Employee'}</div>
      <div class="emp-position">${position || 'Staff'}</div>
    </div>
    <div class="badge">Payslip Summary</div>
  </div>

  <!-- Content -->
  <div class="content">

    <!-- Stats -->
    <div class="stats-row">
      <div class="stat-box">
        <div class="stat-value">${actualHoursWorked}h</div>
        <div class="stat-label">Worked</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${standardMonthlyHours}h</div>
        <div class="stat-label">Target</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${paidOffHoursCredit}h</div>
        <div class="stat-label">Paid Off</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${totalShortfallHours}h</div>
        <div class="stat-label">Shortfall</div>
      </div>
      <div class="stat-box">
        <div class="stat-value">${totalOvertimeHours}h</div>
        <div class="stat-label">OT Hours</div>
      </div>
    </div>

    <!-- Tabular Payslip Details -->
    <h3>Payment Details</h3>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th style="text-align: right;">Total</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="font-weight: 600;">BASIC PAY</td>
          <td style="text-align: right; font-weight: 700;">${formatCurrency(proRatedSalary)}</td>
        </tr>
        <tr>
          <td style="font-weight: 600;">DEPENDABILITY</td>
          <td style="text-align: right; font-weight: 700;">${formatCurrency(allowances)}</td>
        </tr>
        <tr>
          <td style="font-weight: 600;">KPI</td>
          <td style="text-align: right; font-weight: 700;">${formatCurrency(kpiBonus)}</td>
        </tr>
        <tr>
          <td style="font-weight: 600;">OVERTIME</td>
          <td style="text-align: right; font-weight: 700;">${formatCurrency(overtimePay)}</td>
        </tr>
        <tr>
          <td style="font-weight: 600;">TAX</td>
          <td style="text-align: right; font-weight: 700; color: #e53e3e;">-${formatCurrency(taxDeduction)}</td>
        </tr>
      </tbody>
    </table>

    <!-- Calculations Summary -->
    <div class="summary-section">
      <div class="summary-row">
        <span>Gross Salary</span>
        <span style="font-weight: 700;">${formatCurrency(grossSalary)}</span>
      </div>
      <div class="summary-row">
        <span>Total Deductions (Tax)</span>
        <span style="color: #e53e3e; font-weight: 700;">-${formatCurrency(taxDeduction)}</span>
      </div>
      <div class="summary-row total">
        <div>
          <div class="total-label">NET SALARY</div>
          <div class="total-sub">Total Take-Home Pay</div>
        </div>
        <div class="total-amount">${formatCurrency(netSalary)}</div>
      </div>
    </div>

  </div>

  <!-- Footer -->
  <div class="footer">
    Generated by PayFlow · ${new Date().toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
    })} · System-Generated Payslip.
  </div>

</div>
</body>
</html>`;

  try {
    const { uri } = await Print.printToFileAsync({ html, base64: false });
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle: 'Share Payslip PDF',
        UTI: 'com.adobe.pdf',
      });
    } else {
      throw new Error('Sharing is not available on this device.');
    }
  } catch (err) {
    throw err;
  }
};
