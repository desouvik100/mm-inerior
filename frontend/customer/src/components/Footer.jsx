import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin } from './Icons';
import useSettings from '../hooks/useSettings';
import SkeletonLoader from './common/SkeletonLoader';

// Social link icon components (Unicode/SVG)
function FacebookIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95C18.05 21.45 22 17.19 22 12z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path d="M12 2c2.717 0 3.056.01 4.122.06 1.065.05 1.79.217 2.428.465.66.254 1.216.598 1.772 1.153a4.908 4.908 0 0 1 1.153 1.772c.247.637.415 1.363.465 2.428.047 1.066.06 1.405.06 4.122 0 2.717-.01 3.056-.06 4.122-.05 1.065-.218 1.79-.465 2.428a4.883 4.883 0 0 1-1.153 1.772 4.915 4.915 0 0 1-1.772 1.153c-.637.247-1.363.415-2.428.465-1.066.047-1.405.06-4.122.06-2.717 0-3.056-.01-4.122-.06-1.065-.05-1.79-.218-2.428-.465a4.89 4.89 0 0 1-1.772-1.153 4.904 4.904 0 0 1-1.153-1.772c-.248-.637-.415-1.363-.465-2.428C2.013 15.056 2 14.717 2 12c0-2.717.01-3.056.06-4.122.05-1.066.217-1.79.465-2.428a4.88 4.88 0 0 1 1.153-1.772A4.897 4.897 0 0 1 5.45 2.525c.638-.248 1.362-.415 2.428-.465C8.944 2.013 9.283 2 12 2zm0 1.802c-2.67 0-2.987.01-4.04.058-.976.045-1.505.207-1.858.344-.466.182-.8.398-1.15.748-.35.35-.566.684-.748 1.15-.137.353-.3.882-.344 1.857-.048 1.054-.058 1.37-.058 4.041 0 2.67.01 2.986.058 4.04.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.684.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058 2.67 0 2.987-.01 4.04-.058.975-.045 1.504-.207 1.857-.344.466-.182.8-.399 1.15-.748.35-.35.566-.684.748-1.15.137-.353.3-.882.344-1.857.048-1.053.058-1.37.058-4.041 0-2.67-.01-2.986-.058-4.04-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 0 0-.748-1.15 3.098 3.098 0 0 0-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.053-.048-1.37-.058-4.04-.058zm0 3.063a5.135 5.135 0 1 1 0 10.27 5.135 5.135 0 0 1 0-10.27zm0 8.468a3.333 3.333 0 1 0 0-6.666 3.333 3.333 0 0 0 0 6.666zm6.538-8.671a1.2 1.2 0 1 1-2.4 0 1.2 1.2 0 0 1 2.4 0z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path d="M21.543 6.498C22 8.28 22 12 22 12s0 3.72-.457 5.502c-.254.985-.997 1.76-1.938 2.022C17.896 20 12 20 12 20s-5.893 0-7.605-.476c-.945-.266-1.687-1.04-1.938-2.022C2 15.72 2 12 2 12s0-3.72.457-5.502c.254-.985.997-1.76 1.938-2.022C6.107 4 12 4 12 4s5.896 0 7.605.476c.945.266 1.687 1.04 1.938 2.022zM10 15.5l6-3.5-6-3.5v7z" />
    </svg>
  );
}

function PinterestIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.236 2.636 7.855 6.356 9.312-.088-.791-.167-2.005.035-2.868.181-.78 1.172-4.97 1.172-4.97s-.299-.598-.299-1.482c0-1.388.806-2.428 1.808-2.428.852 0 1.265.64 1.265 1.408 0 .858-.546 2.141-.828 3.33-.236.995.499 1.806 1.476 1.806 1.772 0 3.137-1.867 3.137-4.561 0-2.386-1.715-4.054-4.163-4.054-2.837 0-4.5 2.128-4.5 4.328 0 .857.33 1.775.741 2.277a.3.3 0 0 1 .069.288l-.277 1.133c-.044.183-.146.222-.336.134-1.249-.581-2.03-2.407-2.03-3.874 0-3.154 2.292-6.052 6.608-6.052 3.469 0 6.165 2.473 6.165 5.776 0 3.447-2.173 6.22-5.19 6.22-1.013 0-1.966-.527-2.292-1.148l-.623 2.378c-.226.869-.835 1.958-1.244 2.621.937.29 1.931.446 2.962.446 5.523 0 10-4.477 10-10S17.523 2 12 2z" />
    </svg>
  );
}

