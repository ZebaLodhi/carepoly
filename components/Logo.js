export default function Logo({ size = 34, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 43C10 39 5 24 8 8c14 3 19 18 16 35z" fill={light ? '#C9D8CC' : '#81B29A'}/>
      <path d="M24 43c14-4 19-19 16-35-14 3-19 18-16 35z" fill={light ? '#F8DDD0' : '#E07A5F'} fillOpacity=".92"/>
    </svg>
  );
}
