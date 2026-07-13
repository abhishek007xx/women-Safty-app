/* eslint-disable @typescript-eslint/no-require-imports */
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageBreak, BorderStyle, ShadingType } = require("docx");
const fs = require("fs");

// Color palette (SafeHer theme)
const COLORS = {
  primary: "5E5CE6",
  red: "FF3B30",
  green: "34C759",
  purple: "AF52DE",
  orange: "FF9500",
  dark: "1A1A2E",
  gray: "6C757D",
  lightGray: "F8F9FA",
};

// Helper: create a styled heading
function heading(text, level = HeadingLevel.HEADING_1, color = COLORS.primary) {
  return new Paragraph({
    heading: level,
    spacing: { before: 240, after: 120 },
    children: [
      new TextRun({
        text,
        bold: true,
        color,
        size: level === HeadingLevel.HEADING_1 ? 36 : level === HeadingLevel.HEADING_2 ? 30 : 26,
        font: "Inter",
      }),
    ],
  });
}

// Helper: create body text
function body(text, options = {}) {
  return new Paragraph({
    spacing: { after: 120, line: 312 },
    alignment: options.align || AlignmentType.LEFT,
    children: [
      new TextRun({
        text,
        size: 22,
        font: "Inter",
        color: options.color || COLORS.dark,
        bold: options.bold || false,
        italics: options.italics || false,
      }),
    ],
  });
}

// Helper: create a label + value line
function labelValue(label, value) {
  return new Paragraph({
    spacing: { after: 80, line: 312 },
    children: [
      new TextRun({ text: label + ": ", bold: true, size: 22, font: "Inter", color: COLORS.primary }),
      new TextRun({ text: value, size: 22, font: "Inter", color: COLORS.dark }),
    ],
  });
}

// Helper: create a bullet point
function bullet(text, level = 0) {
  return new Paragraph({
    spacing: { after: 80, line: 312 },
    bullet: { level },
    children: [
      new TextRun({ text, size: 22, font: "Inter", color: COLORS.dark }),
    ],
  });
}

// Helper: create a scene block (for video script)
function sceneBlock(sceneTitle, visual, narration, action) {
  const elements = [];
  
  elements.push(new Paragraph({
    spacing: { before: 300, after: 120 },
    children: [
      new TextRun({ text: sceneTitle, bold: true, size: 26, font: "Inter", color: COLORS.red }),
    ],
    border: {
      bottom: { color: COLORS.red, space: 4, style: BorderStyle.SINGLE, size: 12 },
    },
  }));

  elements.push(new Paragraph({
    spacing: { after: 60, line: 312 },
    children: [
      new TextRun({ text: "[VISUAL] ", bold: true, size: 20, font: "Inter", color: COLORS.purple }),
      new TextRun({ text: visual, size: 20, font: "Inter", color: COLORS.gray, italics: true }),
    ],
  }));

  elements.push(new Paragraph({
    spacing: { after: 60, line: 312 },
    shading: { type: ShadingType.CLEAR, fill: COLORS.lightGray },
    children: [
      new TextRun({ text: "[NARRATION] ", bold: true, size: 20, font: "Inter", color: COLORS.green }),
      new TextRun({ text: narration, size: 20, font: "Inter", color: COLORS.dark }),
    ],
  }));

  if (action) {
    elements.push(new Paragraph({
      spacing: { after: 120, line: 312 },
      children: [
        new TextRun({ text: "[ACTION] ", bold: true, size: 20, font: "Inter", color: COLORS.orange }),
        new TextRun({ text: action, size: 20, font: "Inter", color: COLORS.gray, italics: true }),
      ],
    }));
  }

  return elements;
}