// Skeleton shown while settings are loading
function FooterSkeleton() {
  return (
    <footer className="relative overflow-hidden bg-sand-light dark:bg-luxury-black text-charcoal dark:text-warm-white/90 pt-24 pb-12 border-t border-gray-200/40 dark:border-zinc-900/60">
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {Array.from({ length: 4 }).map((_, col) => (
            <div key={col} className="flex flex-col gap-3">
              <SkeletonLoader variant="text-line" count={1} />
              <SkeletonLoader variant="text-line" count={1} />
              <SkeletonLoader variant="text-line" count={1} />
            </div>
          ))}
        </div>
        <div className="border-t border-charcoal/10 dark:border-white/10 pt-8">
          <SkeletonLoader variant="text-line" count={1} />
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  const { data: settings, loading } = useSettings();
  const currentYear = new Date().getFullYear();

  if (loading) {
    return <FooterSkeleton />;
  }

  const phone = settings?.phone ?? '';
  const email = settings?.email ?? '';
  const address = settings?.address ?? '';
  const socialLinks = settings?.socialLinks ?? {};
  const footerTagline = settings?.footerTagline ?? 'Crafting premium luxury interior spaces that blend elegant editorial styling with high-performance modern living.';
  const copyrightText = settings?.copyrightText ?? `© ${currentYear} MM Interior. All rights reserved.`;

  const socials = [
    { key: 'facebook',  label: 'Facebook',  Icon: FacebookIcon,  href: socialLinks.facebook },
    { key: 'instagram', label: 'Instagram', Icon: InstagramIcon, href: socialLinks.instagram },
    { key: 'youtube',   label: 'YouTube',   Icon: YouTubeIcon,   href: socialLinks.youtube },
    { key: 'pinterest', label: 'Pinterest', Icon: PinterestIcon, href: socialLinks.pinterest },
  ].filter(s => s.href);

  return (
    <footer className="relative overflow-hidden bg-sand-light dark:bg-luxury-black text-charcoal dark:text-warm-white/90 pt-24 pb-12 border-t border-gray-200/40 dark:border-zinc-900/60">
      {/* Illustrated Premium Background */}
      <div className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden z-0 opacity-65 md:opacity-30 dark:opacity-45 md:dark:opacity-20 text-charcoal dark:text-soft-gold flex items-end justify-center">        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 360"
          className="w-full max-w-7xl h-auto object-cover min-h-[300px] animate-float-bg"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <style>{`
            @keyframes swing {
              0%, 100% { transform: rotate(-3deg); }
              50% { transform: rotate(3deg); }
            }
            @keyframes hammer {
              0%, 100% { transform: rotate(0deg); }
              50% { transform: rotate(-30deg); }
            }
            @keyframes roller {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-35px); }
            }
            @keyframes sparkle {
              0%, 100% { opacity: 0.15; transform: scale(0.85); }
              50% { opacity: 1; transform: scale(1.15); }
            }
            @keyframes float {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(-5px); }
            }
            .animate-swing-1 {
              animation: swing 6s ease-in-out infinite;
            }
            .animate-swing-2 {
              animation: swing 8s ease-in-out infinite;
            }
            .animate-hammer {
              animation: hammer 2s ease-in-out infinite;
            }
            .animate-roller {
              animation: roller 3.5s ease-in-out infinite;
            }
            .animate-sparkle-1 {
              animation: sparkle 3s ease-in-out infinite;
            }
            .animate-sparkle-2 {
              animation: sparkle 4s ease-in-out infinite 1s;
            }
            .animate-sparkle-3 {
              animation: sparkle 5s ease-in-out infinite 2s;
            }
            .animate-float-bg {
              animation: float 14s ease-in-out infinite;
            }
          `}</style>
          
          {/* Ground Line */}
          <line x1="0" y1="320" x2="1440" y2="320" />
          
          {/* 1. Designer Desk & Window (x = 20 to 120) */}
          <polygon points="35,270 125,250 125,256 35,276" />
          <path d="M50,272 L50,320 M110,257 L110,320 M50,295 L110,282" />
          <circle cx="50" cy="320" r="2" />
          <circle cx="110" cy="320" r="2" />
          {/* Laptop on desk */}
          <line x1="68" y1="270" x2="88" y2="265" strokeWidth="1.8" />
          <path d="M72,269 L80,252 L92,255 L88,272 Z" />
          {/* Blueprint roll hanging */}
          <path d="M98,275 C103,275 106,285 103,290 C100,295 94,295 94,290 Z" />
          {/* Architect Chair */}
          <path d="M140,240 C145,240 148,255 145,275 C135,275 132,275 130,275 Z" />
          <path d="M132,260 L126,260 L126,275" />
          <path d="M138,305 L125,312 M138,305 L150,312 M138,305 L138,320" />
          <circle cx="125" cy="312" r="1.5" />
          <circle cx="150" cy="312" r="1.5" />
          <circle cx="138" cy="320" r="1.5" />
          {/* Swing Arm Desk Lamp */}
          <path d="M115,252 L105,210 L125,180 L115,170" />
          <path d="M110,165 L122,175 L112,185 Z" />
          <polygon points="112,175 10,275 60,275" strokeDasharray="3 3" opacity="0.1" />
          {/* Window Frame */}
          <rect x="25" y="80" width="65" height="110" rx="2" strokeDasharray="3 3" />
          <line x1="57" y1="80" x2="57" y2="190" />
          <line x1="25" y1="130" x2="90" y2="130" />

          {/* 2. Hanging shelf with plants & vines (x = 130 to 200) */}
          <line x1="130" y1="135" x2="195" y2="135" strokeWidth="1.8" />
          <path d="M140,135 L135,145 M185,135 L190,145" />
          <rect x="140" y="115" width="6" height="20" />
          <rect x="148" y="118" width="5" height="17" />
          <path d="M162,135 L176,135 L179,120 L159,120 Z" />
          {/* Hanging vines */}
          <path d="M169,135 C166,160 156,170 161,185" />
          <path d="M169,135 C172,150 180,155 176,180" />
          {/* Vine leaves */}
          <circle cx="163" cy="148" r="2" />
          <circle cx="158" cy="160" r="2" />
          <circle cx="160" cy="172" r="2" />
          <circle cx="174" cy="146" r="2" />
          <circle cx="178" cy="158" r="2" />
          <circle cx="175" cy="170" r="2" />

          {/* Plant next to desk */}
          <path d="M148,320 L162,320 L166,298 L144,298 Z" />
          <path d="M155,298 Q144,275 140,283 M155,298 Q158,265 167,270 M155,298 Q169,284 173,293" />
          <path d="M140,283 C136,281 132,284 136,287 C140,290 144,285 140,283 Z" />
          <path d="M167,270 C170,264 176,266 173,272 C170,278 164,275 167,270 Z" />
          <path d="M173,293 C178,291 180,296 176,298 C172,300 170,295 173,293 Z" />
          
          {/* 3. Carpenter assembling table & stool (x = 210 to 330) */}
          <rect x="235" y="275" width="70" height="8" rx="1" />
          <path d="M245,283 L245,320 M295,283 L295,320 M245,302 L295,302" />
          {/* Wood Vise */}
          <rect x="230" y="278" width="6" height="18" rx="0.5" />
          <circle cx="233" cy="287" r="2" />
          {/* Step Stool */}
          <path d="M190,298 L212,298 L216,320 L186,320 Z M190,307 L212,307" />
          {/* Figure */}
          <circle cx="210" cy="248" r="7" />
          <path d="M205,241 C205,237 215,237 218,242 L224,242" strokeWidth="1.5" />
          <path d="M210,255 L210,285 M210,285 L202,320 M210,285 L218,320 M210,261 L228,272" />
          {/* Animated Hammer holding arm */}
          <g className="animate-hammer" transform-origin="210px 261px">
            <path d="M210,261 L224,251 L236,246" />
            <line x1="236" y1="246" x2="246" y2="234" strokeWidth="1.8" />
            <rect x="242" y="227" width="10" height="6" rx="1" transform="rotate(40 247 230)" />
          </g>

          {/* 4. Dining Table Set (x = 340 to 430) */}
          <polygon points="350,278 415,278 412,284 353,284" />
          <path d="M358,284 L352,320 M407,284 L413,320 M358,300 L407,300" />
          {/* Table Decanter */}
          <path d="M379,278 L379,272 L383,272 L383,278 Z" />
          <circle cx="381" cy="276" r="4.5" />
          {/* Chair Left */}
          <path d="M330,320 L335,285 L347,285 L347,320 M333,285 L347,285 M330,302 L342,302" strokeWidth={1.5} />
          <path d="M335,285 C335,268 347,268 347,285" />
          {/* Chair Right */}
          <path d="M427,320 L422,285 L410,285 L410,320 M424,285 L410,285 M427,302 L415,302" strokeWidth={1.5} />
          <path d="M422,285 C422,268 410,268 410,285" />
          
          {/* 5. Modular Kitchen & Lights (x = 450 to 600) */}
          <rect x="460" y="105" width="140" height="55" rx="2" />
          <line x1="505" y1="105" x2="505" y2="160" />
          <line x1="555" y1="105" x2="555" y2="160" />
          {/* Open cabinet plates */}
          <ellipse cx="475" cy="132" rx="2" ry="7" />
          <ellipse cx="482" cy="132" rx="2" ry="7" />
          <ellipse cx="489" cy="132" rx="2" ry="7" />
          {/* Canopy Hood */}
          <rect x="525" y="105" width="20" height="60" />
          <polygon points="515,165 555,165 565,185 505,185" />
          {/* Stove */}
          <rect x="510" y="242" width="50" height="4" />
          {/* Cabinet Bottom Counter */}
          <rect x="460" y="242" width="140" height="78" rx="2" />
          <line x1="460" y1="265" x2="600" y2="265" />
          <line x1="530" y1="265" x2="530" y2="320" />
          <line x1="480" y1="280" x2="510" y2="280" strokeWidth="1.8" />
          <line x1="550" y1="280" x2="580" y2="280" strokeWidth="1.8" />
          {/* Gooseneck Mix Faucet */}
          <path d="M472,242 L472,225 C472,220 484,220 484,225 L484,229" strokeWidth="1.5" />
          {/* Linear Chandelier */}
          <line x1="355" y1="120" x2="410" y2="120" strokeWidth="2" />
          <line x1="370" y1="0" x2="370" y2="120" />
          <line x1="395" y1="0" x2="395" y2="120" />
          <line x1="365" y1="120" x2="365" y2="140" />
          <circle cx="365" cy="142" r="3" />
          <line x1="382" y1="120" x2="382" y2="145" />
          <circle cx="382" cy="147" r="3" />
          <line x1="400" y1="120" x2="400" y2="138" />
          <circle cx="400" cy="140" r="3" />
          
          {/* 6. Living room Sofa, Mirror, Floor Lamp, TV console & Painter (x = 640 to 1030) */}
          {/* Floor Lamp */}
          <path d="M635,320 L655,320" />
          <path d="M645,320 C645,240 680,160 680,205" />
          <g className="animate-swing-1" transform-origin="680px 175px">
            <path d="M670,205 C670,195 690,195 690,205 Z" />
            <circle cx="680" cy="208" r="2" fill="currentColor" opacity="0.4" />
          </g>
          {/* Tufted Sofa (Chesterfield) */}
          <path d="M685,285 C680,270 700,270 700,285 L700,310 C700,313 685,313 685,310 Z" />
          <path d="M815,285 C820,270 800,270 800,285 L800,310 C800,313 815,313 815,310 Z" />
          <rect x="700" y="288" width="100" height="22" rx="2" />
          <rect x="700" y="265" width="100" height="23" rx="3" />
          <line x1="750" y1="265" x2="750" y2="288" />
          <circle cx="720" cy="275" r="1" />
          <circle cx="740" cy="275" r="1" />
          <circle cx="760" cy="275" r="1" />
          <circle cx="780" cy="275" r="1" />
          <line x1="708" y1="310" x2="704" y2="320" strokeWidth="1.8" />
          <line x1="792" y1="310" x2="796" y2="320" strokeWidth="1.8" />
          {/* Mirror */}
          <circle cx="750" cy="210" r="28" strokeDasharray="4 2" />
          {/* Fluted Panels */}
          <line x1="845" y1="180" x2="845" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="855" y1="180" x2="855" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="865" y1="180" x2="865" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="875" y1="180" x2="875" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="885" y1="180" x2="885" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="895" y1="180" x2="895" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="905" y1="180" x2="905" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="915" y1="180" x2="915" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="925" y1="180" x2="925" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          <line x1="935" y1="180" x2="935" y2="280" strokeWidth="0.8" strokeDasharray="2 2" />
          {/* TV Unit */}
          <rect x="845" y="282" width="110" height="38" rx="2" />
          <line x1="900" y1="282" x2="900" y2="320" />
          <rect x="855" y="295" width="35" height="13" rx="1" />
          <rect x="910" y="295" width="35" height="13" rx="1" />
          <rect x="850" y="198" width="100" height="58" rx="2" />
          <path d="M900,256 L900,282" />
          {/* Painter & wall */}
          <path d="M960,320 L974,320 L977,307 L957,307 Z" />
          <path d="M957,307 C957,301 977,301 977,307" />
          {/* Painting dashed guide */}
          <path d="M990,150 L990,215 M1000,165 L1000,230" strokeWidth="8" opacity="0.12" />
          {/* Painter figure */}
          <circle cx="1020" cy="228" r="7" />
          <path d="M1020,235 L1010,250 L1028,250 Z" />
          <path d="M1012,250 L1008,320 M1025,250 L1028,320 M1020,242 L1008,232" />
          {/* Animated Paint Roller */}
          <g className="animate-roller" transform-origin="995px 210px">
            <path d="M1008,232 L995,220 L995,202 L1003,202" strokeWidth="1.5" />
            <rect x="993" y="196" width="20" height="7" rx="1" />
            <path d="M996,203 L996,206 M1007,203 L1007,208" />
          </g>
          
          {/* 7. Scaffolding, ceiling worker & Cozy Bedroom Corner (x = 1040 to 1270) */}
          <rect x="1045" y="190" width="55" height="130" strokeWidth="1.5" />
          <line x1="1045" y1="190" x2="1100" y2="255" />
          <line x1="1100" y1="190" x2="1045" y2="255" />
          <line x1="1045" y1="255" x2="1100" y2="320" />
          <line x1="1100" y1="255" x2="1045" y2="320" />
          {/* Ceiling grid & spotlights */}
          <path d="M1020,60 L1220,60" />
          <path d="M1020,50 L1050,50 L1050,60 M1220,50 L1190,50 L1190,60" />
          <circle cx="1080" cy="50" r="2.5" />
          <circle cx="1160" cy="50" r="2.5" />
          <polygon points="1080,50 1050,150 1110,150" strokeDasharray="3 3" opacity="0.1" />
          {/* Worker on scaffold */}
          <circle cx="1080" cy="160" r="7" />
          <path d="M1080,167 L1080,196 M1080,196 L1072,232 M1080,196 L1088,232 M1080,172 L1070,135" />
          <path d="M1070,135 L1068,127 M1070,135 L1074,137" strokeWidth="1.8" />
          
          {/* Bedroom set */}
          <rect x="1140" y="292" width="80" height="28" rx="2" />
          <rect x="1130" y="255" width="10" height="65" rx="2" />
          <line x1="1175" y1="292" x2="1175" y2="320" />
          <rect x="1144" y="280" width="18" height="10" rx="1.5" />
          <rect x="1144" y="265" width="18" height="10" rx="1.5" />
          <rect x="1155" y="210" width="35" height="26" rx="1" />
          {/* Side Table & Table Lamp */}
          <rect x="1230" y="295" width="22" height="25" rx="1" />
          <path d="M1236,295 L1246,295 M1241,295 L1241,286 L1236,286 L1246,286 Z" />

          {/* 8. Wardrobe & Archway (x = 1270 to 1440) */}
          <rect x="1275" y="145" width="95" height="175" rx="3" />
          <line x1="1320" y1="145" x2="1320" y2="320" strokeWidth="2" />
          <line x1="1312" y1="200" x2="1312" y2="230" strokeWidth="2" />
          <line x1="1328" y1="200" x2="1328" y2="230" strokeWidth="2" />
          <line x1="1275" y1="185" x2="1320" y2="185" />
          <line x1="1275" y1="220" x2="1320" y2="220" />
          {/* Archway far right */}
          <path d="M1395,320 L1395,190 A30,30 0 0,1 1455,190 L1455,320" strokeDasharray="3 3" />
          
          {/* Sparkles / Stars (blinking animation) */}
          <g className="animate-sparkle-1">
            <path d="M320,65 L321.5,68.5 L325,70 L321.5,71.5 L320,75 L318.5,71.5 L315,70 L318.5,68.5 Z" fill="currentColor" />
            <path d="M1210,95 L1211.5,98.5 L1215,100 L1211.5,101.5 L1210,105 L1208.5,101.5 L1205,100 L1208.5,98.5 Z" fill="currentColor" />
          </g>
          <g className="animate-sparkle-2">
            <path d="M610,85 L611.5,88.5 L615,90 L611.5,91.5 L610,95 L608.5,91.5 L605,90 L608.5,88.5 Z" fill="currentColor" />
            <path d="M150,98 L151.5,101.5 L155,103 L151.5,104.5 L150,108 L148.5,104.5 L145,103 L148.5,101.5 Z" fill="currentColor" />
          </g>
          <g className="animate-sparkle-3">
            <path d="M890,95 L891.5,98.5 L895,100 L891.5,101.5 L890,105 L888.5,101.5 L885,100 L888.5,98.5 Z" fill="currentColor" />
            <path d="M1340,110 L1341.5,113.5 L1345,115 L1341.5,116.5 L1340,120 L1338.5,116.5 L1335,115 L1338.5,113.5 Z" fill="currentColor" />
          </g>
        </svg>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">

        {/* Brand / tagline */}
        <div className="flex flex-col gap-6">
          <Link to="/" className="text-2xl font-black tracking-[0.2em] font-serif text-charcoal dark:text-warm-white hover:text-soft-gold transition-colors duration-300">
            MM <span className="font-sans font-light text-stone-grey text-lg tracking-[0.1em]">INTERIOR</span>
          </Link>
          <p className="text-stone-grey dark:text-stone-grey/80 text-sm leading-relaxed font-sans font-light">
            {footerTagline}
          </p>
          {socials.length > 0 && (
            <div className="flex items-center gap-3 flex-wrap" aria-label="Social media links">
              {socials.map(({ key, label, Icon, href }) => (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-charcoal/10 dark:border-white/10 flex items-center justify-center text-charcoal/70 dark:text-stone-grey hover:text-soft-gold dark:hover:text-soft-gold hover:border-soft-gold dark:hover:border-soft-gold transition-all duration-300 bg-charcoal/5 dark:bg-white/5"
                >
                  <Icon />
                </a>
              ))}
            </div>
          )}
        </div>

        {/* Quick links */}
        <div className="flex flex-col gap-5">
          <h4 className="font-sans text-xs font-bold tracking-[0.2em] uppercase text-charcoal dark:text-soft-gold">Navigation</h4>
          <nav className="flex flex-col gap-3 font-sans text-sm font-light text-charcoal/75 dark:text-stone-grey" aria-label="Footer navigation">
            <Link to="/" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Home</Link>
            <Link to="/about" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">About Us</Link>
            <Link to="/services" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Services</Link>
            <Link to="/gallery" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Gallery</Link>
            <Link to="/projects" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Projects</Link>
            <Link to="/testimonials" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Testimonials</Link>
          </nav>
        </div>

        {/* Services shortcut */}
        <div className="flex flex-col gap-5">
          <h4 className="font-sans text-xs font-bold tracking-[0.2em] uppercase text-charcoal dark:text-soft-gold">Services</h4>
          <nav className="flex flex-col gap-3 font-sans text-sm font-light text-charcoal/75 dark:text-stone-grey" aria-label="Footer services links">
            <Link to="/services/modular-kitchen" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Modular Kitchen</Link>
            <Link to="/services/false-ceiling" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">False Ceiling</Link>
            <Link to="/services/wardrobe-design" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Wardrobe Design</Link>
            <Link to="/services/bedroom" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Bedroom Interior</Link>
            <Link to="/services/living-room" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Living Room Interior</Link>
            <Link to="/services/office" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">Office Space</Link>
          </nav>
        </div>

        {/* Contact info */}
        <div className="flex flex-col gap-5">
          <h4 className="font-sans text-xs font-bold tracking-[0.2em] uppercase text-charcoal dark:text-soft-gold">Contact Details</h4>
          <address className="not-italic flex flex-col gap-4 font-sans text-sm font-light text-charcoal/75 dark:text-stone-grey">
            {address && (
              <div className="flex items-start gap-3 leading-relaxed">
                <MapPin className="w-4 h-4 text-soft-gold shrink-0 mt-1" aria-hidden="true" />
                <span>{address}</span>
              </div>
            )}
            {phone && (
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-soft-gold shrink-0" aria-hidden="true" />
                <a href={`tel:${phone}`} className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">{phone}</a>
              </div>
            )}
            {phone && (
              <div className="flex items-center gap-3">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-emerald-500 shrink-0" aria-hidden="true">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <a
                  href={`https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent('Hi! I am interested in your interior design services.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors duration-300"
                >
                  WhatsApp Us
                </a>
              </div>
            )}
            {email && (
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-soft-gold shrink-0" aria-hidden="true" />
                <a href={`mailto:${email}`} className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300">{email}</a>
              </div>
            )}
          </address>
        </div>
      </div>

      {/* Luxury Footer Signature */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 mt-16 pt-8 border-t border-charcoal/10 dark:border-white/10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex flex-col gap-2">
            <p className="text-xs uppercase tracking-[0.2em] text-charcoal dark:text-warm-white font-sans font-semibold">
              © {new Date().getFullYear()} MM Interior • All Rights Reserved
            </p>
            <p className="text-xs italic text-charcoal/85 dark:text-stone-200 tracking-wide font-serif font-medium">
              "Every space tells a story. We simply make it unforgettable."
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-3">
            <div className="flex items-center justify-center md:justify-end gap-6 text-xs font-semibold tracking-wider uppercase font-sans text-charcoal/60 dark:text-stone-500 font-medium">
              <Link
                to="/privacy-policy"
                className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300"
              >
                Privacy Policy
              </Link>
              <span className="text-charcoal/20 dark:text-stone-700" aria-hidden="true">•</span>
              <Link
                to="/terms"
                className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300"
              >
                Terms & Conditions
              </Link>
            </div>

            <div className="w-24 h-px bg-gradient-to-r from-transparent via-soft-gold to-transparent self-center md:self-end" />

            <p className="text-xs font-sans font-medium tracking-wide text-charcoal dark:text-warm-white flex items-center justify-center md:justify-end gap-1.5">
              <b>Crafted with</b>
              <span className="text-red-400 animate-pulse" aria-hidden="true">❤️</span>
              <span>in India</span>
            </p>
            <p className="text-xs font-sans font-medium tracking-wide text-charcoal dark:text-warm-white flex items-center justify-center md:justify-end gap-1.5">Developed by <a href="/" target="_blank" rel="noopener noreferrer" className="hover:text-soft-gold dark:hover:text-soft-gold transition-colors duration-300"><i> Verdixa </i></a></p>
          </div>
        </div>
      </div>
    </footer>

  );
}