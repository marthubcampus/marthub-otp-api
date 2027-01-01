export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, name, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ error: 'Email and OTP are required' });
  }

  try {
    const response = await fetch("https://" + "https://brevo.com", {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: 'MartHub Campus',
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email, name: name || 'Student' }],
        subject: `${otp} is your MartHub Campus verification code`,
        htmlContent: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to MartHub Campus!</h2>
            <p>Your 6-digit verification code is:</p>
            <h1 style="letter-spacing: 6px; color: #16a34a;">${otp}</h1>
            <p>This code expires in 10 minutes. Do not share it with anyone.</p>
          </div>
        `,
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.message || 'Brevo error' });
    }

    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to send verification email' });
  }
}
