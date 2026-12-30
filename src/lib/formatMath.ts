const SUP_DIGITS: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '-': '⁻',
  '+': ''
};

/** 将指数转为人类日常阅读的 Unicode 上标数字（如 -15 → ⁻¹⁵） */
export function toSup(num: number): string {
  return String(num)
    .split('')
    .map((ch) => SUP_DIGITS[ch] ?? ch)
    .join('');
}

/**
 * 人类可读科学计数法：输出 `4.14×10⁻¹⁵`、`9.6×10⁷`，杜绝机器符号 `4.14e-15` / `9.6e+7`。
 */
export function formatSci(value: number, digits = 2): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e4 || abs < 1e-2) {
    const exp = Math.floor(Math.log10(abs));
    const mant = value / Math.pow(10, exp);
    return `${mant.toFixed(digits)}×10${toSup(exp)}`;
  }
  return value.toFixed(digits);
}
