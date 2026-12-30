// Decorative storefront shared by sign-in and registration.
export default function ShopIllustration() {
  return (
    <svg viewBox="0 0 500 288" className="w-full max-w-[470px] mx-auto" aria-hidden="true">
      <circle cx="250" cy="159" r="144" fill="#fff" opacity=".065" />
      <g fill="none" stroke="#95bdff" strokeWidth="2" opacity=".55">
        <path d="M5 263h490M45 263V125h50v138M34 125h68l-7-15H49zM404 263V87h47v176M427 87V64h-23v23M455 149h31v114M8 263V183h37M60 140h12v21H60zM419 111h14v22h-14zM419 146h14v22h-14zM14 197h15v28H14zM40 62q13-10 26 0 12-10 22 0M381 38q10-9 22 0 10-9 20 0" />
      </g>
      <g stroke="#112e71" strokeWidth="3.5" strokeLinejoin="round">
        <rect x="105" y="99" width="290" height="163" fill="#ffedc2" />
        <path fill="#93c5fd" d="M125 145h146v81H125zM295 145h78v117h-78z" />
        <path stroke="#e0f2fe" d="m142 193 32-32m-15 36 25-25m142 15 21-21m-13 32 22-22" />
        <path d="M198 146v80M306 203v15" fill="none" />
        <rect x="112" y="219" width="171" height="13" rx="4" fill="#ffb837" />
        <rect x="100" y="253" width="300" height="11" rx="4" fill="#eff6ff" />
        <rect x="111" y="48" width="278" height="42" rx="8" fill="#ebf4ff" />
        <rect x="178" y="31" width="144" height="55" rx="10" fill="#153b97" />
        {Array.from({ length: 9 }, (_, i) => (
          <path
            key={i}
            fill={i % 2 ? "#fff9eb" : "#ffbf36"}
            d={`M${111 + i * 30.89} 82h30.89L${88 + (i + 1) * 36} 116q-18 32-36 0Z`}
          />
        ))}
        <g fill="#fff">
          <path d="M215 190h34v13q0 15-17 15t-17-15zM249 194q21-1 0 15" />
          <path d="M229 184q-7-7 0-13m9 13q-6-7 0-13" fill="none" />
        </g>
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <rect
              x={132 + i * 20}
              y="196"
              width="17"
              height="23"
              rx="4"
              fill={i === 1 ? "#ffb837" : "#fff"}
            />
            <path d={`M${133 + i * 20} 201h15`} />
          </g>
        ))}
        {[62, 403].map((x) => (
          <g key={x} transform={"translate(" + x + " 225)"}>
            <path fill="#31c6a6" d="M15 0C-34-22-3-54 14-12 3-73 42-64 21-9 48-58 61-18 19 0Z" />
            <path fill="#ffbf36" d="M-2 0h40l-6 37H4Z" />
          </g>
        ))}
      </g>
      <text x="250" y="65" textAnchor="middle" fontWeight="bold" fill="white" fontSize="21">
        Dukankhata
      </text>
    </svg>
  );
}
