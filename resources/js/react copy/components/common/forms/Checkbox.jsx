import React from "react";
import { Check } from "lucide-react";

const TEXT_SIZES = {
  sm: "text-sm",
  base: "text-base",
  lg: "text-lg",
  xl: "text-xl",
};

const TEXT_COLORS = {
  black: "text-black",
  gray: "text-gray-600",
  blue: "text-blue-600",
  red: "text-red-600",
  green: "text-green-600",
};

export default function Checkbox({
  label,
  name,
  checked = false,
  onChange,
  disabled = false,

  // 👇 estilo
  textSize = "base",
  textColor = "black", // si envías label custom con <span> este color no afecta.
}) {
  return (
    <label
      className={`
        flex items-center gap-3 cursor-pointer select-none group
        ${TEXT_SIZES[textSize] || ""}
        ${TEXT_COLORS[textColor] || ""}
        ${disabled ? "opacity-50 cursor-not-allowed" : ""}
      `}
      style={{ transition: 'all 0.3s ease' }}
    >
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          disabled={disabled}
          style={{
            position: 'absolute',
            opacity: 0,
            cursor: disabled ? 'not-allowed' : 'pointer',
            height: '100%',
            width: '100%',
            zIndex: 2,
            margin: 0
          }}
        />
        {/* Contenedor Gráfico Custom */}
        <div 
          style={{
            width: '22px',
            height: '22px',
            borderRadius: '6px',
            border: `2px solid ${checked ? '#00d1ff' : '#555'}`,
            backgroundColor: checked ? 'rgba(0, 209, 255, 0.15)' : 'rgba(0,0,0,0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: checked ? '0 0 10px rgba(0, 209, 255, 0.3)' : 'none'
          }}
        >
          {/* El check interno */}
          <div style={{ 
            opacity: checked ? 1 : 0, 
            transform: checked ? 'scale(1)' : 'scale(0.5)', 
            transition: 'all 0.2s ease' 
          }}>
            <Check size={16} color="#00d1ff" strokeWidth={3} />
          </div>
        </div>
      </div>

      <span style={{ 
          fontWeight: checked ? '600' : 'normal', 
          transition: 'all 0.2s ease',
          opacity: checked ? 1 : 0.8
      }}>
        {label}
      </span>
    </label>
  );
}
