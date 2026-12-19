export default function Logo({ size = 34, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 44 C6 36 -6 22 -2 12 C-4 4 0 -1 8 1 C13 2 20 10 24 44 Z"
        fill={light ? '#C9D8CC' : '#81B29A'}
      />
      <path
        d="M24 44 C42 36 54 22 50 12 C52 4 48 -1 40 1 C35 2 28 10 24 44 Z"
        fill={light ? '#E07A5F' : '#E07A5F'}
        fillOpacity=".92"
      />
    </svg>
  );
}
