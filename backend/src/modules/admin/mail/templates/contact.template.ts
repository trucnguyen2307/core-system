function item(label: string, value: string) {
  return `
    <tr>
      <td style="padding:12px 0; border-bottom:1px solid #f1f1f1">
        <div style="font-size:12px; color:#9aa0a6; margin-bottom:4px; letter-spacing:0.3px">
          ${label.toUpperCase()}
        </div>
        <div style="font-size:14px; color:#2c2c2c; font-weight:500">
          ${value}
        </div>
      </td>
    </tr>
  `;
}

export const contactTemplate = (data: any) => `
  <div style="background:#eef1f5; padding:40px 10px; font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial">

    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center">

          <!-- Container -->
          <table width="560" cellpadding="0" cellspacing="0"
            style="
              background:#ffffff;
              border-radius:14px;
              overflow:hidden;
              box-shadow:0 6px 18px rgba(0,0,0,0.06);
            ">

            <!-- Header -->
            <tr>
              <td style="padding:24px 28px; border-bottom:1px solid #f0f0f0">
                <h2 style="
                  margin:0;
                  font-size:18px;
                  font-weight:600;
                  color:#1f2937;
                  letter-spacing:0.3px;
                ">
                  New Contact
                </h2>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:20px 28px">

                <table width="100%" cellpadding="0" cellspacing="0">
                  ${item('Name', data.fullname)}
                  ${item('Email', `<a href="mailto:${data.email}" style="color:#2563eb; text-decoration:none">${data.email}</a>`)}
                  ${item('Phone', data.phone)}
                  ${item('Subject', data.subject || 'Không có')}
                </table>

                <!-- Message -->
                <div style="margin-top:24px">
                  <div style="
                    font-size:12px;
                    color:#9aa0a6;
                    margin-bottom:6px;
                    letter-spacing:0.3px
                  ">
                    MESSAGE
                  </div>

                  <div style="
                    padding:16px;
                    background:#f8fafc;
                    border-radius:10px;
                    border:1px solid #eef0f2;
                    color:#2c2c2c;
                    line-height:1.6;
                    font-size:14px;
                  ">
                    ${data.message.replace(/\n/g, '<br/>')}
                  </div>
                </div>

              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="
                padding:16px;
                text-align:center;
                font-size:11px;
                color:#9aa0a6;
                border-top:1px solid #f0f0f0;
              ">
                © ${new Date().getFullYear()} Ecommerce System
              </td>
            </tr>

          </table>

        </td>
      </tr>
    </table>

  </div>
`;