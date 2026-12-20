export default function Landscape() {
  return (
    <svg
      className="art"
      aria-hidden="true"
      viewBox="0 0 850 395"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="sky" x2=".2" y2="1">
          <stop stopColor="#b5dafe" />
          <stop offset=".75" stopColor="#edf5ff" />
        </linearGradient>
        <linearGradient id="fog">
          <stop stopColor="#edf5ff" />
          <stop offset=".38" stopColor="#edf5ff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="rock" x2=".6" y2="1">
          <stop stopColor="#5682e2" />
          <stop offset="1" stopColor="#243f98" />
        </linearGradient>
        <pattern
          id="trees"
          width="26"
          height="78"
          patternUnits="userSpaceOnUse"
        >
          <path
            fill="#142c69"
            d="M7 0 2 27h2L0 49h3L0 64h5v14h4V64h5l-4-18h3L9 27h3zM20 28l-5 27h2l-4 20h13l-4-20h3z"
          />
        </pattern>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".63"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path fill="url(#sky)" d="M0 0h850v395H0z" />
      <circle cx="627" cy="130" r="91" fill="#f6faff" opacity=".25" />
      <circle cx="627" cy="130" r="73" fill="#fff9df" />
      <g fill="#fff" opacity=".76">
        <path d="M147 143q44-4 69-9 26-26 60-14 48-60 93 3 37-9 65 14l63 6zM640 160q27-7 48-6 30-22 58-13 54-57 95 4l26 16zM405 76q30-5 39-9 16-15 33-5 17-1 23 8l32 6z" />
      </g>
      <path
        fill="#b2cefb"
        d="m0 270 170-51 95 6 116-56 34 15 40-25 155 63 110-32 50 4 80-45v246H0z"
      />
      <path
        fill="#83a9ec"
        d="m0 311 222-104 52 11 27-9 39 15 55-23 96 38 137-32 66 14 94-45 62 9v210H0z"
      />
      <path d="M535 130V62" stroke="#203978" strokeWidth="3" />
      <path
        fill="#fa6135"
        d="M536 62c25-11 37 13 68 3l-14 15 8 10c-26 10-41-13-62-4z"
      />
      <path
        fill="#668fe4"
        d="m190 360 149-98 48-11 56-54 19-2 48-54 26-20 39 38 29 19 54 69 115 113z"
      />
      <path
        fill="url(#rock)"
        d="m536 121 39 38 29 19 54 69 115 113H356l122-110-7-17 42-50-13 1z"
      />
      <path
        fill="#ecf6ff"
        d="m410 229 33-32 19-2 48-54 26-20 39 38 29 19 34 44-52-38 9 24-57-60-16 41-10-15-43 45 7-18-19 10-10-1z"
      />
      <path fill="#3c65c4" d="m850 198-64 19-41 33-107 9-217 115h429z" />
      <path fill="#3961bd" d="M0 252q100-56 212-18t141 47l141 49v65H0z" />
      <path
        fill="#204697"
        d="M850 225q-77 20-159 67L510 340q-200-21-290-58T0 300v95h850z"
      />
      <path fill="#152e6e" d="M850 269 679 312 560 337l-158 11L0 310v85h850z" />
      <path
        fill="url(#trees)"
        d="M627 312h223v61H627zM751 234h99v83h-99zM222 312h120v67H222z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="3.5"
        strokeDasharray="4 9"
        strokeLinecap="round"
        d="M296 357Q225 316 414 294T482 242Q433 236 501 207T535 132"
      />
      {[
        [410, 295],
        [484, 242],
        [510, 202],
      ].map(([x, y]) => (
        <circle
          key={x}
          cx={x}
          cy={y}
          r="6"
          stroke="#fff"
          strokeWidth="3"
          fill="#ff804c"
        />
      ))}
      <path
        fill="none"
        stroke="#2d4578"
        strokeWidth="2.2"
        strokeLinecap="round"
        d="M374 85q9-1 13 5 3-7 12-8m-52 21q6-2 11 4 2-5 9-7m39 10q6-1 10 3 1-5 7-6"
      />
      <path filter="url(#grain)" opacity=".09" d="M0 0h850v395H0z" />
      <path fill="url(#fog)" d="M0 0h850v395H0z" />
    </svg>
  );
}
