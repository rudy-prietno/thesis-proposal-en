// Display formatting shared by the simulations (US English number format).

export const fmtPoint = (p) => `(${p.join(', ')})`;
export const fmtSize = (s) => s.join('×');
export const litres = (mm3) => `${(mm3 / 1e6).toLocaleString('en-US', { maximumFractionDigits: 2 })} L`;
export const percent = (v, digits = 1) => `${(v * 100).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
export const rupiah = (v, digits = 0) =>
  `${v < 0 ? '−' : ''}Rp${Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
export const km = (v) => `${v.toLocaleString('en-US', { maximumFractionDigits: 2 })} km`;
export const fixed = (v, digits = 3) => v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

/** Feasibility checks, in the order and wording of the slide "item pemeriksaan kelayakan". */
export const CHECK_ORDER = ['boundary', 'non_overlap', 'orientation', 'full_support', 'fragility'];
export const CHECK_LABELS = {
  boundary: { short: 'limits', long: 'Cardboard box dimension limits' },
  non_overlap: { short: 'overlap', long: 'Overlap' },
  orientation: { short: 'orientation', long: 'Product orientation' },
  full_support: { short: 'support', long: 'Full support' },
  fragility: { short: 'fragile', long: 'Fragility' },
};
