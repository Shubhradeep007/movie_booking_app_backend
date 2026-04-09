const verificationEmailTemplate = (name, verificationLink) => {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Email Verification</title>
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: #e50914; padding: 24px; text-align: center; }
        .header h1 { color: #fff; margin: 0; font-size: 24px; }
        .body { padding: 32px; color: #333; }
        .body p { line-height: 1.6; }
        .btn { display: inline-block; margin: 24px 0; padding: 14px 32px; background: #e50914; color: #fff; text-decoration: none; border-radius: 4px; font-weight: bold; font-size: 16px; }
        .footer { background: #f4f4f4; padding: 16px; text-align: center; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎬 Movie Ticket Booking</h1>
        </div>
        <div class="body">
          <h2>Hello, ${name}!</h2>
          <p>Thank you for registering with <strong>Movie Ticket Booking</strong>. Please verify your email address to activate your account and start booking tickets.</p>
          <p style="text-align:center;">
            <a href="${verificationLink}" class="btn">Verify My Email</a>
          </p>
          <p>If the button above doesn't work, copy and paste the link below into your browser:</p>
          <p style="word-break:break-all; color:#e50914;">${verificationLink}</p>
          <p>This link will expire in <strong>24 hours</strong>.</p>
          <p>If you did not create an account, please ignore this email.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Movie Ticket Booking. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;
};

const bookingSummaryTemplate = (name, bookingsArray) => {

  const rows = bookingsArray
    .map((b) => {
      const statusColor = b.status === "confirmed" ? "#27ae60" : "#e74c3c";
      const date = b.showDate
        ? new Date(b.showDate).toLocaleDateString("en-IN")
        : "N/A";
      return `
        <tr>
          <td style="padding:10px;border-bottom:1px solid #eee;">${b.movieName || "N/A"}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;">${b.theaterName || "N/A"}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${b.screenNumber || "N/A"}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${date}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${b.showTiming || "N/A"}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;">${b.numberOfTickets || 0}</td>
          <td style="padding:10px;border-bottom:1px solid #eee;text-align:center;color:${statusColor};font-weight:bold;">${b.status || "N/A"}</td>
        </tr>
      `;
    })
    .join("");

  const emptyRow =
    bookingsArray.length === 0
      ? `<tr><td colspan="7" style="padding:16px;text-align:center;color:#999;">No bookings found.</td></tr>`
      : "";

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Booking Summary</title>
      <style>
        body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
        .container { max-width: 750px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { background: #e50914; padding: 24px; text-align: center; }
        .header h1 { color: #fff; margin: 0; font-size: 24px; }
        .body { padding: 32px; color: #333; }
        table { width: 100%; border-collapse: collapse; font-size: 14px; }
        thead { background: #f8f8f8; }
        th { padding: 12px 10px; text-align: left; font-weight: bold; color: #555; border-bottom: 2px solid #eee; }
        .footer { background: #f4f4f4; padding: 16px; text-align: center; font-size: 12px; color: #999; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎬 Your Booking Summary</h1>
        </div>
        <div class="body">
          <h2>Hello, ${name}!</h2>
          <p>Here is a summary of all your movie bookings:</p>
          <table>
            <thead>
              <tr>
                <th>Movie</th>
                <th>Theater</th>
                <th>Screen</th>
                <th>Date</th>
                <th>Time</th>
                <th>Tickets</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${rows}
              ${emptyRow}
            </tbody>
          </table>
          <p style="margin-top:24px;">Thank you for using Movie Ticket Booking! 🍿</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Movie Ticket Booking. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;
};

module.exports = { verificationEmailTemplate, bookingSummaryTemplate };
