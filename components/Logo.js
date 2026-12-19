export default function Logo({ size = 34, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 44 C4 36 -2 18 10 6 C17 -2 24 4 24 18 Z"
        fill={light ? '#C9D8CC' : '#81B29A'}
      />
      <path
        d="M24 44 C44 36 50 18 38 6 C31 -2 24 4 24 18 Z"
        fill={light ? '#E07A5F' : '#E07A5F'}
        fillOpacity=".92"
      />
    </svg>
  );
}
