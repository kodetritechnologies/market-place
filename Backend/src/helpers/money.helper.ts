export function calculateBasisPoints(amountPaise: number, bps: number): number {
  if (!Number.isInteger(amountPaise) || !Number.isInteger(bps)) {
    throw new Error('Money calculations require integer minor units and integer basis points');
  }
  return Math.floor((amountPaise * bps + 5000) / 10000);
}

export function computeQuotationTotals(
  lineItems: Array<{ quantity: number; unit_price_paise: number }>,
  taxRateBps: number,
  discountPaise: number
) {
  const subtotal_paise = lineItems.reduce((acc, item) => {
    const qty = Math.max(1, Math.trunc(item.quantity));
    const unit = Math.max(0, Math.trunc(item.unit_price_paise));
    return acc + qty * unit;
  }, 0);

  const boundedDiscount = Math.min(subtotal_paise, Math.max(0, Math.trunc(discountPaise)));
  const taxable_paise = Math.max(0, subtotal_paise - boundedDiscount);
  const tax_paise = calculateBasisPoints(taxable_paise, Math.max(0, Math.trunc(taxRateBps)));
  const total_paise = taxable_paise + tax_paise;

  return { subtotal_paise, discount_paise: boundedDiscount, tax_paise, total_paise };
}
