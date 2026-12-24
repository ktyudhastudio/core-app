import { cn } from "@helpers/cn";

/** Ilustrasi panel auth (animasi di styles/index.css, kelas .auth-art) */
export default function AuthArt({ className }: { className?: string }) {
  return (
    <div className={cn("auth-art", className)} aria-hidden="true">
      <svg viewBox="0 0 520 420" fill="none" stroke="var(--ink)" strokeWidth="1.25" strokeLinejoin="round" strokeLinecap="round">
        <path d="M108 336 V160 A152 152 0 0 1 412 160 V336 Z" fill="#F4E8D6" />
        <path d="M260 8 V336 M108 214 H412" strokeOpacity="0.35" />
        <g className="lamp">
          <path d="M300 14 V58" />
          <path d="M276 78 A24 22 0 0 1 324 78 Z" fill="#F3D88E" />
          <path d="M294 78 A6 6 0 0 0 306 78" fill="#fff" />
        </g>
        <g className="plant">
          <path d="M452 312 C446 280 430 262 414 254 C430 270 438 290 448 314" fill="#9DB89A" />
          <path d="M456 312 C458 276 474 252 492 246 C480 266 470 290 462 314" fill="#B5CBB1" />
          <path d="M454 312 C452 272 458 236 452 214 C468 240 466 280 458 314" fill="#9DB89A" />
        </g>
        <path d="M436 312 H476 L470 336 H442 Z" fill="#D97862" />
        <g className="rina">
          <path d="M150 340 C150 302 158 280 174 274 L202 274 C218 280 226 302 226 340 Z" fill="#D97862" />
          <path d="M181 254 C181 262 180 269 176 277 L200 277 C196 269 195 262 195 254 Z" fill="#E9B993" />
          <path d="M178 276 Q188 284 198 276" />
          <g transform="translate(0 12)">
            <g className="rina-head">
              <ellipse cx="190" cy="226" rx="14.5" ry="18" fill="#E9B993" />
              <path d="M203 224 L206.5 231 L203 232.5" />
              <path d="M172 246 C167 226 169 205 186 201 C201 198 209 206 207 216 C199 211 190 214 186 222 C183 230 184 241 187 248 C181 251 175 250 172 246 Z" fill="#3A2C2A" />
            </g>
          </g>
          <path d="M210 282 C226 288 236 298 232 306 L220 308 C218 300 212 294 204 292 Z" fill="#D97862" />
        </g>
        <g className="bayu">
          <path d="M292 340 C292 302 300 280 316 274 L344 274 C360 280 368 302 368 340 Z" fill="#fff" />
          <path d="M314 290 H346 V340 H314 Z" fill="#E8A57E" />
          <path d="M316 290 L318 276 M344 290 L342 276" />
          <path d="M322 254 C322 262 321 269 318 277 L342 277 C339 269 338 262 338 254 Z" fill="#B97E58" />
          <g transform="translate(0 12)">
            <g className="bayu-head">
              <ellipse cx="343" cy="228" rx="3" ry="4.5" fill="#B97E58" />
              <ellipse cx="330" cy="226" rx="14.5" ry="18" fill="#B97E58" />
              <path d="M317 224 L313.5 231 L317 232.5" />
              <path d="M315 222 C313 206 322 199 333 199 C344 199 348 208 345 220 C342 214 336 211 330 212 C324 211 318 214 315 222 Z" fill="#2B211F" />
              <path d="M318 236 C322 244 336 247 344 234 C342 241 336 245 330 245 C324 245 320 241 318 236 Z" fill="#2B211F" />
            </g>
          </g>
          <path d="M352 282 C368 288 380 298 378 306 L366 308 C366 300 360 294 350 292 Z" fill="#fff" />
        </g>
        <rect x="222" y="262" width="78" height="70" rx="5" fill="#fff" />
        <path d="M252 290 L261 285 L270 290 L261 295 Z M252 297 L261 302 L270 297" stroke="var(--brand)" />
        <ellipse cx="224" cy="306" rx="6" ry="5" fill="#E9B993" />
        <path d="M392 308 Q404 308 402 318 Q400 326 390 324" />
        <path d="M366 300 H394 L390 334 H370 Z" fill="#F3D88E" />
        <ellipse cx="370" cy="314" rx="6" ry="5" fill="#B97E58" />
        <path className="steam s1" d="M374 292 Q370 284 375 278 Q380 272 376 264" />
        <path className="steam s2" d="M384 292 Q380 284 385 278 Q390 272 386 264" />
        <path d="M36 336 H484 V348 H36 Z" fill="#E8B865" />
        <path d="M64 348 V414 M456 348 V414" />
        <g className="card">
          <rect x="24" y="70" width="168" height="100" fill="#fff" />
          <text x="38" y="92" className="t-small">Messages today</text>
          <text x="38" y="112" className="t-big">1,940</text>
          <path className="area" d="M38 158 C58 154 70 144 88 146 S116 152 132 138 S160 128 178 120 V160 H38 Z" fill="var(--brand)" fillOpacity="0.14" stroke="none" />
          <path className="line" pathLength={1} d="M38 158 C58 154 70 144 88 146 S116 152 132 138 S160 128 178 120" stroke="var(--brand)" strokeWidth="1.5" />
        </g>
        <g className="tag">
          <rect x="350" y="96" width="140" height="28" fill="#fff" />
          <rect x="361" y="105" width="10" height="10" fill="#F3D88E" />
          <text x="378" y="114" className="t-tag">Code delivered</text>
        </g>
      </svg>
    </div>
  );
}
