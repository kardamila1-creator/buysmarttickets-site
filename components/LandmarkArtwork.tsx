import React from 'react';
import type { CityData, LandmarkArtworkType } from '../types';

interface LandmarkVisualProps {
  city: CityData;
  className?: string;
  priority?: boolean;
}

function renderVibrantLandmark(type: LandmarkArtworkType) {
  switch (type) {
    case 'krakow':
      // Wawel Castle & Cloth Hall Spires
      return (
        <g>
          <circle cx="242" cy="40" r="24" fill="#FDE047" opacity="0.96" />
          <circle cx="242" cy="40" r="38" fill="#FEF08A" opacity="0.25" />
          <path d="M0 154 Q150 144 300 154 L300 190 L0 190 Z" fill="#0284C7" opacity="0.78" />
          <path d="M0 142 Q120 124 300 142 L300 158 L0 158 Z" fill="#10B981" opacity="0.85" />
          {/* Wawel Brick Towers & Cloth Hall */}
          <rect x="44" y="88" width="196" height="58" fill="#FEF3C7" opacity="0.96" />
          <rect x="34" y="54" width="34" height="92" fill="#FDE68A" />
          <polygon points="51,22 30,54 72,54" fill="#DC2626" />
          <rect x="132" y="42" width="36" height="104" fill="#FFFBEB" />
          <polygon points="150,12 126,42 174,42" fill="#B91C1C" />
          <polygon points="210,48 190,88 230,88" fill="#EA580C" />
          <g fill="#7C2D12" opacity="0.82">
            <rect x="78" y="108" width="14" height="28" rx="7" />
            <rect x="102" y="108" width="14" height="28" rx="7" />
            <rect x="142" y="64" width="16" height="24" rx="8" />
            <rect x="180" y="108" width="14" height="28" rx="7" />
            <rect x="204" y="108" width="14" height="28" rx="7" />
          </g>
        </g>
      );
    case 'dubrovnik':
      // Adriatic Terracotta Old Town Walls & Sea
      return (
        <g>
          <circle cx="244" cy="42" r="24" fill="#FDE047" opacity="0.96" />
          <path d="M0 146 Q150 134 300 146 L300 190 L0 190 Z" fill="#0284C7" opacity="0.88" />
          <path d="M24 162 L92 162 M172 170 L256 170" stroke="#7DD3FC" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          {/* Limestone fortress walls */}
          <rect x="28" y="104" width="244" height="44" fill="#FEF3C7" opacity="0.96" />
          <rect x="18" y="76" width="44" height="72" fill="#FDE68A" />
          <rect x="236" y="72" width="46" height="76" fill="#FDE68A" />
          {/* Terracotta Old Town Rooftops */}
          <polygon points="74,82 114,82 104,104 64,104" fill="#EA580C" />
          <polygon points="118,74 176,74 166,104 108,104" fill="#DC2626" />
          <polygon points="178,84 226,84 218,104 170,104" fill="#F97316" />
          <rect x="140" y="42" width="20" height="44" fill="#FFFBEB" />
          <polygon points="150,22 136,42 164,42" fill="#EA580C" />
        </g>
      );
    case 'copenhagen':
      // Nyhavn Colorful Harbor Houses & Ships
      return (
        <g>
          <circle cx="62" cy="40" r="22" fill="#FDE047" opacity="0.96" />
          <path d="M0 150 L300 150 L300 190 L0 190 Z" fill="#0284C7" opacity="0.86" />
          <rect x="24" y="88" width="48" height="64" fill="#F43F5E" />
          <polygon points="48,64 22,88 74,88" fill="#7F1D1D" />
          <rect x="74" y="76" width="52" height="76" fill="#F59E0B" />
          <polygon points="100,52 72,76 128,76" fill="#1E293B" />
          <rect x="128" y="86" width="48" height="66" fill="#10B981" />
          <polygon points="152,62 126,86 178,86" fill="#0F172A" />
          <rect x="178" y="72" width="52" height="80" fill="#3B82F6" />
          <polygon points="204,48 176,72 232,72" fill="#1E3A8A" />
          <rect x="232" y="90" width="46" height="62" fill="#FBBF24" />
          <polygon points="255,68 230,90 280,90" fill="#B45309" />
          <g fill="#FFFBEB" opacity="0.92">
            <rect x="38" y="102" width="10" height="14" />
            <rect x="52" y="102" width="10" height="14" />
            <rect x="86" y="92" width="10" height="14" />
            <rect x="104" y="92" width="10" height="14" />
            <rect x="142" y="100" width="10" height="14" />
            <rect x="190" y="90" width="10" height="14" />
            <rect x="208" y="90" width="10" height="14" />
            <rect x="244" y="104" width="10" height="14" />
          </g>
          {/* Canal Sailboat Mast */}
          <rect x="110" y="114" width="3" height="44" fill="#FFFBEB" />
          <polygon points="113,116 138,144 113,144" fill="#FFFFFF" opacity="0.92" />
          <path d="M90 156 L146 156 L138 168 L98 168 Z" fill="#7C2D12" />
        </g>
      );
    case 'seville':
      // Plaza de España & La Giralda Bell Tower
      return (
        <g>
          <circle cx="240" cy="42" r="26" fill="#FDE047" opacity="0.96" />
          <circle cx="240" cy="42" r="40" fill="#FDBA74" opacity="0.28" />
          <path d="M0 154 Q150 144 300 154 L300 190 L0 190 Z" fill="#0EA5E9" opacity="0.82" />
          {/* Curved Plaza colonnade + Giralda Tower */}
          <rect x="34" y="106" width="232" height="50" fill="#FEF3C7" opacity="0.95" />
          <rect x="128" y="36" width="44" height="120" fill="#FDE68A" />
          <polygon points="150,12 134,36 166,36" fill="#EA580C" />
          <rect x="34" y="84" width="28" height="72" fill="#F59E0B" />
          <polygon points="48,66 32,84 64,84" fill="#B91C1C" />
          <rect x="238" y="84" width="28" height="72" fill="#F59E0B" />
          <polygon points="252,66 236,84 268,84" fill="#B91C1C" />
          <g fill="#9A3412" opacity="0.8">
            <rect x="76" y="122" width="14" height="26" rx="7" />
            <rect x="100" y="122" width="14" height="26" rx="7" />
            <rect x="186" y="122" width="14" height="26" rx="7" />
            <rect x="210" y="122" width="14" height="26" rx="7" />
            <rect x="142" y="54" width="16" height="26" rx="8" />
          </g>
        </g>
      );
    case 'singapore':
      // Marina Bay Sands & Gardens by the Bay Supertrees
      return (
        <g>
          <circle cx="244" cy="40" r="22" fill="#FDE047" opacity="0.96" />
          <path d="M0 156 L300 156 L300 190 L0 190 Z" fill="#0284C7" opacity="0.82" />
          <rect x="46" y="64" width="26" height="94" fill="#FFFBEB" opacity="0.95" />
          <rect x="96" y="64" width="26" height="94" fill="#FFFBEB" opacity="0.95" />
          <rect x="146" y="64" width="26" height="94" fill="#FFFBEB" opacity="0.95" />
          <path d="M26 48 Q114 40 194 48 L188 64 L32 64 Z" fill="#F59E0B" />
          {/* Supertrees */}
          <path d="M222 158 L230 100 L238 158 Z" fill="#DB2777" />
          <ellipse cx="230" cy="96" rx="34" ry="12" fill="#10B981" />
          <path d="M264 158 L270 118 L276 158 Z" fill="#EC4899" />
          <ellipse cx="270" cy="114" rx="22" ry="9" fill="#34D399" />
        </g>
      );
    case 'bangkok':
      // Wat Arun & Golden Grand Palace Spires on Chao Phraya
      return (
        <g>
          <circle cx="64" cy="42" r="24" fill="#FDE047" opacity="0.96" />
          <path d="M0 152 Q150 142 300 152 L300 190 L0 190 Z" fill="#0284C7" opacity="0.84" />
          <polygon points="150,18 136,84 164,84" fill="#FDE047" />
          <polygon points="150,62 112,154 188,154" fill="#F59E0B" />
          <polygon points="90,68 72,154 108,154" fill="#FEF08A" />
          <polygon points="210,68 192,154 228,154" fill="#FEF08A" />
          <rect x="122" y="130" width="56" height="24" fill="#FFFFFF" opacity="0.9" />
        </g>
      );
    case 'cairo':
      // Great Pyramids of Giza & Desert Golden Sun
      return (
        <g>
          <circle cx="236" cy="44" r="28" fill="#FDE047" opacity="0.98" />
          <circle cx="236" cy="44" r="44" fill="#FEF08A" opacity="0.28" />
          <path d="M0 164 L300 164 L300 190 L0 190 Z" fill="#D97706" opacity="0.88" />
          <polygon points="96,46 14,174 178,174" fill="#FBBF24" />
          <polygon points="96,46 96,174 178,174" fill="#D97706" />
          <polygon points="190,74 122,174 258,174" fill="#FDE047" />
          <polygon points="190,74 190,174 258,174" fill="#EA580C" opacity="0.92" />
          <polygon points="254,114 216,174 292,174" fill="#F59E0B" />
        </g>
      );
    case 'sydney':
      // Sydney Opera House Sails & Harbour
      return (
        <g>
          <circle cx="242" cy="42" r="24" fill="#FDE047" opacity="0.96" />
          <path d="M0 150 Q150 142 300 150 L300 190 L0 190 Z" fill="#0284C7" opacity="0.88" />
          <path d="M36 150 Q80 62 128 150 Z" fill="#FFFFFF" opacity="0.98" />
          <path d="M98 150 Q148 38 202 150 Z" fill="#FFFBEB" />
          <path d="M168 150 Q212 78 258 150 Z" fill="#FFFFFF" opacity="0.94" />
          <rect x="28" y="146" width="244" height="10" fill="#E2E8F0" />
        </g>
      );
    case 'rio':
      // Sugarloaf & Christ the Redeemer overlooking Guanabara Bay
      return (
        <g>
          <circle cx="240" cy="42" r="24" fill="#FDE047" opacity="0.96" />
          <path d="M0 160 L300 160 L300 190 L0 190 Z" fill="#0284C7" opacity="0.85" />
          <path d="M0 166 Q76 86 150 116 Q226 84 300 166 Z" fill="#10B981" />
          <rect x="144" y="60" width="12" height="58" fill="#FFFFFF" />
          <rect x="114" y="68" width="72" height="10" rx="4" fill="#FFFFFF" />
          <circle cx="150" cy="52" r="8" fill="#FFFFFF" />
        </g>
      );
    case 'marrakech':
      // Koutoubia Minaret & Terracotta Medina Arches
      return (
        <g>
          <circle cx="62" cy="44" r="24" fill="#FDE047" opacity="0.96" />
          <rect x="28" y="88" width="244" height="102" fill="#EA580C" opacity="0.94" />
          <path d="M104 190 L104 132 C104 94, 188 94, 188 132 L188 190 Z" fill="#1E3A8A" />
          <rect x="208" y="38" width="38" height="152" fill="#C2410C" />
          <polygon points="227,18 208,38 246,38" fill="#FDE047" />
          <g fill="#FDE68A" opacity="0.9">
            <rect x="46" y="114" width="16" height="28" rx="8" />
            <rect x="74" y="114" width="16" height="28" rx="8" />
          </g>
        </g>
      );
    case 'kyoto':
      // Fushimi Inari Vermilion Torii & Mount Fuji glow
      return (
        <g>
          <circle cx="150" cy="68" r="36" fill="#FDE047" opacity="0.96" />
          <path d="M0 156 Q150 132 300 156 L300 190 L0 190 Z" fill="#065F46" opacity="0.85" />
          <rect x="56" y="46" width="188" height="16" rx="5" fill="#DC2626" />
          <rect x="76" y="76" width="148" height="12" fill="#EF4444" />
          <rect x="92" y="60" width="16" height="130" fill="#B91C1C" />
          <rect x="192" y="60" width="16" height="130" fill="#B91C1C" />
        </g>
      );
    case 'toronto':
      // CN Tower & Lake Ontario Skyline
      return (
        <g>
          <circle cx="66" cy="42" r="24" fill="#FDE047" opacity="0.96" />
          <path d="M0 158 L300 158 L300 190 L0 190 Z" fill="#0284C7" opacity="0.84" />
          <rect x="145" y="12" width="10" height="148" fill="#FFFBEB" />
          <ellipse cx="150" cy="60" rx="28" ry="11" fill="#F59E0B" />
          <rect x="50" y="106" width="38" height="54" fill="#1E3A8A" opacity="0.9" />
          <rect x="94" y="88" width="36" height="72" fill="#0F172A" opacity="0.86" />
          <rect x="172" y="92" width="38" height="68" fill="#0F172A" opacity="0.86" />
          <rect x="216" y="112" width="36" height="48" fill="#1E3A8A" opacity="0.9" />
        </g>
      );
    case 'losangeles':
    default:
      // Griffith Observatory & California Palm Trees
      return (
        <g>
          <circle cx="150" cy="52" r="32" fill="#FDE047" opacity="0.96" />
          <path d="M0 148 Q150 114 300 148 L300 190 L0 190 Z" fill="#065F46" opacity="0.85" />
          <rect x="112" y="104" width="76" height="46" fill="#FFFBEB" />
          <path d="M122 104 C122 68, 178 68, 178 104 Z" fill="#F59E0B" />
          <rect x="44" y="92" width="6" height="66" fill="#78350F" />
          <ellipse cx="47" cy="90" rx="20" ry="8" fill="#10B981" />
          <rect x="248" y="92" width="6" height="66" fill="#78350F" />
          <ellipse cx="251" cy="90" rx="20" ry="8" fill="#10B981" />
        </g>
      );
  }
}

export const LandmarkVisual: React.FC<LandmarkVisualProps> = ({
  city,
  className = '',
  priority = false,
}) => {
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [city.image]);

  if (city.image && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden ${className}`}
        style={{
          background: `linear-gradient(135deg, ${city.palette.bgFrom}, ${city.palette.bgVia})`,
        }}
      >
        <img
          src={city.image}
          alt={`${city.name} — ${city.landmark}`}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchPriority={priority ? 'high' : 'auto'}
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover brightness-[1.06] contrast-[1.06] saturate-[1.24] transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(145deg, ${city.palette.bgFrom} 0%, ${city.palette.bgVia} 50%, ${city.palette.bgTo} 100%)`,
      }}
      aria-label={`${city.name} — ${city.landmark}`}
    >
      <svg
        viewBox="0 0 300 190"
        preserveAspectRatio="xMidYMax slice"
        className="h-full w-full transition-transform duration-500 group-hover:scale-105"
        aria-hidden="true"
      >
        {renderVibrantLandmark(city.artworkType || 'krakow')}
      </svg>
    </div>
  );
};
