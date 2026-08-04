// Utility for generating printable PDF document layout from data
export const exportToPDF = (title, columns, data, stationInfo = {}) => {
  if (!data || !data.length) {
    alert("No data available to print/export.");
    return;
  }

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    alert("Please allow popups to generate PDF/Print report.");
    return;
  }

  const dateStr = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title} - ${stationInfo.name || "Central Police Station"}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1e293b; }
          .header { text-align: center; border-bottom: 3px double #0B3D91; padding-bottom: 12px; margin-bottom: 20px; }
          .header h1 { color: #0B3D91; margin: 0; font-size: 24px; text-transform: uppercase; }
          .header h3 { color: #FF9800; margin: 4px 0 0 0; font-size: 15px; }
          .meta-info { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 13px; color: #64748b; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
          th { background-color: #0B3D91; color: white; border: 1px solid #0B3D91; padding: 8px 10px; text-align: left; }
          td { border: 1px solid #cbd5e1; padding: 8px 10px; }
          tr:nth-child(even) { background-color: #f8fafc; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; font-size: 12px; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          .signature-box { text-align: center; width: 200px; }
          .signature-line { border-top: 1px solid #334155; margin-top: 40px; margin-bottom: 5px; }
          @media print {
            body { padding: 0; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>POLICE DEPARTMENT</h1>
          <h3>${stationInfo.name || "Central Police Station - Zone 1"}</h3>
          <p style="margin: 3px 0; font-size: 12px; color: #475569;">${stationInfo.precinct || "Precinct 04 (District HQ)"} | Official Document</p>
        </div>

        <div class="meta-info">
          <div><strong>REPORT TYPE:</strong> ${title.toUpperCase()}</div>
          <div><strong>GENERATED ON:</strong> ${dateStr}</div>
        </div>

        <table>
          <thead>
            <tr>
              ${columns.map((col) => `<th>${col.header}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${data
              .map(
                (row) => `
              <tr>
                ${columns.map((col) => `<td>${row[col.key] !== undefined ? row[col.key] : "-"}</td>`).join("")}
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>

        <div class="footer">
          <div>System Generated Document | Police Duty Roster App</div>
          <div class="signature-box">
            <div class="signature-line"></div>
            <strong>Station House Officer (SHO)</strong>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
          }
        </script>
      </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();
};
