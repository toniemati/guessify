import { useId } from 'react';

// Vinyl record cut into a "G": ring + crossbar outline, two gloss sectors, centre label.
const SHAPE = 'M61 32 A29 29 0 1 1 50.64 9.78 L39.39 23.19 A11.5 11.5 0 1 0 40.72 39.50 L32 39.5 L32 32 Z';
const GLOSS_1 = 'M32 32 L3.99 24.49 A29 29 0 0 1 15.37 8.24 Z';
const GLOSS_2 = 'M32 32 L60.01 39.51 A29 29 0 0 1 48.63 55.76 Z';
const GROOVES = [26, 23.5, 21, 18.5, 16, 13.5];

const Logo = ({ size = 40, className }: { size?: number; className?: string }) => {
    // Unique ids so several logos on one page don't share gradients/masks.
    const id = useId().replace(/:/g, '');

    return (
        <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="img" aria-label="Guessify">
            <defs>
                <radialGradient id={`${id}d`} cx="32" cy="32" r="29" gradientUnits="userSpaceOnUse">
                    <stop offset="0" stopColor="#2a2533" />
                    <stop offset="1" stopColor="#0e0c12" />
                </radialGradient>
                <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#C4B5FD" />
                    <stop offset="1" stopColor="#7C3AED" />
                </linearGradient>
                <clipPath id={`${id}c`}>
                    <path d={SHAPE} />
                </clipPath>
                <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
                    <rect width="64" height="64" fill="#fff" />
                    <circle cx="32" cy="32" r="2.2" fill="#000" />
                </mask>
            </defs>

            <g mask={`url(#${id}m)`}>
                <g clipPath={`url(#${id}c)`}>
                    <rect width="64" height="64" fill={`url(#${id}d)`} />
                    {GROOVES.map((r) => (
                        <circle key={r} cx="32" cy="32" r={r} fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth=".6" />
                    ))}
                    <path d={GLOSS_1} fill="#fff" fillOpacity=".10" />
                    <path d={GLOSS_2} fill="#fff" fillOpacity=".06" />
                </g>
                <path d={SHAPE} fill="none" stroke="#8B5CF6" strokeWidth={size < 40 ? 2.4 : 1.4} strokeLinejoin="round" />
                <circle cx="32" cy="32" r="9" fill={`url(#${id}l)`} />
            </g>
        </svg>
    );
};

export default Logo;
