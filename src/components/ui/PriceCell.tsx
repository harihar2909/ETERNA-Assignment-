"use client";

import React, { useEffect, useState } from "react";

export const PriceCell: React.FC<{ price: number; lastPrice: number }> = ({ price, lastPrice }) => {
  const [flash, setFlash] = useState<"up" | "down" | "none">("none");

  useEffect(() => {
    if (price > lastPrice) setFlash("up");
    else if (price < lastPrice) setFlash("down");
    else setFlash("none");

    if (price !== lastPrice) {
      const t = setTimeout(() => setFlash("none"), 650);
      return () => clearTimeout(t);
    }
  }, [price, lastPrice]);

  const formatted = Math.abs(price) < 0.0001 ? "<$0.0001" : `$${price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="flex items-center justify-end">
      <div
        className={`font-mono text-sm ${
          flash === "up" ? "price-up transition-colors duration-300" : flash === "down" ? "price-down transition-colors duration-300" : "price-neutral"
        }`}
      >
        {formatted}
      </div>
    </div>
  );
};
