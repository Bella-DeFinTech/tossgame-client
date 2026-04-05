export const formatNumber = (input: number | string): string => {
  // Convert input to number if string
  const num = typeof input === 'string' ? parseFloat(input) : input;
  if (isNaN(num)) return '0';

  // Handle negative number
  const isNegative = num < 0;
  const absNum = Math.abs(num);
  
  let result: string;
  if (absNum >= 1000000000) {
    result = Number((absNum / 1000000000).toFixed(2)) + 'B';
  } else if (absNum >= 1000000) {
    result = Number((absNum / 1000000).toFixed(2)) + 'M';
  } else if (absNum >= 1000) {
    result = Number((absNum / 1000).toFixed(2)) + 'K';
  } else {
    result = Number(absNum.toFixed(7)).toString();
  }

  return isNegative ? '-' + result : result;
};

/**
 * Convert uint256 (BigInt) to readable number
 * @param value BigInt value
 * @param decimals Precision, default 18
 * @param formatK Whether to format as K/M/B form
 */
export const formatUnits = (value: bigint, decimals: number = 18, formatK: boolean = true): string => {
  if (value === BigInt(0)) return "0";

  const str = value.toString();
  const length = str.length;

  let result: number;
  if (length <= decimals) {
    // Less than precision, all decimal places
    result = Number(`0.${'0'.repeat(decimals - length)}${str}`);
  } else {
    // Greater than precision, need to split integer and decimal parts
    const integerPart = str.slice(0, -decimals);
    const decimalPart = str.slice(-decimals);
    result = Number(`${integerPart}.${decimalPart}`);
  }

  return formatK ? formatNumber(result) : result.toFixed(2);
};

export const shortenAddress = (address: string, num: number = 6) => {
  if (!address) return '';
  return `${address.slice(0, num)}.....${address.slice(0-num)}`;
};