// Helper: create a slide content block
function slideBlock(slideTitle, content, speakerNotes) {
  const elements = [];
  
  elements.push(new Paragraph({
    spacing: { before: 360, after: 120 },
    children: [
      new TextRun({ text: slideTitle, bold: true, size: 28, font: "Inter", color: COLORS.primary }),
    ],
    border: {
      bottom: { color: COLORS.primary, space: 4, style: BorderStyle.SINGLE, size: 12 },
    },
  }));

  content.forEach(function(line) {
    if (line.indexOf("###") === 0) {
      elements.push(new Paragraph({
        spacing: { before: 120, after: 60 },
        children: [
          new TextRun({ text: line.replace("### ", ""), bold: true, size: 22, font: "Inter", color: COLORS.purple }),
        ],
      }));
    } else {
      elements.push(new Paragraph({
        spacing: { after: 60, line: 312 },
        children: [
          new TextRun({ text: line, size: 20, font: "Inter", color: COLORS.dark }),
        ],
      }));
    }
  });

  elements.push(new Paragraph({
    spacing: { before: 120, after: 120, line: 312 },
    shading: { type: ShadingType.CLEAR, fill: "FFF3E0" },
    children: [
      new TextRun({ text: "Speaker Notes: ", bold: true, size: 20, font: "Inter", color: COLORS.orange }),
      new TextRun({ text: speakerNotes, size: 20, font: "Inter", color: COLORS.dark, italics: true }),
    ],
  }));

  return elements;
}

// ===== BUILD DOCUMENT =====

