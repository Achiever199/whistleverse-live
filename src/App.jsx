// @ts-nocheck
import axios from "axios";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  LineChart,
  Line,
} from "recharts";

// ===== Backend API base — configure via VITE_API_BASE_URL =====
const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const authHeader = () => {
  if (typeof window === "undefined") return {};
  const t = window.localStorage.getItem("wv_token");
  return t ? { Authorization: `Bearer ${t}` } : {};
};

// export const Route = createFileRoute("/")({
//   head: () => ({
//     meta: [
//       { title: "WhistleVerse — The Ultimate IPL Fan Platform" },
//       {
//         name: "description",
//         content:
//           "IPL fan platform for CSK, MS Dhoni, predictions, leaderboards, GoodCoins and AI cricket chat.",
//       },
//       { property: "og:title", content: "WhistleVerse — IPL Fan Platform" },
//       {
//         property: "og:description",
//         content:
//           "Predictions, leaderboards, GoodCoins, AI cricket chat — built for CSK fans.",
//       },
//     ],
//   }),
//   component: WhistleVerse,
// });

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,700;1,9..40,400&display=swap');
*{box-sizing:border-box;}
@keyframes marqueeRoll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
@keyframes glowPulse{0%,100%{opacity:.35}50%{opacity:.9}}
@keyframes heliSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
@keyframes coinSpin{0%{transform:rotateY(0deg) scale(1)}50%{transform:rotateY(180deg) scale(1.3)}100%{transform:rotateY(360deg) scale(1)}}
@keyframes shimmerPass{0%{transform:translateX(-120%) skewX(-20deg)}100%{transform:translateX(300%) skewX(-20deg)}}
@keyframes liveDot{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(2.2);opacity:0}}
@keyframes yellowWave{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}
@keyframes borderGlow{0%,100%{border-color:rgba(245,197,24,.12)}50%{border-color:rgba(245,197,24,.65)}}
@keyframes beamRotate{0%,100%{opacity:.08}50%{opacity:.22}}
@keyframes countUp{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
@keyframes trophy3D{0%,100%{transform:rotateY(0deg)}50%{transform:rotateY(20deg)}}
@keyframes particleRise{0%{opacity:1;transform:translateY(0) scale(1)}100%{opacity:0;transform:translateY(-80px) scale(0)}}
@keyframes rainbowBorder{0%{border-color:#FFCB05}25%{border-color:#FF6B35}50%{border-color:#FFCB05}75%{border-color:#FFF3AA}100%{border-color:#FFCB05}}
.marquee-inner{animation:marqueeRoll 35s linear infinite;display:flex;gap:0;}
.float-anim{animation:floatY 3.2s ease-in-out infinite;}
.glow-pulse{animation:glowPulse 2.5s ease-in-out infinite;}
.heli{animation:heliSpin .7s linear infinite;display:inline-block;transform-origin:center;}
.fadein{animation:fadeUp .55s ease both;}
.coin-anim{animation:coinSpin .65s ease-in-out;}
.live-ring{animation:liveDot 1.5s ease-out infinite;}
.border-glow{animation:borderGlow 2.5s ease-in-out infinite;}
::-webkit-scrollbar{width:3px;height:3px;}
::-webkit-scrollbar-track{background:#06060F;}
::-webkit-scrollbar-thumb{background:rgba(245,197,24,.3);border-radius:2px;}
`;

const $ = {
  gold: "#F5C518",
  csk: "#FFCB05",
  orange: "#FF6B35",
  blue: "#4A9EFF",
  bg: "#06060F",
  surface: "#0C0C18",
  card: "rgba(255,255,255,.04)",
  border: "rgba(245,197,24,.18)",
  text: "#fff",
  muted: "rgba(255,255,255,.55)",
  green: "#2ECC71",
  red: "#E74C3C",
  purple: "#9B59B6",
};

const gCard = (extra = {}) => ({
  background: "rgba(255,255,255,.035)",
  border: `1px solid ${$.border}`,
  borderRadius: 16,
  backdropFilter: "blur(12px)",
  ...extra,
});

const TEAMS = [
  {
    id: "csk",
    name: "Chennai Super Kings",
    short: "CSK",
    color: "#FFCB05",
    bg: "rgba(255,203,5,.08)",
    e: "🦁",
    t: 5,
    w: 60,
    captain: "MS Dhoni",
    coach: "Stephen Fleming",
  },
  {
    id: "mi",
    name: "Mumbai Indians",
    short: "MI",
    color: "#004BA0",
    bg: "rgba(0,75,160,.1)",
    e: "🔵",
    t: 5,
    w: 58,
    captain: "Hardik Pandya",
    coach: "Mark Boucher",
  },
  {
    id: "rcb",
    name: "Royal Challengers Bengaluru",
    short: "RCB",
    color: "#EC1C24",
    bg: "rgba(236,28,36,.1)",
    e: "🔴",
    t: 0,
    w: 48,
    captain: "Virat Kohli",
    coach: "Andy Flower",
  },
  {
    id: "kkr",
    name: "Kolkata Knight Riders",
    short: "KKR",
    color: "#D4AF37",
    bg: "rgba(212,175,55,.1)",
    e: "🟣",
    t: 3,
    w: 52,
    captain: "Shreyas Iyer",
    coach: "C. Pandit",
  },
  {
    id: "srh",
    name: "Sunrisers Hyderabad",
    short: "SRH",
    color: "#F7521E",
    bg: "rgba(247,82,30,.1)",
    e: "🟠",
    t: 1,
    w: 49,
    captain: "Pat Cummins",
    coach: "D. Vettori",
  },
  {
    id: "rr",
    name: "Rajasthan Royals",
    short: "RR",
    color: "#E23B72",
    bg: "rgba(226,59,114,.1)",
    e: "💗",
    t: 2,
    w: 50,
    captain: "Sanju Samson",
    coach: "K. Sangakkara",
  },
  {
    id: "gt",
    name: "Gujarat Titans",
    short: "GT",
    color: "#C8A84B",
    bg: "rgba(200,168,75,.1)",
    e: "⚡",
    t: 2,
    w: 56,
    captain: "Shubman Gill",
    coach: "Ashish Nehra",
  },
  {
    id: "lsg",
    name: "Lucknow Super Giants",
    short: "LSG",
    color: "#4DC8FF",
    bg: "rgba(77,200,255,.08)",
    e: "🔷",
    t: 0,
    w: 51,
    captain: "KL Rahul",
    coach: "Andy Flower",
  },
  {
    id: "pbks",
    name: "Punjab Kings",
    short: "PBKS",
    color: "#ED1B24",
    bg: "rgba(237,27,36,.1)",
    e: "🦁",
    t: 0,
    w: 46,
    captain: "S. Dhawan",
    coach: "T. Bayliss",
  },
  {
    id: "dc",
    name: "Delhi Capitals",
    short: "DC",
    color: "#0078BC",
    bg: "rgba(0,120,188,.1)",
    e: "⚫",
    t: 0,
    w: 47,
    captain: "Rishabh Pant",
    coach: "R. Ponting",
  },
];

const DHONI_TIMELINE = [
  {
    y: 2004,
    e: "🏏",
    title: "International Debut",
    desc: "Debut vs Bangladesh; scored 0 run but the journey of a legend began",
  },
  {
    y: 2007,
    e: "🏆",
    title: "T20 World Cup",
    desc: "Youngest captain to win a World Cup — the iconic Joginder Sharma over",
  },
  {
    y: 2008,
    e: "💛",
    title: "IPL Season 1 - CSK",
    desc: "Dhoni joins CSK as captain; a franchise love story begins forever",
  },
  {
    y: 2010,
    e: "🥇",
    title: "First IPL Title",
    desc: "CSK wins their maiden IPL trophy — Dhoni lifts gold at DY Patil",
  },
  {
    y: 2011,
    e: "🌟",
    title: "World Cup Victory",
    desc: "That six at Wankhede — the most iconic moment in Indian cricket history",
  },
  {
    y: 2013,
    e: "🏅",
    title: "Champions Trophy",
    desc: "ICC Champions Trophy win in England; Dhoni the ice-cold finisher",
  },
  {
    y: 2018,
    e: "💪",
    title: "CSK Returns",
    desc: "CSK banned for 2 years, returns under Dhoni and wins the title in comeback",
  },
  {
    y: 2021,
    e: "👑",
    title: "4th IPL Trophy",
    desc: "CSK vs KKR final — Dhoni finishes it with a boundary. 4 titles.",
  },
  {
    y: 2023,
    e: "🏆",
    title: "5th IPL Title",
    desc: "CSK complete 5-title heroics; Dhoni walks off to thunderous roars",
  },
];

const CSK_LEGENDS = [
  {
    name: "MS Dhoni",
    role: "Captain/WK",
    years: "2008–Now",
    stat: "4,978 runs • 5 titles",
    e: "🧢",
  },
  {
    name: "Suresh Raina",
    role: "Batsman",
    years: "2008–2021",
    stat: "5,528 runs • Soul of CSK",
    e: "🏏",
  },
  {
    name: "Ravindra Jadeja",
    role: "All-Rounder",
    years: "2012–Now",
    stat: "2,386 runs • 129 wkts",
    e: "⚔️",
  },
  {
    name: "Dwayne Bravo",
    role: "Finisher/Bowler",
    years: "2011–2022",
    stat: "1,265 runs • 183 wkts",
    e: "🎸",
  },
  {
    name: "Shane Watson",
    role: "Opener",
    years: "2018–2020",
    stat: "2 Finals MVP awards",
    e: "🇦🇺",
  },
  {
    name: "Ambati Rayudu",
    role: "Middle Order",
    years: "2012–2023",
    stat: "2,939 runs for CSK",
    e: "💥",
  },
];

const DHONI_QUOTES = [
  {
    q: "Winning or losing doesn't define you. How you handle both defines you.",
    a: "MS Dhoni",
  },
  {
    q: "If I win, I want to win it in style. Defensive cricket? Not my thing. It should be entertainment.",
    a: "MS Dhoni",
  },
  {
    q: "Cricket is my religion, Dhoni is my God. — Every CSK fan, forever.",
    a: "Yellow Army",
  },
  {
    q: "Ab yeh match Dhoni ke liye khelte hain! Dhoni ke liye!",
    a: "Suresh Raina",
  },
];

const NEWS = [
  {
    id: 1,
    tag: "Breaking",
    title: "CSK Signs Mystery Spinner for IPL 2026 Season",
    time: "2h ago",
    views: "42K",
    e: "💫",
    color: "#FF6B35",
  },
  {
    id: 2,
    tag: "Analysis",
    title: "Why Dhoni's Wicket-Keeping is Still Elite at 43",
    time: "4h ago",
    views: "31K",
    e: "🧤",
    color: "#4A9EFF",
  },
  {
    id: 3,
    tag: "Exclusive",
    title: "Inside CSK's Pre-Season Camp at Chepauk Stadium",
    time: "6h ago",
    views: "28K",
    e: "📸",
    color: "#FFCB05",
  },
  {
    id: 4,
    tag: "Auction",
    title: "IPL 2026: 5 Players CSK Must Target in Auction",
    time: "1d ago",
    views: "89K",
    e: "🔨",
    color: "#2ECC71",
  },
  {
    id: 5,
    tag: "Report",
    title: "CSK vs MI: Last-Ball Thriller Leaves Fans Breathless",
    time: "2d ago",
    views: "156K",
    e: "🎯",
    color: "#9B59B6",
  },
  {
    id: 6,
    tag: "Viral",
    title: "Dhoni's Helicopter Shot in Practice Hits 20M Views",
    time: "3d ago",
    views: "201K",
    e: "🚁",
    color: "#E74C3C",
  },
];

const CELEBRITIES = [
  {
    name: "Ranveer Singh",
    type: "Actor",
    team: "MI",
    emoji: "🎬",
    reaction: '"MUMBAI MERI JAAN! Koi nahi rok sakta! 💙 IPL ka asli badshah!"',
    event: "MI vs CSK, Apr 2026",
  },
  {
    name: "Deepika Padukone",
    type: "Actress",
    team: "CSK",
    emoji: "⭐",
    reaction:
      '"Thala for a reason. That calm, that composure, that smile. Unmatched 💛"',
    event: "CSK vs RCB, Mar 2026",
  },
  {
    name: "Shah Rukh Khan",
    type: "Actor & KKR Owner",
    team: "KKR",
    emoji: "👑",
    reaction:
      '"KKR has been working so hard. This trophy belongs to every Knight Rider! 💜"',
    event: "IPL Final 2025",
  },
  {
    name: "Priyanka Chopra",
    type: "Global Icon",
    team: "CSK",
    emoji: "🌟",
    reaction:
      '"Watched from LA and SCREAMED when that six went over mid-wicket. YELLOW FOREVER! 🚁💛"',
    event: "CSK vs SRH",
  },
  {
    name: "Virender Sehwag",
    type: "Cricket Legend",
    team: "Commentary",
    emoji: "🏏",
    reaction:
      '"CSK under Dhoni is like Tendulkar at his peak — when the moment calls, they deliver."',
    event: "TV Commentary",
  },
  {
    name: "Kapil Dev",
    type: "1983 WC Hero",
    team: "Analysis",
    emoji: "🏅",
    reaction:
      '"Dhoni is the greatest captain India has ever produced. No debate. Full stop."',
    event: "Press Conference",
  },
];

const FAN_WALL = [
  {
    u: "Priya_CSK_Forever",
    msg: "Dhoni is not a cricketer — he is an emotion. Every ball he faces, my entire body freezes. THALA FOREVER 💛🦁",
    t: "2m",
    l: 234,
  },
  {
    u: "YellowArmy_Raj",
    msg: "I was in the stands in 2011 when MSD hit that six. I cried for 15 minutes straight. Best moment of my life. Period.",
    t: "5m",
    l: 456,
  },
  {
    u: "CSKfan_Aarav",
    msg: "My grandfather introduced me to CSK in 2008. Now I watch every match with my own son. This family is yellow. 💛",
    t: "12m",
    l: 789,
  },
  {
    u: "WhistlePodu_Kavya",
    msg: "Moved from Chennai to Mumbai 3 years ago but still bleed yellow every single match day. CSK is home. 🎵",
    t: "18m",
    l: 312,
  },
  {
    u: "ThalaBoy_Karthik",
    msg: "Phone case, helmet, car, house walls — everything yellow. My wife says I have a problem. I say I have a calling. 😂💛",
    t: "25m",
    l: 567,
  },
  {
    u: "ChennaiLion_Nisha",
    msg: "Whistle Podu is not just a chant. It's a spiritual experience when 40,000 people sing it at Chepauk. Goosebumps every time.",
    t: "31m",
    l: 891,
  },
];

const LEADERBOARD = [
  {
    rank: 1,
    name: "ThalaFan_MSD7",
    coins: 8420,
    acc: "78%",
    streak: 12,
    badge: "👑",
  },
  {
    rank: 2,
    name: "YellowArmy99",
    coins: 7890,
    acc: "74%",
    streak: 9,
    badge: "🥇",
  },
  {
    rank: 3,
    name: "WhistlePodu_G",
    coins: 7234,
    acc: "71%",
    streak: 7,
    badge: "🥈",
  },
  {
    rank: 4,
    name: "CSK_Eternal",
    coins: 6543,
    acc: "68%",
    streak: 5,
    badge: "🥉",
  },
  {
    rank: 5,
    name: "IPLKing2026",
    coins: 5988,
    acc: "65%",
    streak: 4,
    badge: "🏅",
  },
];

const POLLS = [
  {
    id: 1,
    q: "Who wins IPL 2026?",
    opts: [
      { l: "CSK 💛", v: 4521 },
      { l: "MI 🔵", v: 3234 },
      { l: "RCB 🔴", v: 2891 },
      { l: "KKR 🟣", v: 2102 },
    ],
  },
  {
    id: 2,
    q: "Greatest IPL batsman ever?",
    opts: [
      { l: "Dhoni 🧢", v: 6789 },
      { l: "Kohli 🔴", v: 5432 },
      { l: "Rohit 🔵", v: 3211 },
      { l: "Raina 💛", v: 2890 },
    ],
  },
  {
    id: 3,
    q: "Best IPL rivalry?",
    opts: [
      { l: "CSK vs MI", v: 5421 },
      { l: "RCB vs KKR", v: 2341 },
      { l: "SRH vs RR", v: 1234 },
      { l: "DC vs PBKS", v: 987 },
    ],
  },
];

const WIN_DATA = [
  { o: "P0", csk: 50, mi: 50 },
  { o: "P3", csk: 54, mi: 46 },
  { o: "P6", csk: 61, mi: 39 },
  { o: "P9", csk: 48, mi: 52 },
  { o: "P12", csk: 55, mi: 45 },
  { o: "P15", csk: 67, mi: 33 },
  { o: "P17", csk: 71, mi: 29 },
  { o: "P20", csk: 78, mi: 22 },
];

const BALL_EVENTS = [
  {
    b: "19.6",
    e: "🏏",
    txt: "FOUR! Dhoni flicks it to fine leg — 4 runs!",
    runs: 4,
  },
  {
    b: "19.5",
    e: "💥",
    txt: "SIX! Helicopter shot over mid-wicket — crowd erupts!",
    runs: 6,
  },
  {
    b: "19.4",
    e: "•",
    txt: "Dot ball. Bumrah bowls full and straight. Blocked.",
    runs: 0,
  },
  {
    b: "19.3",
    e: "🏃",
    txt: "Two runs — pushed into the gap at covers",
    runs: 2,
  },
  {
    b: "19.2",
    e: "🏏",
    txt: "FOUR! Punched through covers — textbook Dhoni!",
    runs: 4,
  },
  { b: "19.1", e: "👟", txt: "Wide! Bumrah goes down the leg side.", runs: 1 },
];

// ===== UI PRIMITIVES =====

const Divider = () => (
  <div
    style={{
      height: 1,
      background: `linear-gradient(to right, transparent, ${$.border}, transparent)`,
      margin: "8px 0",
    }}
  />
);

const Tag = ({ label, color = "#F5C518" }) => (
  <span
    style={{
      fontSize: 11,
      fontWeight: 600,
      letterSpacing: 0.5,
      padding: "3px 8px",
      borderRadius: 4,
      background: color + "22",
      color,
      border: `1px solid ${color}44`,
      fontFamily: "Rajdhani, sans-serif",
      textTransform: "uppercase",
    }}
  >
    {label}
  </span>
);

const GoldBtn = ({ children, onClick, style = {} }) => (
  <button
    onClick={onClick}
    style={{
      background: "linear-gradient(135deg,#F5C518,#E8A000)",
      border: "none",
      borderRadius: 8,
      color: "#000",
      fontWeight: 700,
      fontFamily: "Rajdhani, sans-serif",
      fontSize: 14,
      letterSpacing: 0.5,
      padding: "10px 20px",
      cursor: "pointer",
      transition: "all .2s",
      ...style,
    }}
    onMouseEnter={(e) => {
      e.target.style.transform = "scale(1.04)";
      e.target.style.boxShadow = "0 0 20px rgba(245,197,24,.5)";
    }}
    onMouseLeave={(e) => {
      e.target.style.transform = "scale(1)";
      e.target.style.boxShadow = "none";
    }}
  >
    {children}
  </button>
);

const GlassCard = ({ children, style = {}, onClick }) => (
  <div
    onClick={onClick}
    style={{
      ...gCard(),
      padding: 20,
      ...style,
      cursor: onClick ? "pointer" : "default",
      transition: "transform .2s, border-color .2s",
    }}
    onMouseEnter={(e) => {
      if (onClick) {
        e.currentTarget.style.transform = "translateY(-3px)";
        e.currentTarget.style.borderColor = "rgba(245,197,24,.45)";
      }
    }}
    onMouseLeave={(e) => {
      if (onClick) {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.borderColor = $.border;
      }
    }}
  >
    {children}
  </div>
);

const StatBox = ({ label, value, color = "#F5C518" }) => (
  <div
    style={{
      textAlign: "center",
      padding: "14px 10px",
      background: "rgba(255,255,255,.03)",
      borderRadius: 10,
      border: `1px solid rgba(255,255,255,.07)`,
    }}
  >
    <div
      style={{
        fontSize: 22,
        fontWeight: 700,
        color,
        fontFamily: "Rajdhani, sans-serif",
      }}
    >
      {value}
    </div>
    <div
      style={{
        fontSize: 11,
        color: $.muted,
        marginTop: 3,
        letterSpacing: 0.5,
        textTransform: "uppercase",
      }}
    >
      {label}
    </div>
  </div>
);

const LiveIndicator = () => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 6,
      fontSize: 11,
      fontWeight: 700,
      color: "#E74C3C",
      textTransform: "uppercase",
      letterSpacing: 1,
    }}
  >
    <span style={{ position: "relative", width: 8, height: 8 }}>
      <span
        className="live-ring"
        style={{
          position: "absolute",
          inset: 0,
          background: "#E74C3C",
          borderRadius: "50%",
          opacity: 0.6,
        }}
      />
      <span
        style={{
          position: "absolute",
          inset: 1,
          background: "#E74C3C",
          borderRadius: "50%",
        }}
      />
    </span>
    LIVE
  </span>
);

const SectionTitle = ({ title, subtitle, accent = "#F5C518" }) => (
  <div style={{ marginBottom: 28 }}>
    <div
      style={{
        fontFamily: "Rajdhani, sans-serif",
        fontSize: 32,
        fontWeight: 700,
        color: "#fff",
        letterSpacing: 0.5,
        lineHeight: 1,
      }}
    >
      <span style={{ color: accent }}>{title.split(" ")[0]} </span>
      {title.split(" ").slice(1).join(" ")}
    </div>
    {subtitle && (
      <div style={{ fontSize: 14, color: $.muted, marginTop: 6 }}>
        {subtitle}
      </div>
    )}
    <div
      style={{
        width: 50,
        height: 3,
        background: `linear-gradient(to right,${accent},transparent)`,
        borderRadius: 2,
        marginTop: 10,
      }}
    />
  </div>
);

const CoinDisplay = ({ amount, animate = false }) => {
  const [anim, setAnim] = useState(false);
  useEffect(() => {
    if (animate) {
      setAnim(true);
      setTimeout(() => setAnim(false), 700);
    }
  }, [animate]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span className={anim ? "coin-anim" : ""} style={{ fontSize: 18 }}>
        🪙
      </span>
      <span
        style={{
          fontFamily: "Rajdhani, sans-serif",
          fontSize: 16,
          fontWeight: 700,
          color: $.gold,
        }}
      >
        {amount.toLocaleString()}
      </span>
      <span style={{ fontSize: 11, color: $.muted }}>GC</span>
    </div>
  );
};

// ===== HERO SECTION =====
const HeroSection = ({ setTab, matches }) => {
  const match = matches?.[0];
  console.log("HeroSection Rendered");
  const tickerItems = [
    "🏏 CSK beat MI by 9 runs in a thrilling last-over finish",
    "⚡ GT vs RR: Gill smashes 118* in record chase",
    "💛 Dhoni confirms IPL 2026 participation with CSK",
    "🔥 Kohli hits century in warm-up — RCB fans rejoice",
    "🏆 IPL 2026 schedule released: 74 matches, 10 venues",
  ];
  const stats = [
    { label: "Matches Played", val: "16,400+" },
    { label: "Total Runs", val: "2.3M+" },
    { label: "Active Fans", val: "9.8M+" },
    { label: "Predictions Today", val: "124K+" },
  ];
  const [count, setCount] = useState({ m: 0, r: 0, f: 0, p: 0 });
  useEffect(() => {
    const targets = [16400, 2300000, 9800000, 124000];
    const keys = ["m", "r", "f", "p"];
    targets.forEach((t, i) => {
      let c = 0;
      const step = t / 60;
      const iv = setInterval(() => {
        c = Math.min(c + step, t);
        setCount((prev) => ({ ...prev, [keys[i]]: Math.floor(c) }));
        if (c >= t) clearInterval(iv);
      }, 25);
    });
  }, []);
  const displayVals = [
    count.m.toLocaleString() + "+",
    Math.floor(count.r / 1000).toLocaleString() + "K+",
    Math.floor(count.f / 100000) / 10 + "M+",
    count.p.toLocaleString() + "+",
  ];

  return (
    <div
      style={{
        position: "relative",
        minHeight: "100vh",
        overflow: "hidden",
        background:
          "radial-gradient(ellipse at 30% 40%, rgba(255,203,5,.08) 0%, transparent 60%), radial-gradient(ellipse at 70% 70%, rgba(255,107,53,.06) 0%, transparent 50%), #06060F",
      }}
    >
      {/* Stadium light beams */}
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            top: -40,
            left: `${10 + i * 16}%`,
            width: 2,
            height: "55%",
            background: `linear-gradient(to bottom,rgba(255,203,5,.${i % 2 ? "15" : "08"}),transparent)`,
            transform: `rotate(${-8 + i * 4}deg)`,
            transformOrigin: "top center",
            animation: `beamRotate ${2 + i * 0.4}s ease-in-out infinite`,
            animationDelay: `${i * 0.3}s`,
            pointerEvents: "none",
          }}
        />
      ))}
      {/* Floating particles */}
      {[...Array(14)].map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${5 + i * 7}%`,
            top: `${20 + i * 5}%`,
            width: i % 3 === 0 ? 6 : 3,
            height: i % 3 === 0 ? 6 : 3,
            borderRadius: "50%",
            background:
              i % 3 === 0 ? "rgba(255,203,5,.6)" : "rgba(255,255,255,.2)",
            animation: `particleRise ${3 + i * 0.5}s ease-in-out infinite`,
            animationDelay: `${i * 0.4}s`,
            pointerEvents: "none",
          }}
        />
      ))}

      {/* Live Ticker */}
      <div
        style={{
          background: "rgba(255,203,5,.1)",
          borderBottom: `1px solid rgba(255,203,5,.2)`,
          overflow: "hidden",
          whiteSpace: "nowrap",
          height: 36,
          display: "flex",
          alignItems: "center",
        }}
      >
        <span
          style={{
            padding: "0 16px",
            fontFamily: "Rajdhani,sans-serif",
            fontSize: 12,
            fontWeight: 700,
            color: $.csk,
            letterSpacing: 1,
            borderRight: `1px solid rgba(255,203,5,.3)`,
            flexShrink: 0,
            background: "rgba(255,203,5,.15)",
          }}
        >
          ⚡ LIVE TICKER
        </span>
        <div style={{ overflow: "hidden", flex: 1 }}>
          <div
            className="marquee-inner"
            style={{ display: "inline-flex", gap: 80 }}
          >
            {[...tickerItems, ...tickerItems].map((t, i) => (
              <span
                key={i}
                style={{
                  fontSize: 12,
                  color: "rgba(255,255,255,.75)",
                  padding: "0 20px",
                  borderRight: `1px solid rgba(255,255,255,.1)`,
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Hero Content */}
      <div
        style={{
          padding: "80px 24px 60px",
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 60,
          alignItems: "center",
        }}
      >
        <div className="fadein">
          <Tag label="IPL 2026 Season" color="#FFCB05" />
          <h1
            style={{
              fontFamily: "Rajdhani, sans-serif",
              fontSize: "clamp(42px,6vw,80px)",
              fontWeight: 700,
              lineHeight: 1,
              color: "#fff",
              margin: "16px 0 10px",
              letterSpacing: -1,
            }}
          >
            WHERE FANS
            <br />
            <span
              style={{
                background: "linear-gradient(135deg,#F5C518,#FF6B35,#F5C518)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                animation: "yellowWave 4s ease infinite",
                backgroundSize: "200%",
              }}
            >
              BECOME
            </span>
            <br />
            LEGENDS
          </h1>
          <p
            style={{
              fontSize: 16,
              color: $.muted,
              lineHeight: 1.7,
              maxWidth: 420,
              marginBottom: 28,
            }}
          >
            Predict matches, earn GoodCoins, explore the Thala Universe, and
            live every IPL moment in full cinematic glory.
          </p>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <GoldBtn onClick={() => setTab("thala")}>
              💛 Enter Thala Universe
            </GoldBtn>
            <button
              onClick={() => setTab("predict")}
              style={{
                background: "rgba(255,255,255,.06)",
                border: `1px solid rgba(255,255,255,.15)`,
                borderRadius: 8,
                color: "#fff",
                fontWeight: 600,
                fontFamily: "Rajdhani, sans-serif",
                fontSize: 14,
                padding: "10px 20px",
                cursor: "pointer",
                letterSpacing: 0.5,
                transition: "all .2s",
              }}
              onMouseEnter={(e) => {
                e.target.style.background = "rgba(255,255,255,.1)";
              }}
              onMouseLeave={(e) => {
                e.target.style.background = "rgba(255,255,255,.06)";
              }}
            >
              🏏 Predict & Win
            </button>
          </div>
          {/* Stats counter */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: 12,
              marginTop: 40,
            }}
          >
            {stats.map((s, i) => (
              <div
                key={i}
                className="border-glow"
                style={{
                  padding: "14px 10px",
                  background: "rgba(255,255,255,.04)",
                  borderRadius: 10,
                  border: "1px solid rgba(245,197,24,.1)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontFamily: "Rajdhani, sans-serif",
                    fontSize: 18,
                    fontWeight: 700,
                    color: $.gold,
                  }}
                >
                  {displayVals[i]}
                </div>
                <div
                  style={{
                    fontSize: 10,
                    color: $.muted,
                    marginTop: 2,
                    letterSpacing: 0.3,
                  }}
                >
                  {s.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Featured Match Card */}
        <div className="float-anim">
          <GlassCard
            style={{
              padding: 0,
              overflow: "hidden",
              border: "1px solid rgba(255,203,5,.3)",
            }}
          >
            <div
              style={{
                background:
                  "linear-gradient(135deg,rgba(255,203,5,.12),rgba(255,107,53,.08))",
                padding: "18px 20px 14px",
                borderBottom: "1px solid rgba(255,255,255,.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <Tag label="Today's Match" color="#FFCB05" />
                <LiveIndicator />
              </div>
              <div style={{ fontSize: 11, color: $.muted }}>
                MA Chidambaram Stadium, Chennai • 7:30 PM
              </div>
            </div>

            <div style={{ padding: "24px 20px" }}>
              {/* ===== FIXED: VS centred between CSK and MI ===== */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                }}
              >
                {/* CSK */}
                <div style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontSize: 32 }}>🦁</div>
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#FFCB05",
                      marginTop: 4,
                    }}
                  >
                    {match?.team1?.shortName || "CSK"}
                  </div>
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 28,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {match?.team1Score || "192/4"}
                  </div>
                  <div style={{ fontSize: 12, color: $.muted }}>20.0 overs</div>
                </div>

                {/* VS — middle child */}
                <div
                  style={{
                    textAlign: "center",
                    flexShrink: 0,
                    padding: "0 16px",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 28,
                      fontWeight: 700,
                      color: $.gold,
                    }}
                  >
                    VS
                  </div>
                </div>

                {/* MI */}
                <div style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontSize: 32 }}>🔵</div>
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 22,
                      fontWeight: 700,
                      color: "#004BA0",
                      marginTop: 4,
                    }}
                  >
                    {match?.team2?.shortName || "MI"}
                  </div>
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 28,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {match?.team2Score || "183/8"}
                  </div>
                  <div style={{ fontSize: 12, color: $.muted }}>20.0 overs</div>
                </div>
              </div>
              {/* ===== END FIX ===== */}

              <div
                style={{
                  marginTop: 14,
                  padding: "10px 14px",
                  background: "rgba(46,204,113,.08)",
                  border: "1px solid rgba(46,204,113,.2)",
                  borderRadius: 8,
                  textAlign: "center",
                  fontSize: 13,
                  fontWeight: 600,
                  color: $.green,
                }}
              >
                🏆 {match?.winner?.shortName || "CSK"} won by 9 runs
              </div>
              <GoldBtn
                onClick={() => setTab("predict")}
                style={{ width: "100%", marginTop: 12, textAlign: "center" }}
              >
                🎯 Predict Next Match
              </GoldBtn>
            </div>
          </GlassCard>

          {/* Quick team grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(5,1fr)",
              gap: 8,
              marginTop: 16,
            }}
          >
            {TEAMS.slice(0, 5).map((t) => (
              <div
                key={t.id}
                style={{
                  padding: "10px 6px",
                  background: t.bg,
                  borderRadius: 10,
                  border: `1px solid ${t.color}33`,
                  textAlign: "center",
                  cursor: "pointer",
                  transition: "all .2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <div style={{ fontSize: 20 }}>{t.e}</div>
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    color: t.color,
                    fontFamily: "Rajdhani, sans-serif",
                    marginTop: 2,
                  }}
                >
                  {t.short}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== THALA UNIVERSE =====
const ThalaUniverse = () => {
  const [activeQuote, setActiveQuote] = useState(0);
  const [activeLegend, setActiveLegend] = useState(0);
  useEffect(() => {
    const iv = setInterval(
      () => setActiveQuote((q) => (q + 1) % DHONI_QUOTES.length),
      4000,
    );
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ background: "#06060F", paddingBottom: 60 }}>
      {/* Hero Banner */}
      <div
        style={{
          position: "relative",
          overflow: "hidden",
          padding: "70px 24px",
          background:
            "radial-gradient(ellipse at 50% 0%, rgba(255,203,5,.18) 0%, transparent 65%), linear-gradient(to bottom, #0A0900, #06060F)",
          borderBottom: "1px solid rgba(255,203,5,.12)",
        }}
      >
        {/* Animated yellow wave background */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: `${i * 14}%`,
              left: "-10%",
              right: "-10%",
              height: 1,
              background: `linear-gradient(to right,transparent,rgba(255,203,5,${0.02 + i * 0.01}),transparent)`,
              transform: `rotate(${-2 + i * 0.5}deg)`,
              pointerEvents: "none",
            }}
          />
        ))}
        <div style={{ textAlign: "center", position: "relative" }}>
          <div style={{ fontSize: 60, marginBottom: 8 }}>🦁</div>
          <Tag label="Thala Universe" color="#FFCB05" />
          <h2
            style={{
              fontFamily: "Rajdhani, sans-serif",
              fontSize: "clamp(48px,8vw,90px)",
              fontWeight: 700,
              color: "#fff",
              margin: "12px 0 0",
              lineHeight: 0.95,
              letterSpacing: -2,
            }}
          >
            <span style={{ color: "#FFCB05" }}>MS</span> DHONI
          </h2>
          <p
            style={{
              fontFamily: "Rajdhani, sans-serif",
              fontSize: "clamp(20px,3vw,30px)",
              color: "rgba(255,203,5,.6)",
              fontWeight: 600,
              letterSpacing: 4,
              marginTop: 6,
            }}
          >
            THALA FOR A REASON
          </p>
          <p
            style={{
              fontSize: 15,
              color: $.muted,
              maxWidth: 500,
              margin: "16px auto 0",
              lineHeight: 1.7,
            }}
          >
            The Captain. The Finisher. The Legend. Welcome to a tribute unlike
            any other — celebrating cricket's greatest leader and Chennai's
            eternal heartbeat.
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px" }}>
        {/* Helicopter Animation + Quote Rotator */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
            marginTop: 40,
            alignItems: "start",
          }}
        >
          <GlassCard
            style={{
              background: "rgba(255,203,5,.04)",
              border: "1px solid rgba(255,203,5,.25)",
              overflow: "hidden",
              position: "relative",
              padding: 0,
            }}
          >
            <div
              style={{
                background:
                  "linear-gradient(135deg,rgba(255,203,5,.08),rgba(255,107,53,.06))",
                padding: "28px 24px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: $.muted,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  fontFamily: "Rajdhani, sans-serif",
                  fontWeight: 600,
                  marginBottom: 16,
                }}
              >
                The Legendary Helicopter Shot
              </div>
              <div
                style={{
                  position: "relative",
                  height: 160,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {/* Cricket bat SVG */}
                <svg width="160" height="160" viewBox="0 0 160 160">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="rgba(255,203,5,.06)"
                    stroke="rgba(255,203,5,.15)"
                    strokeWidth="1"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="50"
                    fill="rgba(255,203,5,.04)"
                    stroke="rgba(255,203,5,.1)"
                    strokeWidth="1"
                    strokeDasharray="4,6"
                  />
                  {/* Helicopter blades */}
                  <g className="heli" style={{ transformOrigin: "80px 80px" }}>
                    <rect
                      x="30"
                      y="77"
                      width="100"
                      height="7"
                      rx="3"
                      fill="rgba(255,203,5,.6)"
                    />
                    <rect
                      x="77"
                      y="30"
                      width="7"
                      height="100"
                      rx="3"
                      fill="rgba(255,203,5,.6)"
                    />
                  </g>
                  <circle cx="80" cy="80" r="8" fill="#FFCB05" />
                  <circle cx="80" cy="80" r="4" fill="#000" />
                  {/* bat shape */}
                  <g transform="translate(95,95) rotate(45)">
                    <rect
                      x="-4"
                      y="-30"
                      width="8"
                      height="30"
                      rx="3"
                      fill="rgba(255,203,5,.8)"
                    />
                    <rect
                      x="-6"
                      y="-55"
                      width="12"
                      height="28"
                      rx="4"
                      fill="rgba(255,203,5,.9)"
                    />
                  </g>
                </svg>
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    fontSize: 12,
                    color: "rgba(255,203,5,.6)",
                    fontStyle: "italic",
                  }}
                >
                  🚁 Signature Move
                </div>
              </div>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 13,
                  color: "rgba(255,203,5,.7)",
                  fontWeight: 600,
                  letterSpacing: 1,
                }}
              >
                THE HELICOPTER SHOT
              </div>
              <div style={{ fontSize: 12, color: $.muted, marginTop: 4 }}>
                Invented by MS Dhoni in 2004 — a wrist flick that changed
                cricket forever
              </div>
            </div>
            {/* Stats row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3,1fr)",
                borderTop: "1px solid rgba(255,203,5,.1)",
              }}
            >
              {[
                ["4,978", "IPL Runs"],
                ["220", "Sixes"],
                ["5", "Titles"],
              ].map(([v, l], i) => (
                <div
                  key={i}
                  style={{
                    padding: "16px 10px",
                    textAlign: "center",
                    borderRight:
                      i < 2 ? "1px solid rgba(255,203,5,.1)" : "none",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 24,
                      fontWeight: 700,
                      color: "#FFCB05",
                    }}
                  >
                    {v}
                  </div>
                  <div
                    style={{ fontSize: 10, color: $.muted, letterSpacing: 0.5 }}
                  >
                    {l}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Quote Card */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <GlassCard
              style={{
                background: "rgba(255,203,5,.04)",
                border: "1px solid rgba(255,203,5,.25)",
                minHeight: 160,
              }}
            >
              <div
                style={{
                  fontSize: 32,
                  color: "rgba(255,203,5,.3)",
                  fontFamily: "serif",
                  marginBottom: 8,
                }}
              >
                "
              </div>
              <p
                style={{
                  fontSize: 17,
                  fontStyle: "italic",
                  color: "rgba(255,255,255,.88)",
                  lineHeight: 1.7,
                  fontFamily: "DM Sans, sans-serif",
                  transition: "all .4s",
                }}
              >
                {DHONI_QUOTES[activeQuote].q}
              </p>
              <div
                style={{
                  marginTop: 14,
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#FFCB05",
                  fontFamily: "Rajdhani, sans-serif",
                }}
              >
                — {DHONI_QUOTES[activeQuote].a}
              </div>
              <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
                {DHONI_QUOTES.map((_, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveQuote(i)}
                    style={{
                      width: i === activeQuote ? 20 : 6,
                      height: 6,
                      borderRadius: 3,
                      background:
                        i === activeQuote ? "#FFCB05" : "rgba(255,255,255,.2)",
                      transition: "all .3s",
                      cursor: "pointer",
                    }}
                  />
                ))}
              </div>
            </GlassCard>
            {/* Trophy Cabinet mini */}
            <GlassCard
              style={{
                background: "rgba(255,203,5,.04)",
                border: "1px solid rgba(255,203,5,.2)",
              }}
            >
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#FFCB05",
                  marginBottom: 12,
                  letterSpacing: 0.5,
                }}
              >
                🏆 TROPHY CABINET
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {[
                  { y: 2010, t: "IPL" },
                  { y: 2011, t: "WC" },
                  { y: 2018, t: "IPL" },
                  { y: 2021, t: "IPL" },
                  { y: 2023, t: "IPL" },
                ].map((tr, i) => (
                  <div
                    key={i}
                    style={{
                      padding: "10px 14px",
                      background:
                        "linear-gradient(135deg,rgba(255,203,5,.15),rgba(255,203,5,.05))",
                      borderRadius: 10,
                      border: "1px solid rgba(255,203,5,.3)",
                      textAlign: "center",
                      animation: `trophy3D ${3 + i * 0.5}s ease-in-out infinite`,
                      animationDelay: `${i * 0.3}s`,
                    }}
                  >
                    <div style={{ fontSize: 22 }}>🏆</div>
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#FFCB05",
                      }}
                    >
                      {tr.t}
                    </div>
                    <div style={{ fontSize: 11, color: $.muted }}>{tr.y}</div>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>

        {/* Career Timeline */}
        <div style={{ marginTop: 40 }}>
          <SectionTitle
            title="Career Timeline"
            subtitle="The journey of Mahendra Singh Dhoni — from Ranchi to eternity"
            accent="#FFCB05"
          />
          <div style={{ position: "relative" }}>
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: 0,
                bottom: 0,
                width: 1,
                background:
                  "linear-gradient(to bottom,rgba(255,203,5,.5),rgba(255,203,5,.1))",
                transform: "translateX(-50%)",
              }}
            />
            {DHONI_TIMELINE.map((ev, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  gap: 24,
                  alignItems: "flex-start",
                  marginBottom: 24,
                  flexDirection: i % 2 === 0 ? "row" : "row-reverse",
                }}
              >
                <div
                  style={{ flex: 1, textAlign: i % 2 === 0 ? "right" : "left" }}
                >
                  <GlassCard
                    style={{
                      display: "inline-block",
                      textAlign: i % 2 === 0 ? "right" : "left",
                      padding: "14px 18px",
                      border: "1px solid rgba(255,203,5,.15)",
                    }}
                  >
                    <Tag label={String(ev.y)} color="#FFCB05" />
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#fff",
                        marginTop: 6,
                      }}
                    >
                      {ev.title}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: $.muted,
                        marginTop: 4,
                        lineHeight: 1.5,
                      }}
                    >
                      {ev.desc}
                    </div>
                  </GlassCard>
                </div>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#FFCB05,#E8A000)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    flexShrink: 0,
                    zIndex: 1,
                    boxShadow: "0 0 20px rgba(255,203,5,.4)",
                  }}
                >
                  {ev.e}
                </div>
                <div style={{ flex: 1 }} />
              </div>
            ))}
          </div>
        </div>

        {/* CSK Legends Carousel */}
        <div style={{ marginTop: 40 }}>
          <SectionTitle
            title="CSK Legends"
            subtitle="The men who built the yellow dynasty"
            accent="#FFCB05"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(180px,1fr))",
              gap: 16,
            }}
          >
            {CSK_LEGENDS.map((l, i) => (
              <GlassCard
                key={i}
                onClick={() => setActiveLegend(i)}
                style={{
                  textAlign: "center",
                  border: `1px solid ${i === activeLegend ? "rgba(255,203,5,.6)" : "rgba(255,203,5,.12)"}`,
                  padding: "20px 16px",
                  transition: "all .25s",
                }}
              >
                <div style={{ fontSize: 40, marginBottom: 8 }}>{l.e}</div>
                <div
                  style={{
                    fontFamily: "Rajdhani, sans-serif",
                    fontSize: 16,
                    fontWeight: 700,
                    color: i === activeLegend ? "#FFCB05" : "#fff",
                  }}
                >
                  {l.name}
                </div>
                <Tag
                  label={l.role}
                  color={
                    i === activeLegend ? "#FFCB05" : "rgba(255,255,255,.5)"
                  }
                />
                <div style={{ fontSize: 11, color: $.muted, marginTop: 8 }}>
                  {l.years}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "rgba(255,203,5,.7)",
                    marginTop: 6,
                    fontStyle: "italic",
                  }}
                >
                  {l.stat}
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Fan Message Wall */}
        <div style={{ marginTop: 40 }}>
          <SectionTitle
            title="Fan Wall"
            subtitle="The heartbeat of the Yellow Army — real voices, real emotion"
            accent="#FFCB05"
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))",
              gap: 16,
            }}
          >
            {FAN_WALL.map((f, i) => (
              <GlassCard
                key={i}
                style={{ border: "1px solid rgba(255,203,5,.12)" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg,#FFCB05,#E8A000)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#000",
                        fontFamily: "Rajdhani, sans-serif",
                      }}
                    >
                      {f.u[0].toUpperCase()}
                    </div>
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#FFCB05",
                      }}
                    >
                      @{f.u}
                    </div>
                  </div>
                  <span style={{ fontSize: 11, color: $.muted }}>
                    {f.t} ago
                  </span>
                </div>
                <p
                  style={{
                    fontSize: 13,
                    color: "rgba(255,255,255,.8)",
                    lineHeight: 1.6,
                  }}
                >
                  {f.msg}
                </p>
                <div
                  style={{
                    marginTop: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: 13 }}>❤️</span>
                  <span style={{ fontSize: 12, color: $.muted }}>
                    {f.l.toLocaleString()} loves
                  </span>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Whistle Podu Section */}
        <div
          style={{
            marginTop: 40,
            background:
              "linear-gradient(135deg,rgba(255,203,5,.1),rgba(255,107,53,.06))",
            borderRadius: 20,
            border: "1px solid rgba(255,203,5,.25)",
            padding: 40,
            textAlign: "center",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              fontFamily: "Rajdhani, sans-serif",
              fontSize: "clamp(36px,6vw,72px)",
              fontWeight: 700,
              color: "#FFCB05",
              letterSpacing: 2,
              textTransform: "uppercase",
              marginBottom: 8,
            }}
          >
            🎵 Whistle Podu!
          </div>
          <div
            style={{
              fontSize: 16,
              color: "rgba(255,255,255,.7)",
              marginBottom: 24,
            }}
          >
            The battle cry of the Yellow Army — echoing across every stadium,
            every city, every heart
          </div>
          <div
            style={{
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {[
              "💛 CSK Forever",
              "🦁 Roar Like a Lion",
              "🏆 5 Time Champions",
              "🚁 Thala Dhoni",
              "🎵 Whistle Podu",
              "⭐ Yellow Army",
            ].map((c, i) => (
              <div
                key={i}
                style={{
                  padding: "8px 18px",
                  background: "rgba(255,203,5,.12)",
                  borderRadius: 100,
                  border: "1px solid rgba(255,203,5,.25)",
                  fontSize: 13,
                  color: "#FFCB05",
                  fontWeight: 600,
                  cursor: "pointer",
                  transition: "all .2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,203,5,.25)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,203,5,.12)";
                }}
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== MATCH PREDICTION =====
const PredictionSection = ({ goodcoins, setGoodcoins }) => {
  const [pred, setPred] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [animCoin, setAnimCoin] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [pollVotes, setPollVotes] = useState(
    POLLS.map((p) => p.opts.map((o) => o.v)),
  );
  const [pollVoted, setPollVoted] = useState([null, null, null]);
  const CORRECT_TEAM = "CSK";

  const submitPred = (team) => {
    if (pred) return;
    setPred(team);
    setTimeout(() => {
      setRevealed(true);
      const won = team === CORRECT_TEAM;
      const delta = won ? 10 : -5;
      setGoodcoins((g) => g + delta);
      setAnimCoin(true);
      setToastMsg(
        won
          ? `+10 GoodCoins! Prediction was correct! 🎉`
          : `-5 GoodCoins. Better luck next match!`,
      );
      setTimeout(() => setToastMsg(""), 3500);
    }, 1000);
  };

  const votePoll = (pi, oi) => {
    if (pollVoted[pi] !== null) return;
    setPollVotes((v) => {
      const n = [...v];
      n[pi] = [...n[pi]];
      n[pi][oi]++;
      return n;
    });
    setPollVoted((v) => {
      const n = [...v];
      n[pi] = oi;
      return n;
    });
  };

  return (
    <div
      style={{
        background: "#06060F",
        minHeight: "100vh",
        padding: "40px 24px 60px",
      }}
    >
      {toastMsg && (
        <div
          className="fadein"
          style={{
            position: "fixed",
            top: 80,
            right: 24,
            zIndex: 1000,
            padding: "14px 20px",
            borderRadius: 12,
            background: toastMsg.includes("+")
              ? "rgba(46,204,113,.9)"
              : "rgba(231,76,60,.9)",
            color: "#fff",
            fontWeight: 700,
            fontFamily: "Rajdhani, sans-serif",
            fontSize: 15,
            boxShadow: "0 8px 32px rgba(0,0,0,.4)",
          }}
        >
          {toastMsg}
        </div>
      )}
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 32,
          }}
        >
          <SectionTitle
            title="Match Prediction"
            subtitle="Predict today's match and earn GoodCoins"
            accent="#F5C518"
          />
          <CoinDisplay amount={goodcoins} animate={animCoin} />
        </div>

        <div
          style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 24 }}
        >
          {/* Prediction Card */}
          <div>
            <GlassCard
              style={{
                border: "1px solid rgba(245,197,24,.3)",
                padding: 0,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  padding: "20px 24px",
                  background:
                    "linear-gradient(135deg,rgba(245,197,24,.1),rgba(255,107,53,.06))",
                  borderBottom: "1px solid rgba(255,255,255,.06)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Tag label="IPL 2026 • Match 38" />
                  <LiveIndicator />
                </div>
                <div
                  style={{
                    fontFamily: "Rajdhani, sans-serif",
                    fontSize: 14,
                    color: $.muted,
                    marginTop: 6,
                  }}
                >
                  📍 Wankhede Stadium, Mumbai · Today, 7:30 PM
                </div>
              </div>
              <div style={{ padding: "28px 24px" }}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr auto 1fr",
                    gap: 16,
                    alignItems: "center",
                    marginBottom: 28,
                  }}
                >
                  {[
                    { n: "CSK", e: "🦁", c: "#FFCB05", rec: "W W W L W" },
                    { n: "MI", e: "🔵", c: "#4A9EFF", rec: "L W W W L" },
                  ].map((t, i) => (
                    <div key={i} style={{ textAlign: "center" }}>
                      <div style={{ fontSize: 44 }}>{t.e}</div>
                      <div
                        style={{
                          fontFamily: "Rajdhani, sans-serif",
                          fontSize: 24,
                          fontWeight: 700,
                          color: t.c,
                          marginTop: 4,
                        }}
                      >
                        {t.n}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: $.muted,
                          marginTop: 6,
                          letterSpacing: 0.5,
                        }}
                      >
                        RECENT: {t.rec}
                      </div>
                    </div>
                  ))}
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 28,
                        fontWeight: 700,
                        color: $.gold,
                      }}
                    >
                      VS
                    </div>
                  </div>
                </div>

                {!pred ? (
                  <div>
                    <div
                      style={{
                        fontSize: 14,
                        color: $.muted,
                        textAlign: "center",
                        marginBottom: 16,
                      }}
                    >
                      Who will win? Correct = +10 GC · Wrong = -5 GC
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 12,
                      }}
                    >
                      {[
                        { n: "CSK", c: "#FFCB05", e: "🦁" },
                        { n: "MI", c: "#4A9EFF", e: "🔵" },
                      ].map((t) => (
                        <button
                          key={t.n}
                          onClick={() => submitPred(t.n)}
                          style={{
                            padding: "16px",
                            background: `${t.c}15`,
                            border: `2px solid ${t.c}40`,
                            borderRadius: 12,
                            color: t.c,
                            fontFamily: "Rajdhani, sans-serif",
                            fontSize: 20,
                            fontWeight: 700,
                            cursor: "pointer",
                            transition: "all .2s",
                            letterSpacing: 0.5,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = `${t.c}30`;
                            e.currentTarget.style.transform = "scale(1.03)";
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = `${t.c}15`;
                            e.currentTarget.style.transform = "scale(1)";
                          }}
                        >
                          {t.e} {t.n}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : !revealed ? (
                  <div style={{ textAlign: "center", padding: "20px 0" }}>
                    <div style={{ fontSize: 16, color: $.muted }}>
                      Checking result...
                    </div>
                    <div
                      style={{
                        marginTop: 12,
                        display: "flex",
                        justifyContent: "center",
                        gap: 6,
                      }}
                    >
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          style={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: "#FFCB05",
                            animation: `liveDot 1s infinite`,
                            animationDelay: `${i * 0.2}s`,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    className="fadein"
                    style={{
                      textAlign: "center",
                      padding: "14px",
                      background:
                        pred === CORRECT_TEAM
                          ? "rgba(46,204,113,.08)"
                          : "rgba(231,76,60,.08)",
                      borderRadius: 12,
                      border: `1px solid ${pred === CORRECT_TEAM ? "rgba(46,204,113,.3)" : "rgba(231,76,60,.3)"}`,
                    }}
                  >
                    <div style={{ fontSize: 36 }}>
                      {pred === CORRECT_TEAM ? "🎉" : "😔"}
                    </div>
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 20,
                        fontWeight: 700,
                        color: pred === CORRECT_TEAM ? $.green : $.red,
                        marginTop: 8,
                      }}
                    >
                      {pred === CORRECT_TEAM
                        ? `Correct! You predicted ${pred}`
                        : `Wrong! Match was won by ${CORRECT_TEAM}`}
                    </div>
                    <div style={{ fontSize: 14, color: $.muted, marginTop: 4 }}>
                      {pred === CORRECT_TEAM
                        ? "+10 GoodCoins earned! 🪙"
                        : "-5 GoodCoins deducted"}
                    </div>
                    <button
                      onClick={() => {
                        setPred(null);
                        setRevealed(false);
                      }}
                      style={{
                        marginTop: 14,
                        padding: "8px 20px",
                        background: "rgba(255,255,255,.06)",
                        border: "1px solid rgba(255,255,255,.15)",
                        borderRadius: 8,
                        color: "#fff",
                        cursor: "pointer",
                        fontFamily: "Rajdhani, sans-serif",
                        fontWeight: 600,
                        fontSize: 13,
                      }}
                    >
                      Predict Next Match
                    </button>
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Ball-by-ball */}
            <GlassCard style={{ marginTop: 20 }}>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <LiveIndicator /> Ball-by-Ball
              </div>
              {BALL_EVENTS.map((b, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "8px 0",
                    borderBottom: "1px solid rgba(255,255,255,.04)",
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 12,
                      fontWeight: 700,
                      color: $.gold,
                      minWidth: 32,
                    }}
                  >
                    {b.b}
                  </span>
                  <span style={{ fontSize: 16 }}>{b.e}</span>
                  <span
                    style={{
                      fontSize: 13,
                      color: "rgba(255,255,255,.75)",
                      flex: 1,
                    }}
                  >
                    {b.txt}
                  </span>
                  <span
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 14,
                      fontWeight: 700,
                      color:
                        b.runs === 6
                          ? "#FFCB05"
                          : b.runs === 4
                            ? $.green
                            : $.muted,
                    }}
                  >
                    {b.runs > 0 ? `+${b.runs}` : "—"}
                  </span>
                </div>
              ))}
            </GlassCard>
          </div>

          {/* Right column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* Win probability chart */}
            <GlassCard style={{ padding: "20px 16px" }}>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: 16,
                }}
              >
                Win Probability
              </div>
              <ResponsiveContainer width="100%" height={160}>
                <AreaChart data={WIN_DATA}>
                  <defs>
                    <linearGradient id="cskGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FFCB05" stopOpacity=".4" />
                      <stop offset="95%" stopColor="#FFCB05" stopOpacity="0" />
                    </linearGradient>
                    <linearGradient id="miGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4A9EFF" stopOpacity=".3" />
                      <stop offset="95%" stopColor="#4A9EFF" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="o"
                    tick={{ fill: "rgba(255,255,255,.4)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: "#0D0D1A",
                      border: "1px solid rgba(245,197,24,.3)",
                      borderRadius: 8,
                      fontSize: 12,
                      color: "#fff",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="csk"
                    name="CSK %"
                    stroke="#FFCB05"
                    strokeWidth={2}
                    fill="url(#cskGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="mi"
                    name="MI %"
                    stroke="#4A9EFF"
                    strokeWidth={2}
                    fill="url(#miGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  marginTop: 8,
                  justifyContent: "center",
                }}
              >
                {[
                  { c: "#FFCB05", l: "CSK" },
                  { c: "#4A9EFF", l: "MI" },
                ].map((x) => (
                  <div
                    key={x.l}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 4,
                      fontSize: 11,
                      color: $.muted,
                    }}
                  >
                    <div
                      style={{
                        width: 10,
                        height: 3,
                        borderRadius: 2,
                        background: x.c,
                      }}
                    />
                    {x.l}
                  </div>
                ))}
              </div>
            </GlassCard>

            {/* Leaderboard */}
            <GlassCard>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: 16,
                }}
              >
                🏆 Leaderboard
              </div>
              {LEADERBOARD.map((u, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: "10px 0",
                    borderBottom: "1px solid rgba(255,255,255,.04)",
                  }}
                >
                  <span style={{ fontSize: i < 3 ? 18 : 14 }}>{u.badge}</span>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 14,
                        fontWeight: 600,
                        color: i === 0 ? "#FFCB05" : "#fff",
                      }}
                    >
                      {u.name}
                    </div>
                    <div style={{ fontSize: 11, color: $.muted }}>
                      Accuracy: {u.acc} · Streak: {u.streak}🔥
                    </div>
                  </div>
                  <CoinDisplay amount={u.coins} />
                </div>
              ))}
            </GlassCard>

            {/* Fan Polls */}
            <GlassCard>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: 16,
                }}
              >
                📊 Fan Polls
              </div>
              {POLLS.slice(0, 1).map((poll, pi) => (
                <div key={pi}>
                  <div
                    style={{
                      fontSize: 14,
                      color: "rgba(255,255,255,.85)",
                      marginBottom: 12,
                      fontWeight: 500,
                    }}
                  >
                    {poll.q}
                  </div>
                  {poll.opts.map((opt, oi) => {
                    const totalVotes = pollVotes[pi].reduce((a, b) => a + b, 0);
                    const pct = Math.round(
                      (pollVotes[pi][oi] / totalVotes) * 100,
                    );
                    const voted = pollVoted[pi] === oi;
                    return (
                      <div
                        key={oi}
                        onClick={() => votePoll(pi, oi)}
                        style={{ marginBottom: 8, cursor: "pointer" }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 4,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 13,
                              color: voted ? "#FFCB05" : "rgba(255,255,255,.7)",
                              fontWeight: voted ? 700 : 400,
                            }}
                          >
                            {opt.l}
                          </span>
                          <span style={{ fontSize: 13, color: $.muted }}>
                            {pct}%
                          </span>
                        </div>
                        <div
                          style={{
                            height: 6,
                            background: "rgba(255,255,255,.08)",
                            borderRadius: 3,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              height: "100%",
                              width: `${pct}%`,
                              background: voted
                                ? "#FFCB05"
                                : "rgba(255,255,255,.2)",
                              borderRadius: 3,
                              transition: "width .6s ease",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  <div style={{ fontSize: 11, color: $.muted, marginTop: 8 }}>
                    Total:{" "}
                    {pollVotes[pi].reduce((a, b) => a + b, 0).toLocaleString()}{" "}
                    votes
                  </div>
                </div>
              ))}
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== NEWS + CELEBRITY =====
const NewsSection = () => {
  const [activeTab, setActiveTab] = useState("news");
  return (
    <div
      style={{
        background: "#06060F",
        minHeight: "100vh",
        padding: "40px 24px 60px",
      }}
    >
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <SectionTitle
          title="CSK Newsroom"
          subtitle="Live updates, deep dives, and breaking stories from the Yellow World"
          accent="#F5C518"
        />
        <div
          style={{
            display: "flex",
            gap: 4,
            marginBottom: 28,
            background: "rgba(255,255,255,.04)",
            borderRadius: 10,
            padding: 4,
            width: "fit-content",
          }}
        >
          {[
            { id: "news", l: "📰 CSK News" },
            { id: "celeb", l: "🌟 Celebrity Lounge" },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontFamily: "Rajdhani, sans-serif",
                fontWeight: 700,
                fontSize: 13,
                letterSpacing: 0.5,
                transition: "all .2s",
                background: activeTab === t.id ? "#F5C518" : "transparent",
                color: activeTab === t.id ? "#000" : "rgba(255,255,255,.6)",
              }}
            >
              {t.l}
            </button>
          ))}
        </div>

        {activeTab === "news" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))",
              gap: 20,
            }}
          >
            {NEWS.map((n) => (
              <GlassCard
                key={n.id}
                onClick={() => {}}
                style={{ padding: 0, overflow: "hidden" }}
              >
                <div
                  style={{
                    height: 5,
                    background: `linear-gradient(to right,${n.color},transparent)`,
                  }}
                />
                <div style={{ padding: "18px 20px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <Tag label={n.tag} color={n.color} />
                    <span style={{ fontSize: 11, color: $.muted }}>
                      {n.time}
                    </span>
                  </div>
                  <div style={{ fontSize: 32, marginBottom: 8 }}>{n.e}</div>
                  <div
                    style={{
                      fontFamily: "Rajdhani, sans-serif",
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#fff",
                      lineHeight: 1.3,
                      marginBottom: 8,
                    }}
                  >
                    {n.title}
                  </div>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 12 }}
                  >
                    <span style={{ fontSize: 12, color: $.muted }}>
                      👁 {n.views} views
                    </span>
                    <span
                      style={{
                        fontSize: 12,
                        color: "rgba(245,197,24,.6)",
                        cursor: "pointer",
                      }}
                    >
                      Read more →
                    </span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {activeTab === "celeb" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))",
              gap: 20,
            }}
          >
            {CELEBRITIES.map((c, i) => (
              <GlassCard
                key={i}
                style={{ border: "1px solid rgba(255,255,255,.08)" }}
              >
                <div style={{ display: "flex", gap: 14, marginBottom: 14 }}>
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      background:
                        "linear-gradient(135deg,rgba(245,197,24,.2),rgba(255,107,53,.2))",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 24,
                      flexShrink: 0,
                      border: "1px solid rgba(245,197,24,.2)",
                    }}
                  >
                    {c.emoji}
                  </div>
                  <div>
                    <div
                      style={{
                        fontFamily: "Rajdhani, sans-serif",
                        fontSize: 16,
                        fontWeight: 700,
                        color: "#fff",
                      }}
                    >
                      {c.name}
                    </div>
                    <div style={{ fontSize: 12, color: $.muted }}>{c.type}</div>
                    <Tag
                      label={`Fan of ${c.team}`}
                      color={
                        c.team === "CSK"
                          ? "#FFCB05"
                          : c.team === "MI"
                            ? "#4A9EFF"
                            : c.team === "KKR"
                              ? "#D4AF37"
                              : "#E23B72"
                      }
                    />
                  </div>
                </div>
                <div
                  style={{
                    background: "rgba(255,255,255,.03)",
                    borderRadius: 10,
                    padding: "14px 16px",
                    borderLeft: "3px solid rgba(245,197,24,.4)",
                  }}
                >
                  <p
                    style={{
                      fontSize: 13,
                      fontStyle: "italic",
                      color: "rgba(255,255,255,.8)",
                      lineHeight: 1.6,
                    }}
                  >
                    {c.reaction}
                  </p>
                </div>
                <div style={{ marginTop: 10, fontSize: 11, color: $.muted }}>
                  📍 {c.event}
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// ===== AI FAN ZONE =====
const FanZone = () => {
  const [msgs, setMsgs] = useState([
    {
      role: "assistant",
      content:
        "Hey Cricket Fan! 👋 I'm WhistleBot — your AI cricket companion. Ask me anything about IPL, CSK, MS Dhoni, player stats, match analysis, or predictions! 💛🏏",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const sendMsg = useCallback(
    async (text) => {
      const userMsg = text || input;
      if (!userMsg.trim() || loading) return;
      setInput("");
      const newMsgs = [...msgs, { role: "user", content: userMsg }];
      setMsgs(newMsgs);
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/chat`, {
          method: "POST",
          headers: { "Content-Type": "application/json", ...authHeader() },
          body: JSON.stringify({ message: userMsg, history: newMsgs }),
        });
        const data = await res.json();
        const reply = data.reply || "Sorry, couldn't connect right now!";
        setMsgs((m) => [...m, { role: "assistant", content: reply }]);
      } catch {
        setMsgs((m) => [
          ...m,
          {
            role: "assistant",
            content:
              "Network error! But hey — CSK will always win in my heart! 💛 Try again?",
          },
        ]);
      }
      setLoading(false);
    },
    [msgs, input, loading],
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, loading]);

  const suggestions = [
    "Who is the best IPL captain?",
    "Dhoni vs Kohli stats comparison",
    "CSK 2026 predictions",
    "Best helicopter shot moments",
    "IPL 2026 top run scorers",
  ];

  return (
    <div
      style={{
        background: "#06060F",
        minHeight: "100vh",
        padding: "40px 24px 60px",
      }}
    >
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <SectionTitle
          title="Fan Zone"
          subtitle="AI Cricket Chatbot · Fan Polls · Community Hub"
          accent="#F5C518"
        />
        <div
          style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 24 }}
        >
          {/* AI Chatbot */}
          <GlassCard
            style={{
              padding: 0,
              overflow: "hidden",
              border: "1px solid rgba(245,197,24,.25)",
              display: "flex",
              flexDirection: "column",
              height: 580,
            }}
          >
            <div
              style={{
                padding: "16px 20px",
                background:
                  "linear-gradient(135deg,rgba(245,197,24,.1),rgba(255,107,53,.06))",
                borderBottom: "1px solid rgba(255,255,255,.06)",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#F5C518,#E8A000)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                }}
              >
                🤖
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "Rajdhani, sans-serif",
                    fontWeight: 700,
                    color: "#fff",
                    fontSize: 16,
                  }}
                >
                  WhistleBot
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: $.green,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      background: $.green,
                      display: "inline-block",
                    }}
                  />
                  AI Cricket Expert · Online
                </div>
              </div>
              <Tag
                label="Powered by Claude"
                color="#9B59B6"
                style={{ marginLeft: "auto" }}
              />
            </div>
            <div
              style={{
                flex: 1,
                overflowY: "auto",
                padding: "16px 20px",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {msgs.map((m, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    flexDirection: m.role === "user" ? "row-reverse" : "row",
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background:
                        m.role === "user"
                          ? "linear-gradient(135deg,#4A9EFF,#1a6bcc)"
                          : "linear-gradient(135deg,#F5C518,#E8A000)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      flexShrink: 0,
                    }}
                  >
                    {m.role === "user" ? "👤" : "🤖"}
                  </div>
                  <div
                    style={{
                      maxWidth: "75%",
                      padding: "10px 14px",
                      borderRadius:
                        m.role === "user"
                          ? "12px 4px 12px 12px"
                          : "4px 12px 12px 12px",
                      background:
                        m.role === "user"
                          ? "rgba(74,158,255,.15)"
                          : "rgba(245,197,24,.08)",
                      border: `1px solid ${m.role === "user" ? "rgba(74,158,255,.2)" : "rgba(245,197,24,.15)"}`,
                      fontSize: 13,
                      color: "rgba(255,255,255,.88)",
                      lineHeight: 1.6,
                      whiteSpace: "pre-wrap",
                    }}
                  >
                    {m.content}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg,#F5C518,#E8A000)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                    }}
                  >
                    🤖
                  </div>
                  <div
                    style={{
                      padding: "12px 16px",
                      background: "rgba(245,197,24,.06)",
                      borderRadius: "4px 12px 12px 12px",
                      border: "1px solid rgba(245,197,24,.1)",
                      display: "flex",
                      gap: 4,
                      alignItems: "center",
                    }}
                  >
                    {[0, 1, 2].map((i) => (
                      <div
                        key={i}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: "rgba(245,197,24,.6)",
                          animation: "liveDot 1s infinite",
                          animationDelay: `${i * 0.25}s`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
            {/* Quick suggestions */}
            <div
              style={{
                padding: "8px 16px",
                borderTop: "1px solid rgba(255,255,255,.05)",
                display: "flex",
                gap: 6,
                overflowX: "auto",
                scrollbarWidth: "none",
              }}
            >
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => sendMsg(s)}
                  style={{
                    padding: "5px 12px",
                    background: "rgba(245,197,24,.08)",
                    border: "1px solid rgba(245,197,24,.2)",
                    borderRadius: 100,
                    color: "rgba(245,197,24,.8)",
                    fontSize: 11,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    fontFamily: "DM Sans, sans-serif",
                    transition: "background .2s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.background = "rgba(245,197,24,.18)";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = "rgba(245,197,24,.08)";
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div
              style={{
                padding: "12px 16px",
                borderTop: "1px solid rgba(255,255,255,.06)",
                display: "flex",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", gap: 10, flex: 1 }}>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMsg();
                  }}
                  placeholder="Ask about IPL, CSK, Dhoni..."
                  style={{
                    flex: 1,
                    background: "rgba(255,255,255,.05)",
                    border: "1px solid rgba(255,255,255,.1)",
                    borderRadius: 8,
                    padding: "10px 14px",
                    color: "#fff",
                    fontSize: 13,
                    outline: "none",
                    fontFamily: "DM Sans, sans-serif",
                  }}
                />
                <GoldBtn
                  onClick={() => sendMsg()}
                  style={{ padding: "10px 18px", flexShrink: 0 }}
                >
                  ↑
                </GoldBtn>
              </div>
            </div>
          </GlassCard>

          {/* Right col: Polls + Fan activity */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <GlassCard>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: 16,
                }}
              >
                📊 Live Fan Polls
              </div>
              {POLLS.map((poll, pi) => {
                const [votes, setVotes] = useState(poll.opts.map((o) => o.v));
                const [voted, setVoted] = useState(null);
                const vote = (oi) => {
                  if (voted !== null) return;
                  setVotes((v) => {
                    const n = [...v];
                    n[oi]++;
                    return n;
                  });
                  setVoted(oi);
                };
                const total = votes.reduce((a, b) => a + b, 0);
                return (
                  <div
                    key={pi}
                    style={{
                      marginBottom: pi < POLLS.length - 1 ? 20 : 0,
                      paddingBottom: pi < POLLS.length - 1 ? 20 : 0,
                      borderBottom:
                        pi < POLLS.length - 1
                          ? "1px solid rgba(255,255,255,.06)"
                          : "none",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "rgba(255,255,255,.85)",
                        marginBottom: 10,
                      }}
                    >
                      {poll.q}
                    </div>
                    {poll.opts.map((opt, oi) => {
                      const pct = Math.round((votes[oi] / total) * 100);
                      return (
                        <div
                          key={oi}
                          onClick={() => vote(oi)}
                          style={{ marginBottom: 6, cursor: "pointer" }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              marginBottom: 3,
                            }}
                          >
                            <span
                              style={{
                                fontSize: 12,
                                color:
                                  voted === oi
                                    ? "#FFCB05"
                                    : "rgba(255,255,255,.65)",
                                fontWeight: voted === oi ? 700 : 400,
                              }}
                            >
                              {opt.l}
                            </span>
                            <span style={{ fontSize: 12, color: $.muted }}>
                              {pct}%
                            </span>
                          </div>
                          <div
                            style={{
                              height: 5,
                              background: "rgba(255,255,255,.07)",
                              borderRadius: 3,
                            }}
                          >
                            <div
                              style={{
                                height: "100%",
                                width: `${pct}%`,
                                background:
                                  voted === oi
                                    ? "linear-gradient(to right,#FFCB05,#E8A000)"
                                    : "rgba(255,255,255,.18)",
                                borderRadius: 3,
                                transition: "width .6s",
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                    <div style={{ fontSize: 10, color: $.muted, marginTop: 4 }}>
                      {total.toLocaleString()} votes
                    </div>
                  </div>
                );
              })}
            </GlassCard>

            {/* Fan Activity Feed */}
            <GlassCard>
              <div
                style={{
                  fontFamily: "Rajdhani, sans-serif",
                  fontSize: 16,
                  fontWeight: 700,
                  color: "#fff",
                  marginBottom: 14,
                }}
              >
                🔥 Fan Activity
              </div>
              {[
                { e: "🪙", txt: "ThalaFan_MSD7 earned +10 GoodCoins", t: "1m" },
                {
                  e: "🎯",
                  txt: "YellowArmy99 predicted CSK correctly",
                  t: "3m",
                },
                { e: "💛", txt: "42 new fans joined Thala Universe", t: "5m" },
                {
                  e: "📊",
                  txt: 'New poll: "Who wins IPL 2026?" — 4.5K votes',
                  t: "8m",
                },
                {
                  e: "🏆",
                  txt: "WhistlePodu_G hit 12-match prediction streak!",
                  t: "12m",
                },
              ].map((a, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 0",
                    borderBottom: "1px solid rgba(255,255,255,.04)",
                  }}
                >
                  <span style={{ fontSize: 16 }}>{a.e}</span>
                  <span
                    style={{
                      fontSize: 12,
                      color: "rgba(255,255,255,.7)",
                      flex: 1,
                      lineHeight: 1.4,
                    }}
                  >
                    {a.txt}
                  </span>
                  <span style={{ fontSize: 10, color: $.muted }}>
                    {a.t} ago
                  </span>
                </div>
              ))}
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===== TEAMS OVERVIEW =====
const TeamsSection = ({ teams }) => (
  <div
    style={{
      background: "#06060F",
      minHeight: "100vh",
      padding: "40px 24px 60px",
    }}
  >
    <div style={{ maxWidth: 1200, margin: "0 auto" }}>
      <SectionTitle
        title="IPL Teams 2026"
        subtitle="All 10 franchises — history, stats, and squads"
        accent="#F5C518"
      />
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))",
          gap: 16,
        }}
      >
        {teams.map((t) => (
          <GlassCard
            key={t.id}
            onClick={() => {}}
            style={{
              background: t.bg,
              border: `1px solid ${t.color}30`,
              padding: "22px 18px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <div style={{ fontSize: 40 }}>{t.e}</div>
              <Tag label={`${t.t}x 🏆`} color={t.color} />
            </div>
            <div
              style={{
                fontFamily: "Rajdhani, sans-serif",
                fontSize: 20,
                fontWeight: 700,
                color: t.color,
              }}
            >
              {t.short}
            </div>
            <div
              style={{
                fontSize: 12,
                color: "rgba(255,255,255,.55)",
                marginTop: 2,
                marginBottom: 12,
              }}
            >
              {t.name}
            </div>
            <Divider />
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
                marginTop: 12,
              }}
            >
              <div>
                <div
                  style={{ fontSize: 10, color: $.muted, letterSpacing: 0.5 }}
                >
                  CAPTAIN
                </div>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#fff",
                    marginTop: 2,
                  }}
                >
                  {t.captain}
                </div>
              </div>
              <div>
                <div
                  style={{ fontSize: 10, color: $.muted, letterSpacing: 0.5 }}
                >
                  WIN %
                </div>
                <div
                  style={{
                    fontFamily: "Rajdhani, sans-serif",
                    fontSize: 18,
                    fontWeight: 700,
                    color: t.color,
                    marginTop: 1,
                  }}
                >
                  {t.w}%
                </div>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  </div>
);

// ===== NAVBAR =====
const Navbar = ({ activeTab, setTab, goodcoins }) => {
  const TABS = [
    { id: "home", label: "🏟 Home" },
    { id: "thala", label: "💛 Thala Universe" },
    { id: "predict", label: "🎯 Predict" },
    { id: "teams", label: "🏏 Teams" },
    { id: "news", label: "📰 Newsroom" },
    { id: "fanzone", label: "🤖 Fan Zone" },
  ];
  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        background: "rgba(6,6,15,.92)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(245,197,24,.12)",
        padding: "0 24px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: 62,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            fontFamily: "Rajdhani, sans-serif",
            fontSize: 22,
            fontWeight: 700,
            color: "#fff",
            letterSpacing: -1,
          }}
        >
          Whistle<span style={{ color: "#F5C518" }}>Verse</span>
        </div>
        <Tag label="IPL 2026" color="#F5C518" />
      </div>
      <div style={{ display: "flex", gap: 2 }}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{
              padding: "6px 14px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontFamily: "Rajdhani, sans-serif",
              fontWeight: 600,
              fontSize: 13,
              letterSpacing: 0.3,
              transition: "all .2s",
              background:
                activeTab === t.id ? "rgba(245,197,24,.15)" : "transparent",
              color: activeTab === t.id ? "#F5C518" : "rgba(255,255,255,.55)",
              borderBottom:
                activeTab === t.id
                  ? `2px solid #F5C518`
                  : "2px solid transparent",
            }}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <CoinDisplay amount={goodcoins} />
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: "linear-gradient(135deg,#F5C518,#E8A000)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 16,
            cursor: "pointer",
          }}
        >
          👤
        </div>
      </div>
    </nav>
  );
};

// ===== MAIN APP =====
const CSKSquad = ({ players }) => {
  return (
    <section
      style={{
        maxWidth: 1200,
        margin: "40px auto",
        padding: "0 24px",
      }}
    >
      <h2
        style={{
          fontFamily: "Rajdhani, sans-serif",
          fontSize: 36,
          color: "#FFCB05",
          marginBottom: 24,
        }}
      >
        🦁 CSK Squad
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 20,
        }}
      >
        {players.map((player) => (
          <div
            key={player.id}
            style={{
              background: "rgba(255,203,5,.08)",
              border: "1px solid rgba(255,203,5,.25)",
              borderRadius: 16,
              padding: 20,
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                marginBottom: 10,
              }}
            >
              {player.name}
            </div>

            <div style={{ color: "#FFCB05" }}>{player.role}</div>

            <div style={{ marginTop: 12 }}>Matches: {player.matches}</div>

            <div>Runs: {player.runs}</div>

            <div>Wickets: {player.wickets}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

function WhistleVerse() {
  const [activeTab, setActiveTab] = useState("home");
  const [goodcoins, setGoodcoins] = useState(1250);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/teams")
      .then((res) => {
        const formattedTeams = res.data.teams.map((team) => ({
          id: team.shortName.toLowerCase(),
          name: team.name,
          short: team.shortName,
          captain: team.captain,
          coach: team.coach,
          t: team.titles,
          w: team.winPercentage,
          color:
            team.shortName === "CSK"
              ? "#FFCB05"
              : team.shortName === "MI"
                ? "#004BA0"
                : team.shortName === "RCB"
                  ? "#EC1C24"
                  : "#F5C518",
          bg:
            team.shortName === "CSK"
              ? "rgba(255,203,5,.08)"
              : team.shortName === "MI"
                ? "rgba(0,75,160,.10)"
                : team.shortName === "RCB"
                  ? "rgba(236,28,36,.10)"
                  : "rgba(245,197,24,.08)",
          e:
            team.shortName === "CSK"
              ? "🦁"
              : team.shortName === "MI"
                ? "🔵"
                : team.shortName === "RCB"
                  ? "🔴"
                  : "🏏",
        }));
        setTeams(formattedTeams);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/players")
      .then((res) => {
        console.log("Players:", res.data);
        setPlayers(res.data.players);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/matches")
      .then((res) => {
        console.log("Matches:", res.data);
        setMatches(res.data.matches);
      })
      .catch(console.error);
  }, []);

  return (
    <div
      style={{
        fontFamily: "DM Sans, sans-serif",
        background: $.bg,
        color: $.text,
        minHeight: "100vh",
      }}
    >
      <style>{CSS}</style>
      <Navbar
        activeTab={activeTab}
        setTab={setActiveTab}
        goodcoins={goodcoins}
      />
      {activeTab === "home" && (
        <>
          <HeroSection setTab={setActiveTab} matches={matches} />
          <CSKSquad players={players} />
        </>
      )}
      {activeTab === "thala" && <ThalaUniverse />}
      {activeTab === "predict" && (
        <PredictionSection goodcoins={goodcoins} setGoodcoins={setGoodcoins} />
      )}
      {activeTab === "teams" && <TeamsSection teams={teams} />}
      {activeTab === "news" && <NewsSection />}
      {activeTab === "fanzone" && <FanZone />}
      <footer
        style={{
          background: "rgba(0,0,0,.4)",
          borderTop: "1px solid rgba(245,197,24,.1)",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "Rajdhani, sans-serif",
            fontSize: 18,
            fontWeight: 700,
            color: "rgba(245,197,24,.6)",
            marginBottom: 4,
          }}
        >
          WhistleVerse
        </div>
        <div style={{ fontSize: 12, color: $.muted }}>
          The Ultimate IPL Fan Platform · IPL 2026 · Powered by WhistleVerse AI
        </div>
        <div
          style={{ fontSize: 11, color: "rgba(255,255,255,.2)", marginTop: 8 }}
        >
          💛 Whistle Podu! CSK Forever 🦁
        </div>
      </footer>
    </div>
  );
}
export default WhistleVerse;