/**
 * src/components/ui/PriceCell.tsx
 *
 * Handles the real-time price display and smooth color transition
 * (Green for increase, Red for decrease, fading back to Gray).
 */
import React, { memo, useState, useEffect } from 'react';

interface PriceCellProps {
  price: number;
  lastPrice: number;
}

/**
 * Formats a number as a currency string.
 * @param value The numeric price.
 * @param decimals Fixed decimals (higher for low-priced tokens).
 * @returns Formatted string, e.g., "$150.23" or "<$0.0001".
 */
const formatCurrency = (value: number, decimals: number): string => {
  if (value === 0) return '$0.00';
  if (value < 0.0001 && value > 0) return `<$0.0001`;
  // Ensure the decimal value is respected, even for low-priced tokens
  return `$${value.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

export const PriceCell: React.FC<PriceCellProps> = memo(({ price, lastPrice }) => {
  const [color, setColor] = useState('text-gray-300');

  // Determine decimal places dynamically: 6 for tiny prices, 2 otherwise
  const decimals = price < 1 ? 6 : 2;

  useEffect(() => {
    if (price > lastPrice) {
      // Price increased -> Flash Green
      setColor('text-green-400 transition-colors duration-500');
    } else if (price < lastPrice) {
      // Price decreased -> Flash Red
      setColor('text-red-400 transition-colors duration-500');
    }

    // Timer to fade the color back to neutral gray
    const timer = setTimeout(() => {
      setColor('text-gray-300 transition-colors duration-1000');
    }, 700); // 700ms flash, 1000ms fade back

    return () => clearTimeout(timer);
  }, [price, lastPrice]);

  return (
    <span className={`font-mono text-right ${color} w-full inline-block min-w-[70px]`}>
      {formatCurrency(price, decimals)}
    </span>
  );
});

PriceCell.displayName = 'PriceCell';