const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: "Inter", size: 22 },
      },
    },
  },
  sections: [
    // ===== COVER PAGE =====
    {
      properties: {},
      children: [
        new Paragraph({ spacing: { before: 3000 } }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({ text: "\uD83D\uDEE1\uFE0F", size: 80, font: "Inter" }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
          children: [
            new TextRun({ text: "SafeHer", bold: true, size: 56, font: "Inter", color: COLORS.primary }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 400 },
          children: [
            new TextRun({ text: "Your Safety, Our Priority", size: 28, font: "Inter", color: COLORS.gray, italics: true }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
          children: [
            new TextRun({ text: "AI-Powered Women's Safety Companion", size: 24, font: "Inter", color: COLORS.dark }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [
            new TextRun({ text: "Hackathon Submission \u2014 Video Script & Pitch Deck", size: 20, font: "Inter", color: COLORS.gray }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 600 },
          children: [
            new TextRun({ text: "GitHub: github.com/abhishek007xx/women-Safty-app", size: 18, font: "Inter", color: COLORS.primary }),
          ],
        }),
        new Paragraph({ children: [new PageBreak()] }),
      ],
    },

    // ===== TABLE OF CONTENTS =====
    {
      properties: {},
      children: [
        heading("Contents", HeadingLevel.HEADING_1, COLORS.primary),
        body(""),
        new Paragraph({
          spacing: { after: 100, line: 312 },
          children: [
            new TextRun({ text: "Part 1: ", bold: true, size: 24, font: "Inter", color: COLORS.red }),
            new TextRun({ text: "Hackathon Demo Video Script (3 minutes)", size: 24, font: "Inter", color: COLORS.dark }),
          ],
        }),
        new Paragraph({
          spacing: { after: 100, line: 312 },
          children: [
            new TextRun({ text: "Part 2: ", bold: true, size: 24, font: "Inter", color: COLORS.primary }),
            new TextRun({ text: "Hackathon Pitch Deck (10 slides)", size: 24, font: "Inter", color: COLORS.dark }),
          ],
        }),
        new Paragraph({
          spacing: { after: 100, line: 312 },
          children: [
            new TextRun({ text: "Part 3: ", bold: true, size: 24, font: "Inter", color: COLORS.green }),
            new TextRun({ text: "Production & Presentation Tips", size: 24, font: "Inter", color: COLORS.dark }),
          ],
        }),
        new Paragraph({ children: [new PageBreak()] }),
      ],
    },

    // ===== PART 1: VIDEO SCRIPT =====
    {
      properties: {},
      children: [
        heading("Part 1: Hackathon Demo Video Script", HeadingLevel.HEADING_1, COLORS.red),
        body("Total Duration: ~3 minutes (180 seconds)", { bold: true }),
        body(""),
        body("This script is structured scene-by-scene with visual cues, narration, and on-screen actions. Record each scene separately and edit together.", { italics: true, color: COLORS.gray }),
        body(""),

        ...sceneBlock(
          "SCENE 1: THE PROBLEM (0:00 - 0:20)",
          "Dark screen. Text fades in: 'Every 16 minutes, a woman is harassed in India.' / '1 in 3 women feel unsafe walking alone.' / 'What if help was always one tap away?'",
          "Women's safety isn't just a statistic \u2014 it's a daily reality. Whether it's commuting home late at night, traveling to an unfamiliar area, or simply walking alone, the fear is real. SafeHer was built to change that.",
          "Transition \u2192 Logo animation: Shield icon glows, 'SafeHer' title appears with tagline 'Your Safety, Our Priority'"
        ),

        ...sceneBlock(
          "SCENE 2: INTRODUCTION (0:20 - 0:35)",
          "Splash screen showing \u2192 Login screen with email/password",
          "Meet SafeHer \u2014 an AI-powered women's safety companion. Real maps, live tracking, instant SOS, and an AI assistant that's always there when you need it.",
          "Tap 'Login' \u2192 app opens to Home screen"
        ),

        ...sceneBlock(
          "SCENE 3: HOME SCREEN (0:35 - 0:55)",
          "Home screen: greeting, real map with user location + risk markers, safety score card (88/100 Safe Zone), quick actions",
          "The home screen shows your real-time location on a live map, with risk zone markers and CCTV camera locations nearby. Your safety score updates dynamically based on the area you're in \u2014 green means safe, red means caution.",
          "Scroll down to show: SOS banner, AI Assistant CTA, quick action buttons"
        ),

        ...sceneBlock(
          "SCENE 4: SAFE ROUTE PLANNING (0:55 - 1:25)",
          "Tap 'Safe Route' \u2192 Route screen. Type 'India Gate' in search \u2192 real search results appear. Select destination \u2192 route draws on map following real streets. Show 3 route options with safety scores (92, 74, 88).",
          "Planning a trip? Just search your destination. SafeHer calculates multiple route options and scores each one for safety \u2014 factoring in crime data, street lighting, and proximity to police stations. Pick the safest route, not just the fastest.",
          "Highlight the 'Safest Route' with 92/100 score. Tap 'Start Safe Trip'."
        ),

        ...sceneBlock(
          "SCENE 5: LIVE JOURNEY TRACKING (1:25 - 1:50)",
          "Active Trip screen: full map with route line, GPS tracking. Show live stats: speed (km/h), distance traveled, elapsed timer. 'On safe route' indicator in green.",
          "Once you start, SafeHer tracks your GPS in real-time. Monitor your speed, distance, and route adherence. If you deviate from your planned route or stop unexpectedly, the app alerts you \u2014 and your emergency contacts.",
          "Tap 'End Trip' \u2192 returns to home with trip saved in 'Recent Trips'"
        ),

        ...sceneBlock(
          "SCENE 6: NEARBY SAFE PLACES (1:50 - 2:15)",
          "Tap 'Nearby' \u2192 Nearby screen. Switch between filters: Police \u2192 Hospitals \u2192 Metro \u2192 CCTV. Show real police stations with distances (e.g., '63m away'). Show CCTV cameras (100+ across Delhi).",
          "Need help fast? SafeHer shows nearby police stations, hospitals, metro stations, and CCTV camera locations \u2014 all with real distances and one-tap directions. Police and hospital data is live from OpenStreetMap, and we've mapped over 100 CCTV cameras across Delhi.",
          ""
        ),

        ...sceneBlock(
          "SCENE 7: CRIME RISK MAP (2:15 - 2:35)",
          "Open Safety Layers \u2192 tap 'View Crime Risk Map'. Map with colored risk markers (red/orange/yellow). High risk warning card: 'Barakhamba Road \u2014 72/100 High Risk'.",
          "The Crime Risk Map visualizes 25 risk zones across Delhi with real risk scores. Get warned before you enter a high-risk area, and find safer alternatives instantly.",
          ""
        ),

        ...sceneBlock(
          "SCENE 8: EMERGENCY SOS (2:35 - 2:55)",
          "Tap the red SOS button \u2192 5-second countdown. SOS Activated screen: live GPS location, 'Call 112', emergency contacts notified.",
          "In danger? One tap triggers SOS. Your live GPS location is instantly shared with emergency contacts. Call 112 directly, trigger a fake call, or record audio \u2014 all from one screen.",
          "Tap 'I'm Safe \u2014 Cancel SOS'"
        ),

        ...sceneBlock(
          "SCENE 9: AI SAFETY ASSISTANT (2:55 - 3:15)",
          "Tap 'AI Safety Assistant' \u2192 chat interface. Type: 'What emergency numbers should I know?' AI responds with 112, 181, 1098 details.",
          "Have questions about your safety? Our AI assistant is trained to provide practical safety advice, emergency numbers, and situation-specific guidance \u2014 available 24/7.",
          ""
        ),

        ...sceneBlock(
          "SCENE 10: CLOSING (3:15 - 3:30)",
          "Montage: quick cuts of all features (map \u2192 route \u2192 SOS \u2192 nearby \u2192 AI). Text overlay: 'Real Maps. Real Data. Real Safety.' Logo: SafeHer with shield icon. Text: 'Built for the women of Delhi. Ready for the world.'",
          "SafeHer \u2014 because every woman deserves to feel safe. Real maps, real data, real protection. This isn't just an app. It's a safety net in your pocket.",
          "End card: 'SafeHer \u2014 Your Safety, Our Priority' / GitHub: github.com/abhishek007xx/women-Safty-app"
        ),

        heading("Production Notes", HeadingLevel.HEADING_2, COLORS.purple),
        labelValue("Duration", "3 minutes (most hackathons allow 3-5 min)"),
        labelValue("Recording", "Use screen recorder (phone or emulator) at 1080p"),
        labelValue("Voiceover", "Record separately, speak slowly and clearly"),
        labelValue("Background music", "Soft, hopeful instrumental (don't overpower voice)"),
        labelValue("Text overlays", "Use bold white text with dark background for key stats"),
        labelValue("Pacing", "Don't rush \u2014 let each feature breathe for 2-3 seconds"),
        body(""),
        heading("Quick Recording Tips", HeadingLevel.HEADING_2, COLORS.purple),
        bullet("Record in the preview panel \u2014 the app is already running"),
        bullet("Use your phone's screen recorder if testing on mobile view"),
        bullet("Do a dry run first \u2014 practice the flow 2-3 times before recording"),
        bullet("Record voiceover separately in a quiet room, then sync with video"),
        bullet("Use free tools like CapCut, iMovie, or DaVinci Resolve to edit"),
        body(""),
        heading("Short Version (60 seconds)", HeadingLevel.HEADING_2, COLORS.purple),
        body("If the hackathon has a 1-minute limit, use this condensed script:", { italics: true, color: COLORS.gray }),
        body(""),
        new Paragraph({
          spacing: { after: 120, line: 312 },
          shading: { type: ShadingType.CLEAR, fill: COLORS.lightGray },
          children: [
            new TextRun({ text: "\"Every woman deserves to feel safe. SafeHer is an AI-powered safety companion with real maps, live GPS tracking, and instant SOS. Plan safe routes with crime data scoring. Find nearby police, hospitals, and CCTV cameras. Trigger SOS to share your live location with emergency contacts. Ask our AI assistant for safety advice anytime. SafeHer \u2014 real maps, real data, real protection. Because safety isn't optional.\"", size: 22, font: "Inter", color: COLORS.dark, italics: true }),
          ],
        }),

        new Paragraph({ children: [new PageBreak()] }),
      ],
    },

    // ===== PART 2: PITCH DECK =====
    {
      properties: {},
      children: [
        heading("Part 2: Hackathon Pitch Deck", HeadingLevel.HEADING_1, COLORS.primary),
        body("Format: 10 slides | ~7-8 minute presentation", { bold: true }),
        body(""),
        body("Each slide below includes the content to display and speaker notes for your presentation.", { italics: true, color: COLORS.gray }),
        body(""),

        ...slideBlock(
          "SLIDE 1: Title Slide",
          [
            "### Visual",
            "- SafeHer logo (shield icon) centered",
            "- Tagline: 'Your Safety, Our Priority'",
            "- Subtitle: AI-Powered Women's Safety Companion",
            "- Team member names at bottom",
            "- Hackathon name + date",
            "",
            "### Content",
            "SafeHer",
            "Your Safety, Our Priority",
            "AI-Powered Women's Safety Companion",
            "[Team Member Names]",
            "[Hackathon Name] | [Date]",
          ],
          "Good [morning/afternoon] everyone. We're [Team Name], and today we're presenting SafeHer \u2014 an AI-powered women's safety companion built to make every woman feel secure, no matter where she goes."
        ),

        ...slideBlock(
          "SLIDE 2: The Problem",
          [
            "### Visual",
            "3 large stat cards with icons:",
            "- '1 in 3' women feel unsafe walking alone",
            "- 'Every 16 min' a woman is harassed in India",
            "- '73%' of women avoid going out after dark",
            "",
            "### Key Message",
            "Women fear for their safety daily \u2014 commuting, traveling, walking alone. Existing solutions are reactive, not preventive.",
          ],
          "Women's safety isn't just a headline \u2014 it's a daily reality. One in three women feels unsafe walking alone. Every 16 minutes, a woman is harassed in India. And 73% avoid going out after dark altogether. Existing safety apps are reactive \u2014 they help after something goes wrong. We asked: what if we could prevent danger before it happens?"
        ),

        ...slideBlock(
          "SLIDE 3: Introducing SafeHer",
          [
            "### Visual",
            "- Phone mockup showing the Home screen",
            "- 4 feature icons around it: Maps, SOS, AI, Tracking",
            "- App screenshot embedded",
            "",
            "### Key Features at a Glance",
            "- Real Maps & Routes",
            "- Instant SOS & Alerts",
            "- AI Safety Assistant",
            "- Live GPS Tracking",
          ],
          "Enter SafeHer \u2014 a proactive safety companion that lives in your pocket. It combines real maps with crime data, instant SOS alerts, live GPS tracking, and an AI safety assistant. Everything a woman needs to feel safe, in one app."
        ),

        ...slideBlock(
          "SLIDE 4: Key Features Overview",
          [
            "### 6 Core Features (2x3 grid)",
            "",
            "1. Safe Routes \u2014 AI-scored routes based on crime data & lighting",
            "2. Nearby Safety \u2014 Police, hospitals, metro, CCTV with real distances",
            "3. Emergency SOS \u2014 One-tap SOS with GPS sharing & contact alerts",
            "4. Live Tracking \u2014 Real-time GPS, route deviation detection",
            "5. AI Assistant \u2014 24/7 safety advice & guidance",
            "6. Crime Risk Map \u2014 25 Delhi risk zones with scores",
          ],
          "SafeHer has six core features. Safe Routes \u2014 which scores each route based on crime data. Nearby Safety \u2014 showing police, hospitals, metro, and CCTV cameras. Emergency SOS \u2014 one tap shares your live location. Live Tracking \u2014 which monitors your GPS and detects route deviations. An AI Assistant for safety guidance. And a Crime Risk Map showing 25 risk zones across Delhi."
        ),

        ...slideBlock(
          "SLIDE 5: How It Works \u2014 Safe Route Planning",
          [
            "### 3-Step Flow",
            "1. SEARCH destination \u2192 2. COMPARE safe routes \u2192 3. START live trip",
            "",
            "### Technology",
            "- Real geocoding (Nominatim/OpenStreetMap)",
            "- Multiple route alternatives (OSRM)",
            "- Safety score 0-100 based on:",
            "  - Crime data (25 Delhi risk zones)",
            "  - CCTV coverage",
            "  - Police station proximity",
            "  - Street lighting data",
          ],
          "Here's how route planning works. Search any destination \u2014 we use real geocoding from OpenStreetMap. SafeHer then fetches multiple route alternatives and scores each one from 0 to 100 based on crime data, CCTV coverage, police proximity, and street lighting. You pick the safest route, start your trip, and live tracking begins."
        ),

        ...slideBlock(
          "SLIDE 6: Live Journey Tracking & SOS",
          [
            "### Live Tracking Features",
            "- Real-time GPS via watchPosition()",
            "- Route deviation detection (>200m)",
            "- Unexpected stop alerts (>3 min)",
            "- Speed & distance monitoring",
            "",
            "### Emergency SOS Features",
            "- 5-second countdown",
            "- Live GPS location sharing",
            "- Emergency contacts notified",
            "- Direct call to 112",
          ],
          "During your trip, SafeHer tracks your GPS in real time \u2014 monitoring speed, distance, and route adherence. If you deviate more than 200 meters or stop unexpectedly, it alerts you. And if danger strikes, one tap triggers SOS \u2014 sharing your live location with emergency contacts and giving you instant access to call 112."
        ),

        ...slideBlock(
          "SLIDE 7: Data & Technology",
          [
            "### Data Sources",
            "- OpenStreetMap \u2192 Maps & geocoding",
            "- Overpass API \u2192 Live places (police, hospitals, metro)",
            "- OSRM \u2192 Real route calculation",
            "- 100 CCTV cameras \u2192 Hardcoded Delhi data",
            "- 25 Risk zones \u2192 Delhi crime data",
            "- Z.ai LLM \u2192 AI safety assistant",
            "",
            "### Tech Stack",
            "- Frontend: Next.js 16 + React 19 + TypeScript",
            "- Styling: Tailwind CSS 4 + shadcn/ui",
            "- Maps: MapLibre GL + OSM tiles",
            "- State: Zustand",
            "- Backend: Next.js API Routes (serverless)",
            "- AI: z-ai-web-dev-sdk (LLM)",
            "",
            "No paid APIs | No API keys needed | 100% open",
          ],
          "SafeHer is built entirely on free, open technologies. Real maps from OpenStreetMap. Live place data from the Overpass API. Route calculation from OSRM. 100 CCTV cameras and 25 risk zones mapped across Delhi. And an AI assistant powered by Z.ai's LLM. No paid APIs, no proprietary lock-in \u2014 just open tech that works."
        ),

        ...slideBlock(
          "SLIDE 8: Impact & Use Cases",
          [
            "### 3 Key Personas",
            "",
            "1. Commuter \u2014 Late night cab ride home",
            "   \u2192 Live tracking + SOS ready",
            "",
            "2. Student \u2014 Walking to campus/college",
            "   \u2192 Safe route + Nearby police",
            "",
            "3. Night Shift Worker \u2014 Walking to bus",
            "   \u2192 CCTV coverage + Emergency SOS",
            "",
            "### Why It Matters",
            "- Preventive \u2014 not just reactive",
            "- Data-driven safety scores",
            "- Works offline (cached places)",
            "- Real-time emergency response",
            "- Scalable to any city",
          ],
          "Who does SafeHer help? The commuter taking a late-night cab. The student walking to campus. The night-shift worker heading to the bus stop. SafeHer is preventive, not just reactive. It's data-driven. It works even with poor connectivity. And it's scalable \u2014 add CCTV and risk data for any city, and SafeHer adapts instantly."
        ),

        ...slideBlock(
          "SLIDE 9: Demo / What's Working",
          [
            "### 100% Working \u2014 Live Demo",
            "",
            "Screenshots collage (6 phone mockups):",
            "- Home  - Route Plan  - Trip Live",
            "- Nearby Places  - SOS Alert  - AI Chat",
            "",
            "### Verified Working Features",
            "- Real maps with live GPS",
            "- Real route planning (OSRM)",
            "- Live nearby places (Overpass API)",
            "- 100 Delhi CCTV cameras mapped",
            "- 25 Delhi risk zones with scores",
            "- AI assistant (LLM-powered)",
            "- SOS with real location sharing",
            "- Live journey tracking",
            "",
            "\u2192 LIVE DEMO AVAILABLE \u2190",
          ],
          "And it's not a prototype \u2014 every feature is working. Real maps with live GPS. Real route planning following actual streets. Live nearby places from OpenStreetMap. 100 CCTV cameras and 25 risk zones mapped across Delhi. An AI assistant that answers safety questions. And instant SOS with real location sharing. We'd love to show you the live demo."
        ),

        ...slideBlock(
          "SLIDE 10: Future Roadmap & Thank You",
          [
            "### Roadmap (4 Phases)",
            "",
            "1. NOW \u2014 Delhi launch",
            "2. NEXT \u2014 Expand to 10 cities",
            "3. THEN \u2014 Wearable integration (smartwatch)",
            "4. FUTURE \u2014 Pan-India launch",
            "",
            "### Thank You!",
            "SafeHer \u2014 Your Safety, Our Priority",
            "",
            "GitHub: github.com/abhishek007xx/women-Safty-app",
            "Email: helloabhi899@gmail.com",
            "[QR Code to GitHub repo]",
            "",
            "Questions? We'd love to hear them.",
          ],
          "Our roadmap is clear \u2014 launch in Delhi, expand to 10 cities, integrate with wearables, and eventually scale pan-India. SafeHer isn't just an app \u2014 it's a movement toward safer streets for every woman. Thank you for your time. We'd be happy to take any questions."
        ),

        new Paragraph({ children: [new PageBreak()] }),
      ],
    },

    // ===== PART 3: TIPS =====
    {
      properties: {},
      children: [
        heading("Part 3: Presentation & Production Tips", HeadingLevel.HEADING_1, COLORS.green),
        body(""),
        
        heading("Presentation Tips", HeadingLevel.HEADING_2, COLORS.purple),
        bullet("Practice timing \u2014 Aim for 7-8 minutes, leave 2 min for Q&A"),
        bullet("Demo if possible \u2014 Live demo is more impressive than screenshots"),
        bullet("Speak confidently \u2014 You built this, own it!"),
        bullet("Emphasize 'real' \u2014 Stress that maps/routes/places are LIVE, not mock"),
        bullet("Mention scalability \u2014 Judges want to see future potential"),
        bullet("Have backup slides \u2014 Architecture diagram, team info, etc."),
        body(""),

        heading("Slide Design Suggestions", HeadingLevel.HEADING_2, COLORS.purple),
        labelValue("Color scheme", "Use the app's colors \u2014 Blue #5E5CE6, Red #FF3B30, Green #34C759"),
        labelValue("Font", "Inter or similar clean sans-serif"),
        labelValue("Background", "Dark or white (match app aesthetic)"),
        labelValue("Icons", "Use Lucide icons (same as the app)"),
        labelValue("Phone mockups", "Use real screenshots from the app"),
        body(""),

        heading("How to Upload This Document to Google Docs", HeadingLevel.HEADING_2, COLORS.green),
        body(""),
        body("Option 1: Upload the .docx file", { bold: true }),
        bullet("Go to https://docs.google.com"),
        bullet("Click the folder icon (Open file picker)"),
        bullet("Click 'Upload' tab"),
        bullet("Drag and drop the SafeHer-Hackathon-Content.docx file"),
        bullet("Google Docs will convert it automatically \u2014 all formatting preserved"),
        body(""),
        body("Option 2: Copy-paste", { bold: true }),
        bullet("Open this .docx file in Microsoft Word or LibreOffice"),
        bullet("Select all (Ctrl+A) \u2192 Copy (Ctrl+C)"),
        bullet("Create a new Google Doc \u2192 Paste (Ctrl+V)"),
        body(""),
        body("Option 3: Import to Google Slides", { bold: true }),
        bullet("Go to https://slides.google.com"),
        bullet("Click 'Open file picker' \u2192 'Upload'"),
        bullet("Upload the .docx file \u2014 Google will convert slides content"),
        bullet("Note: For best results with slides, manually create slides in Google Slides using the content above"),
        body(""),

        heading("Free Tools for Video & Slides", HeadingLevel.HEADING_2, COLORS.purple),
        labelValue("Video Editing", "CapCut (free), iMovie (Mac), DaVinci Resolve (free)"),
        labelValue("Screen Recording", "OBS Studio (free), Windows Game Bar, QuickTime (Mac)"),
        labelValue("Slides", "Google Slides (free), Canva (free), Pitch.com (free)"),
        labelValue("Voiceover", "Record on your phone in a quiet room, or use Audacity (free)"),
        body(""),
        body(""),
        
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 600 },
          children: [
            new TextRun({ text: "\uD83D\uDEE1\uFE0F SafeHer \u2014 Your Safety, Our Priority \uD83D\uDEE1\uFE0F", bold: true, size: 28, font: "Inter", color: COLORS.primary }),
          ],
        }),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 100 },
          children: [
            new TextRun({ text: "Good luck with your hackathon! \uD83C\uDFC6", size: 22, font: "Inter", color: COLORS.green, italics: true }),
          ],
        }),
      ],
    },
  ],
});

// Generate the document
Packer.toBuffer(doc).then(function(buffer) {
  const outputPath = "/home/z/my-project/download/SafeHer-Hackathon-Content.docx";
  fs.writeFileSync(outputPath, buffer);
  console.log("\u2705 Document created successfully!");
  console.log("\uD83D\uDCC4 File: " + outputPath);
  console.log("\uD83D\uDCCA Size: " + (buffer.length / 1024).toFixed(1) + " KB");
}).catch(function(err) {
  console.error("\u274C Error creating document:", err);
  process.exit(1);
});
