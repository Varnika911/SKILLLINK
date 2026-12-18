export const downloadInvoicePdf = async (payment) => {
  if (!payment) return;

  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 44;
  let y = 48;

  // Header band (Warm terracotta)
  doc.setFillColor(166, 106, 70);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 68, 8, 8, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('SkillLink', margin + 20, y + 32);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Official Digital Service Invoice', margin + 20, y + 50);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(payment.invoiceNumber || 'INVOICE', pageWidth - margin - 20, y + 30, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const dateStr = new Date(payment.paidAt || payment.createdAt || Date.now()).toLocaleDateString();
  doc.text(`Issued: ${dateStr}  |  Status: ${payment.status || 'Completed'}`, pageWidth - margin - 20, y + 48, {
    align: 'right'
  });

  y += 94;

  // Billed To & Service Provider
  doc.setTextColor(115, 115, 115);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('BILLED TO', margin, y);
  doc.text('SERVICE PROVIDER', pageWidth / 2 + 10, y);

  y += 16;
  doc.setTextColor(26, 26, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(payment.customer?.name || 'Customer', margin, y);
  doc.text(payment.workerUser?.name || 'Skilled Professional', pageWidth / 2 + 10, y);

  y += 15;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(75, 85, 99);
  doc.text(payment.customer?.email || '', margin, y);
  doc.text(payment.workerUser?.email || '', pageWidth / 2 + 10, y);

  y += 14;
  doc.text(payment.customer?.phone || '', margin, y);
  doc.text(payment.workerUser?.phone || '', pageWidth / 2 + 10, y);

  y += 32;

  // Table Header
  doc.setFillColor(244, 243, 241);
  doc.rect(margin, y, pageWidth - margin * 2, 28, 'F');
  doc.setTextColor(55, 65, 81);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('SERVICE DESCRIPTION', margin + 12, y + 18);
  doc.text('AMOUNT (INR)', pageWidth - margin - 12, y + 18, { align: 'right' });

  y += 42;
  doc.setTextColor(26, 26, 26);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const titleLines = doc.splitTextToSize(payment.booking?.title || 'Home Service Booking', 340);
  doc.text(titleLines, margin + 12, y);
  doc.text(`INR ${Number(payment.amount || 0).toLocaleString()}`, pageWidth - margin - 12, y, { align: 'right' });

  y += titleLines.length * 14 + 4;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(115, 115, 115);
  doc.text(
    `Booking #${payment.booking?.bookingNumber || 'N/A'}  ·  Category: ${payment.booking?.category?.name || 'Service'}`,
    margin + 12,
    y
  );

  y += 18;
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y, pageWidth - margin, y);

  if (Number(payment.discountAmount || 0) > 0) {
    y += 22;
    doc.setTextColor(5, 150, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(`Promotional Discount (${payment.promoCode || 'PROMO'})`, margin + 12, y);
    doc.text(`- INR ${Number(payment.discountAmount).toLocaleString()}`, pageWidth - margin - 12, y, { align: 'right' });
    y += 14;
    doc.setDrawColor(229, 231, 235);
    doc.line(margin, y, pageWidth - margin, y);
  }

  // Total box
  y += 20;
  doc.setFillColor(251, 245, 241);
  doc.roundedRect(margin, y, pageWidth - margin * 2, 42, 6, 6, 'F');
  doc.setTextColor(166, 106, 70);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Total Paid (${payment.paymentMethod || 'Online'})`, margin + 14, y + 26);
  doc.setFontSize(14);
  doc.text(`INR ${Number(payment.finalAmount || 0).toLocaleString()}`, pageWidth - margin - 14, y + 26, {
    align: 'right'
  });

  y += 66;
  doc.setTextColor(115, 115, 115);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Payment Gateway: ${payment.gateway || 'SkillLink Pay'}`, margin, y);
  if (payment.razorpayPaymentId) {
    y += 14;
    doc.text(`Transaction Reference: ${payment.razorpayPaymentId}`, margin, y);
  }

  y += 30;
  doc.setDrawColor(229, 231, 235);
  doc.line(margin, y, pageWidth - margin, y);
  y += 18;
  doc.setFontSize(8.5);
  doc.text('Thank you for using SkillLink – Connecting Skilled Workers with Customers.', pageWidth / 2, y, {
    align: 'center'
  });

  doc.save(`${payment.invoiceNumber || 'SkillLink-Invoice'}.pdf`);
};
