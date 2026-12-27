export type PurchaseUnit = 'un' | 'kg' | 'L' | 'pct';

export type FinancialItem = {
  planned_quantity_milli: number;
  purchased_quantity_milli: number | null;
  estimated_unit_price_cents: number | null;
  actual_unit_price_cents: number | null;
  is_purchased: number;
};

export function subtotalCents(quantityMilli: number, unitPriceCents: number): number {
  return Math.floor((quantityMilli * unitPriceCents + 500) / 1000);
}

export function summarize(items: FinancialItem[]) {
  let plannedCents = 0;
  let cartCents = 0;
  let remainingCents = 0;
  let missingPrices = 0;
  let missingRemainingPrices = 0;
  let checkedCount = 0;

  for (const item of items) {
    if (item.estimated_unit_price_cents === null) {
      missingPrices++;
      if (!item.is_purchased) missingRemainingPrices++;
    }
    else {
      const estimate = subtotalCents(item.planned_quantity_milli, item.estimated_unit_price_cents);
      plannedCents += estimate;
      if (!item.is_purchased) remainingCents += estimate;
    }
    if (item.is_purchased) {
      checkedCount++;
      if (item.purchased_quantity_milli !== null && item.actual_unit_price_cents !== null) {
        cartCents += subtotalCents(item.purchased_quantity_milli, item.actual_unit_price_cents);
      }
    }
  }

  return {
    plannedCents, cartCents, remainingCents,
    projectedCents: cartCents + remainingCents,
    missingPrices, missingRemainingPrices, checkedCount, totalCount: items.length,
  };
}

export function parseQuantity(input: string, unit: PurchaseUnit): number {
  const value = input.trim();
  const fractional = unit === 'kg' || unit === 'L';
  if (!new RegExp(fractional ? '^\\d{1,4}(?:[,.]\\d{1,3})?$' : '^\\d{1,4}$').test(value)) {
    throw new Error(fractional ? 'Informe uma quantidade positiva com até 3 casas decimais.' : 'Informe uma quantidade inteira positiva.');
  }
  const [whole, fraction = ''] = value.replace(',', '.').split('.');
  const milli = Number(whole) * 1000 + Number(fraction.padEnd(3, '0'));
  if (milli < 1 || milli > 9_999_999) throw new Error('A quantidade deve estar entre 0,001 e 9.999,999.');
  return milli;
}

export function parsePrice(input: string): number | null {
  const value = input.trim();
  if (!value) return null;
  if (!/^\d{1,5}(?:[,.]\d{1,2})?$/.test(value)) {
    throw new Error('Informe um preço válido em reais, com até 2 casas decimais.');
  }
  const [whole, fraction = ''] = value.replace(',', '.').split('.');
  return Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
}

export function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatQuantity(milli: number, unit: PurchaseUnit): string {
  const value = milli / 1000;
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${unit}`;
}

export function priceInput(cents: number | null): string {
  return cents === null ? '' : (cents / 100).toFixed(2).replace('.', ',');
}

export function quantityInput(milli: number): string {
  return String(milli / 1000).replace('.', ',');
}

export function localDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// Keep the effective calendar day independent of the device time zone.
export function displayDate(iso: string): string {
  return iso.split('-').reverse().join('/');
}

export function purchaseDateInput(value: string): string {
  const raw = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const parts = /^(\d{2})(\/?)(\d{2})\2(\d{4})$/.exec(raw);
  if (!parts) throw new Error('Informe a data no formato DD/MM/AAAA.');
  return `${parts[4]}-${parts[3]}-${parts[1]}`;
}
