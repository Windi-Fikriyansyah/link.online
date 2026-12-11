export interface PaymentSuccessEmailInput {
  to: string;
  customerName: string;
  productTitle: string;
  reference: string;
  transactionId?: string | null;
  amount: number;
  paymentChannel?: string | null;
  paymentMethod?: string | null;
  downloadUrl?: string | null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatRupiah(amount: number): string {
  return 'Rp ' + new Intl.NumberFormat('id-ID').format(amount);
}

export async function sendPaymentSuccessEmail(input: PaymentSuccessEmailInput): Promise<{
  sent: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}> {
  const apiKey =
    import.meta.env.RESEND_API_KEY?.trim() || process.env.RESEND_API_KEY?.trim() || '';
  const fromEmail =
    import.meta.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'Webkite <onboarding@resend.dev>';
  const defaultDownloadUrl =
    import.meta.env.PRODUCT_DOWNLOAD_URL?.trim() ||
    process.env.PRODUCT_DOWNLOAD_URL?.trim() ||
    '';

  if (!apiKey) {
    console.warn('[resend] RESEND_API_KEY belum diisi di .env. Pengiriman email dilewati.');
    return { sent: false, skipped: true };
  }

  if (!input.to) {
    console.warn('[resend] Email tujuan kosong. Pengiriman email dilewati.');
    return { sent: false, skipped: true };
  }

  const downloadLink = input.downloadUrl || defaultDownloadUrl;
  const safeName = escapeHtml(input.customerName || 'Pelanggan');
  const safeProduct = escapeHtml(input.productTitle);
  const safeRef = escapeHtml(input.reference);
  const safeTxId = escapeHtml(input.transactionId || '-');
  const safeChannel = escapeHtml(input.paymentChannel || input.paymentMethod || '-');
  const formattedAmount = formatRupiah(input.amount);

  const downloadBlock = downloadLink
    ? `
      <div style="margin: 24px 0; text-align: center;">
        <a href="${escapeHtml(downloadLink)}" style="display: inline-block; background-color: #780026; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 24px; border-radius: 10px;">
          Unduh Produk Sekarang
        </a>
      </div>
    `
    : `
      <p style="margin: 16px 0 0; font-size: 14px; line-height: 22px; color: #594143;">
        Simpan email ini sebagai bukti pembayaran resmi kamu. Jika membutuhkan bantuan atau link unduhan ulang, balas email ini atau hubungi tim Webkite.
      </p>
    `;

  const html = `
<!doctype html>
<html lang="id">
  <body style="margin: 0; padding: 24px 16px; background-color: #FFF0F0; font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #251819;">
    <div style="max-width: 520px; margin: 0 auto; background-color: #FFF8F7; border: 1px solid #E0BEC1; border-radius: 16px; overflow: hidden;">
      <div style="background-color: #780026; padding: 20px 24px; color: #FFFFFF;">
        <div style="font-size: 12px; font-weight: 600; letter-spacing: 0.4px; opacity: 0.9;">WEBKITE</div>
        <h1 style="margin: 6px 0 0; font-size: 20px; line-height: 28px; font-weight: 600;">Pembayaran Berhasil!</h1>
      </div>

      <div style="padding: 24px;">
        <p style="margin: 0 0 12px; font-size: 15px; line-height: 22px;">Halo <strong>${safeName}</strong>,</p>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 22px; color: #594143;">
          Terima kasih telah berbelanja di <strong>Webkite</strong>. Pembayaran kamu untuk <strong>${safeProduct}</strong> telah kami terima dengan status <strong style="color: #1B6A52;">Lunas</strong>.
        </p>

        <div style="background-color: #FFFFFF; border: 1px solid #E0BEC1; border-radius: 12px; padding: 16px;">
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-size: 13px;">
            <tr>
              <td style="padding: 6px 0; color: #594143;">Produk</td>
              <td style="padding: 6px 0; text-align: right; font-weight: 600; color: #251819;">${safeProduct}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #594143;">Referensi</td>
              <td style="padding: 6px 0; text-align: right; font-family: monospace; color: #251819;">${safeRef}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #594143;">ID Transaksi</td>
              <td style="padding: 6px 0; text-align: right; font-family: monospace; color: #251819;">${safeTxId}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #594143;">Metode</td>
              <td style="padding: 6px 0; text-align: right; color: #251819;">${safeChannel}</td>
            </tr>
            <tr>
              <td style="padding: 10px 0 0; border-top: 1px solid #E0BEC1; font-weight: 600; color: #251819;">Total Lunas</td>
              <td style="padding: 10px 0 0; border-top: 1px solid #E0BEC1; text-align: right; font-family: monospace; font-size: 15px; font-weight: 700; color: #1B6A52;">${formattedAmount}</td>
            </tr>
          </table>
        </div>

        ${downloadBlock}
      </div>

      <div style="border-top: 1px solid #E0BEC1; background-color: #FFF0F0; padding: 14px 24px; text-align: center; font-size: 12px; color: #594143;">
        Webkite · lynk.id/webkite
      </div>
    </div>
  </body>
</html>
  `.trim();

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [input.to],
        subject: `Pembayaran Berhasil — ${input.productTitle} (${input.reference})`,
        html,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as { id?: string; message?: string };

    if (!response.ok) {
      console.error('[resend] Gagal mengirim email:', response.status, data);
      return { sent: false, error: data?.message || `HTTP ${response.status}` };
    }

    console.log('[resend] Email konfirmasi terkirim ke', input.to, 'id:', data.id);
    return { sent: true, id: data.id };
  } catch (error) {
    console.error('[resend] Error jaringan saat mengirim email:', error);
    return { sent: false, error: 'Network error' };
  }
}
