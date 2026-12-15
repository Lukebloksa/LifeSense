export type MetricSlug =
  | "humidity"
  | "air-temperature"
  | "surface-temperature"
  | "co2";

export type ScaleTone = "high" | "low" | "ideal" | "cool";

export interface ScaleSegment {
  range: string;
  label: string;
  tone: ScaleTone;
  isIdeal?: boolean;
  /** Relative size weight along the scale bar */
  weight: number;
  // value bounds of segment, open ranges (< 20°C) have assumed bound
  min: number;
  max: number;
}

export interface BulletPoint {
  title: string;
  description: string;
}

export interface ExplanationContent {
  slug: MetricSlug;
  // sensor types from backend shown on this page
  sensorTypes: string[];
  navLabel: string;
  mobileLabel: string;
  title: string;
  subtitle: string;
  summaryTitle: string;
  summaryBody: string;
  primarySection: {
    heading: string;
    lead: string;
    bullets: BulletPoint[];
  };
  secondarySection: {
    heading: string;
    body: string;
  };
  preventionSection: {
    heading: string;
    steps: string[];
  };
  scale: {
    title: string;
    idealLabel: string;
    comfortTargetNote: string;
    /** Ordered low-to-high; desktop vertical bar renders reversed (high on top). */
    segments: ScaleSegment[];
  };
}

export const METRIC_ORDER: MetricSlug[] = [
  "air-temperature",
  "humidity",
  "surface-temperature",
  "co2",
];

export const DEFAULT_METRIC: MetricSlug = "humidity";

