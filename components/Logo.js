export default function Logo({ size = 34, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 42 C16 38 1 11 8 4 C14 -1 24 20 24 42 Z"
        fill={light ? '#C9D8CC' : '#81B29A'}
      />
      <path
        d="M24 42 C32 38 47 11 40 4 C34 -1 24 20 24 42 Z"
        fill={light ? '#E07A5F' : '#E07A5F'}
        fillOpacity=".92"
      />
    </svg>
  );
}
