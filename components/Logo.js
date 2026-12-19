export default function Logo({ size = 34, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M 23.4 46.5 C 15.4 44.2 9.4 37.9 5.9 31.3 C 2.3 22.6 1.1 11.2 3.5 1.5 C 13.3 3.7 19.2 10 22.2 16.7 C 25.9 25.8 20.9 36.7 24 46.5 Z"
        fill={light ? '#C9D8CC' : '#81B29A'}
      />
      <path
        d="M 24.6 46.5 C 33.3 43.9 39.4 36.9 42.7 29.6 C 45.7 21.1 46.6 10.7 44.5 1.5 C 34.8 3.3 29 9.7 25.8 16.1 C 22.1 25.3 21.5 36.4 23.4 46.5 Z"
        fill={light ? '#E07A5F' : '#E07A5F'}
        fillOpacity=".92"
      />
    </svg>
  );
}