export const EXPLANATION_CONTENT: Record<MetricSlug, ExplanationContent> = {
  humidity: {
    slug: "humidity",
    sensorTypes: ["humidity"],
    navLabel: "Humidity",
    mobileLabel: "Humidity",
    title: "Humidity & Well-Being",
    subtitle:
      "General guide to indoor humidity levels, health effects, and how to keep your room balanced.",
    summaryTitle: "Recommended Indoor Humidity: 40% – 60%",
    summaryBody:
      "Relative humidity measures how much water vapor the air holds at a given temperature. Staying within 40–60% keeps breathing comfortable, supports quality sleep, and protects walls, furniture, and electronics.",
    primarySection: {
      heading: "Why is High Humidity Bad?",
      lead: "When indoor relative humidity stays consistently above 60%, excess moisture settles on cooler surfaces and creates an unhealthy indoor climate:",
      bullets: [
        {
          title: "Mold & Condensation",
          description:
            "Water vapor condenses on windows, exterior corners, and behind furniture, encouraging mold and mildew growth.",
        },
        {
          title: "Allergens & Dust Mites",
          description:
            "Dust mites thrive in damp air above 60%, which can trigger allergies, asthma, and skin irritation.",
        },
        {
          title: "Thermal Discomfort",
          description:
            "High humidity slows natural sweat evaporation, making rooms feel warmer, stuffy, and harder to sleep in.",
        },
      ],
    },
    secondarySection: {
      heading: "What Happens When Air Is Too Dry (< 40%)?",
      body: "Overly dry air—common in winter when heating runs continuously—pulls moisture from your skin, eyes, and nasal passages. Levels below 30% increase static electricity, irritate your throat, and can cause wooden floors or instruments to shrink and crack.",
    },
    preventionSection: {
      heading: "How to Prevent & Maintain Balance",
      steps: [
        "Ventilate with short, cross-breeze bursts: Open opposite windows fully for 5–10 minutes rather than leaving one window tilted all day.",
        "Exhaust steam at the source: Run kitchen and bathroom fans while cooking or showering, and avoid drying laundry indoors.",
        "Adjust with seasons: Use a dehumidifier in damp summer months and a humidifier when winter heating drops humidity below 40%.",
      ],
    },
    scale: {
      title: "Humidity Scale",
      idealLabel: "Ideal: 40–60%",
      comfortTargetNote: "Aim for 45–55% at 20–24°C for best air quality.",
      segments: [
        { range: "0–30%", label: "Too Dry", tone: "cool", weight: 30, min: 0, max: 30 },
        { range: "30–40%", label: "Low", tone: "low", weight: 14, min: 30, max: 40 },
        { range: "40–60%", label: "Ideal Zone", tone: "ideal", isIdeal: true, weight: 22, min: 40, max: 60 },
        { range: "60–100%", label: "Too Humid", tone: "high", weight: 34, min: 60, max: 100 },
      ],
    },
  },
  "air-temperature": {
    slug: "air-temperature",
    sensorTypes: ["temperature", "air-temperature"],
    navLabel: "Air Temperature",
    mobileLabel: "Air Temp",
    title: "Air Temperature & Well-Being",
    subtitle:
      "General guide to indoor air temperature ranges, sleep quality, and daily comfort.",
    summaryTitle: "Recommended Indoor Air Temperature: 20°C – 24°C",
    summaryBody:
      "Indoor air temperature directly affects focus, circulation, and sleep quality. Keeping living rooms between 20°C and 24°C during the day—and bedrooms around 18–20°C at night—supports healthy rest and energy efficiency.",
    primarySection: {
      heading: "Why Is High Air Temperature Bad?",
      lead: "When indoor air stays above 25°C without cooling or airflow, your body works harder to shed heat:",
      bullets: [
        {
          title: "Fatigue & Reduced Focus",
          description:
            "Warm, stagnant air lowers concentration and increases daytime drowsiness.",
        },
        {
          title: "Disrupted Deep Sleep",
          description:
            "Your core temperature must drop slightly at night; rooms above 24°C fragment deep and REM sleep.",
        },
        {
          title: "Dehydration & Thermal Strain",
          description:
            "Elevated heat raises heart rate and fluid loss, especially for children and older adults.",
        },
      ],
    },
    secondarySection: {
      heading: "What Happens When Air Is Too Cold (< 18°C)?",
      body: "Cold indoor air below 18°C causes blood vessels to constrict, stiffens muscles, and puts extra strain on the respiratory tract. Combined with elevated humidity, cold rooms also drastically increase condensation and mold risk on exterior walls.",
    },
    preventionSection: {
      heading: "How to Maintain Ideal Air Temperature",
      steps: [
        "Block solar heat early: Close blinds on sun-facing windows before midday heat builds up.",
        "Cool with night air: Cross-ventilate early in the morning or late at night when outdoor temperatures drop.",
        "Zone your heating: Keep bedrooms slightly cooler (18–20°C) than living spaces (20–24°C).",
      ],
    },
    scale: {
      title: "Air Temp Scale",
      idealLabel: "Ideal: 20–24°C",
      comfortTargetNote:
        "Night sleep works best at 18–20°C; daytime comfort at 20–24°C.",
      segments: [
        { range: "< 20°C", label: "Too Cold", tone: "cool", weight: 26, min: 14, max: 20 },
        { range: "20–24°C", label: "Ideal Zone", tone: "ideal", isIdeal: true, weight: 28, min: 20, max: 24 },
        { range: "24–26°C", label: "Warm", tone: "low", weight: 18, min: 24, max: 26 },
        { range: "> 26°C", label: "Too Hot", tone: "high", weight: 28, min: 26, max: 32 },
      ],
    },
  },
  "surface-temperature": {
    slug: "surface-temperature",
    sensorTypes: ["surface-temperature"],
    navLabel: "Surface Temp",
    mobileLabel: "Surface",
    title: "Surface Temperature & Well-Being",
    subtitle:
      "General guide to wall, floor, and window temperatures, condensation risk, and radiant comfort.",
    summaryTitle: "Recommended Surface Temperature: 18°C – 24°C",
    summaryBody:
      "Surface temperature measures how warm walls, floors, and windows are—not just room air. Keeping surfaces between 18°C and 24°C (close to air temperature) prevents hidden condensation, removes cold drafts, and improves thermal comfort.",
    primarySection: {
      heading: "Why Are Cold Surfaces (< 18°C) Bad?",
      lead: "When walls, corners, or window glass drop noticeably below room air temperature, moisture and heat loss issues appear:",
      bullets: [
        {
          title: "Hidden Condensation & Mold",
          description:
            "Warm, humid air hitting a surface below its dew point leaves moisture directly on the wall—triggering mold.",
        },
        {
          title: "Radiant Cold Discomfort",
          description:
            "Sitting near a 14°C exterior wall makes your body radiate heat toward it, feeling chilly even in 22°C air.",
        },
        {
          title: "Thermal Bridges & Heat Loss",
          description:
            "Uninsulated corners and window frames leak heat rapidly and force heating systems to work harder.",
        },
      ],
    },
    secondarySection: {
      heading: "What Happens When Surfaces Overheat (> 26°C)?",
      body: "Sun-exposed walls, roofs, and dark floors above 26°C store heat during the day and radiate it back into the room long after sunset, keeping bedrooms warm overnight and slowing passive cooling.",
    },
    preventionSection: {
      heading: "How to Keep Surface Temperatures Balanced",
      steps: [
        "Leave airflow gaps behind furniture: Keep wardrobes and beds 5–10 cm off exterior walls so warm room air reaches the surface.",
        "Shade glass before sun hits: Use exterior blinds or shades to stop floors and interior walls from absorbing solar heat.",
        "Pair with humidity control: Keeping indoor humidity below 55% adds a strong safety buffer against condensation on cool windows.",
      ],
    },
    scale: {
      title: "Surface Scale",
      idealLabel: "Ideal: 18–24°C",
      comfortTargetNote:
        "Keep surfaces within 2–3°C of air temp and above dew point.",
      segments: [
        { range: "< 18°C", label: "Mold Risk", tone: "cool", weight: 28, min: 12, max: 18 },
        { range: "18–24°C", label: "Ideal Zone", tone: "ideal", isIdeal: true, weight: 28, min: 18, max: 24 },
        { range: "24–26°C", label: "Warm", tone: "low", weight: 16, min: 24, max: 26 },
        { range: "> 26°C", label: "Overheated", tone: "high", weight: 28, min: 26, max: 32 },
      ],
    },
  },
  co2: {
    slug: "co2",
    sensorTypes: ["co2"],
    navLabel: "CO₂ Level",
    mobileLabel: "CO₂",
    title: "CO₂ & Air Freshness",
    subtitle:
      "General guide to indoor carbon dioxide levels, ventilation timing, and mental clarity.",
    summaryTitle: "Recommended Indoor CO₂: Below 800 – 1000 ppm",
    summaryBody:
      "Carbon dioxide (CO₂) rises naturally as people breathe in closed rooms. Keeping indoor CO₂ below 800 ppm—and under 1000 ppm at most—keeps air feeling crisp, prevents drowsiness, and signals healthy ventilation.",
    primarySection: {
      heading: "Why Is High CO₂ (> 1000 ppm) Bad?",
      lead: "As CO₂ accumulates in unventilated rooms, cognitive performance and air freshness decline noticeably:",
      bullets: [
        {
          title: "Drowsiness & Brain Fog",
          description:
            "Above 1000 ppm, decision-making, attention span, and reaction speed begin to drop.",
        },
        {
          title: "Headaches & Morning Fatigue",
          description:
            "Sleeping in rooms above 1500 ppm often leads to restless sleep and morning sluggishness.",
        },
        {
          title: "Indicator of Stale Air",
          description:
            "Rising CO₂ shows that odors, indoor VOCs, and airborne droplets are not being diluted.",
        },
      ],
    },
    secondarySection: {
      heading: "What Is Normal Outdoor Baseline (~420 ppm)?",
      body: "Fresh outdoor air naturally sits around 400–450 ppm. In an occupied room with closed windows, CO₂ climbs steadily every hour—making it the clearest real-time indicator of when it is time to open a window.",
    },
    preventionSection: {
      heading: "How to Keep CO₂ Levels Low",
      steps: [
        "Short cross-ventilation bursts: Open opposite windows for 5–10 minutes every 1–2 hours when a room is occupied.",
        "Refresh bedrooms before sleep: Air out the bedroom right before bed so overnight CO₂ stays below 1000 ppm.",
        "Keep doors ajar or use vents: Even slight continuous airflow prevents sharp CO₂ spikes in small rooms.",
      ],
    },
    scale: {
      title: "CO₂ Scale",
      idealLabel: "Ideal: < 800 ppm",
      comfortTargetNote:
        "Aim under 800 ppm for peak focus and under 1000 ppm overnight.",
      segments: [
        { range: "400–800", label: "Fresh Air", tone: "ideal", isIdeal: true, weight: 30, min: 400, max: 800 },
        { range: "800–1000", label: "Moderate", tone: "cool", weight: 20, min: 800, max: 1000 },
        { range: "1000–1500", label: "Stuffy", tone: "low", weight: 24, min: 1000, max: 1500 },
        { range: "> 1500", label: "Poor Air", tone: "high", weight: 26, min: 1500, max: 2500 },
      ],
    },
  },
};

export function isMetricSlug(value: string | undefined): value is MetricSlug {
  return (
    value === "humidity" ||
    value === "air-temperature" ||
    value === "surface-temperature" ||
    value === "co2"
  );
}
