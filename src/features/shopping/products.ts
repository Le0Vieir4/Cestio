import type { Product, ProductInput, ShoppingItem } from './repository.ts';

export const packageUnits = ['g', 'kg', 'ml', 'L', 'un'] as const;
export type PackageUnit = typeof packageUnits[number];

export function packageDetails(input: ProductInput) {
  const raw = input.packageSize?.trim();
  if (!raw) return { size: null, unit: null };
  const invalid = 'Informe o conteúdo da embalagem com valor positivo e até 3 casas decimais.';
  if (!/^\d+(?:[.,]\d{1,3})?$/.test(raw)) throw new Error(invalid);
  const [whole, fraction = ''] = raw.replace(',', '.').split('.');
  const size = Number(whole) * 1000 + Number(fraction.padEnd(3, '0'));
  if (!Number.isSafeInteger(size) || !size) throw new Error(invalid);
  if (!input.packageUnit || !packageUnits.includes(input.packageUnit)) throw new Error('Escolha a unidade da embalagem.');
  return { size, unit: input.packageUnit };
}

export function changesVariant(product: Product, input: ProductInput) {
  const pack = packageDetails(input);
  return product.brand !== (input.brand?.trim() || null) || product.purchase_unit !== input.unit ||
    product.package_size_milli !== pack.size || product.package_unit !== pack.unit;
}

export function productLabel(product: Product | ShoppingItem) {
  const [name, brand, size, unit] = 'snapshot_name' in product
    ? [product.snapshot_name, product.snapshot_brand, product.snapshot_package_size_milli, product.snapshot_package_unit]
    : [product.name, product.brand, product.package_size_milli, product.package_unit];
  const pack = size ? `${(size / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} ${unit}` : null;
  return [name, brand, pack].filter(Boolean).join(' · ');
}
