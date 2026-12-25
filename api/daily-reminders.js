export default async function handler(req, res) {
  // Seguridad opcional: evita que extraños ejecuten tu cron manualmente
  const authHeader = req.headers.authorization;
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'No autorizado' });
  }

  try {
    // 1. Aquí luego conectamos la consulta a Firestore para buscar parciales en los próximos 1-3 días.
    // Por ahora dejamos un envío de prueba para confirmar que el Cron funciona.
    const resendKey = process.env.RESEND_API_KEY;
    if (!resendKey) {
      return res.status(500).json({ error: 'Falta RESEND_API_KEY en Vercel' });
    }

    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'KardexPro <onboarding@resend.dev>',
        to: ['TU_CORREO@gmail.com'], // Cámbialo por tu correo para probar
        subject: '⏰ Recordatorio diario de KardexPro',
        html: `
          <h2>¡Buenos días desde KardexPro!</h2>
          <p>Tu Cron Job automático se ejecutó correctamente a las 7:00 AM.</p>
        `
      })
    });

    const data = await emailRes.json();
    return res.status(200).json({ ok: true, data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
