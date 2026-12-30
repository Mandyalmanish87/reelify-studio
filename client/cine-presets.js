// 60 subject-centered cinematography camera styles for the Reelify Open World Reel Director.
// Every preset keeps the hero subject locked at the center of the 9:16 frame (tx, ty, tz)
// while varying distance, height, azimuth, FOV/lens, movement over u ∈ [0,1], roll, and shake.
(() => {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);
  const DEG = Math.PI / 180;

  // Spherical offset around subject center using hero facing as azimuth 0° (front).
  function orbit(ctx, dist, azDeg, elevDeg, fov, targetY = 1.32, rollDeg = 0, shake = 0) {
    const az = ctx.face + azDeg * DEG;
    const el = clamp(elevDeg, -45, 89) * DEG;
    const hDist = Math.cos(el) * dist;
    const ty = ctx.sy + targetY;
    return {
      cx: ctx.sx + Math.sin(az) * hDist,
      cy: ty + Math.sin(el) * dist,
      cz: ctx.sz + Math.cos(az) * hDist,
      tx: ctx.sx,
      ty,
      tz: ctx.sz,
      fov,
      roll: rollDeg * DEG,
      shake,
    };
  }

  // Keep camera above ground slightly unless explicitly ground-level / worm's-eye.
  function safeResult(res, groundY, minClear = 0.25) {
    if (Number.isFinite(groundY) && res.cy < groundY + minClear) {
      res.cy = groundY + minClear;
    }
    return res;
  }

  const STYLES = [
    // --- 1. Classic Framing & Distance (10) ---
    {
      id: "extreme_wide",
      name: "01. Extreme Wide Center",
      group: "Framing & Distance",
      lens: "24mm",
      fn: (c) => orbit(c, 16.0 - c.u * 1.5, 6, 12, 60, 1.25),
    },
    {
      id: "wide_establishing",
      name: "02. Wide Establishing",
      group: "Framing & Distance",
      lens: "28mm",
      fn: (c) => orbit(c, 10.5 - c.u * 1.0, -8, 10, 54, 1.25),
    },
    {
      id: "full_body",
      name: "03. Full Body Center",
      group: "Framing & Distance",
      lens: "35mm",
      fn: (c) => orbit(c, 5.8 - c.u * 0.3, 0, 4, 46, 1.02),
    },
    {
      id: "medium_wide",
      name: "04. Medium Wide (Cowboy)",
      group: "Framing & Distance",
      lens: "40mm",
      fn: (c) => orbit(c, 4.4 - c.u * 0.25, 4, 3, 42, 1.18),
    },
    {
      id: "medium_shot",
      name: "05. Medium Waist-Up",
      group: "Framing & Distance",
      lens: "50mm",
      fn: (c) => orbit(c, 3.3 - c.u * 0.2, 0, 2, 40, 1.32),
    },
    {
      id: "medium_close",
      name: "06. Medium Close-Up",
      group: "Framing & Distance",
      lens: "60mm",
      fn: (c) => orbit(c, 2.6 - c.u * 0.15, 0, 2, 34, 1.48),
    },
    {
      id: "close_up",
      name: "07. Classic Close-Up",
      group: "Framing & Distance",
      lens: "75mm",
      fn: (c) => orbit(c, 2.15 - c.u * 0.12, 0, 1, 28, 1.56),
    },
    {
      id: "choker_cu",
      name: "08. Choker Tight Close-Up",
      group: "Framing & Distance",
      lens: "85mm",
      fn: (c) => orbit(c, 1.75 - c.u * 0.08, 0, 1, 24, 1.58),
    },
    {
      id: "extreme_cu",
      name: "09. Extreme Close-Up (Eyes)",
      group: "Framing & Distance",
      lens: "100mm",
      fn: (c) => orbit(c, 1.45 - c.u * 0.06, 0, 0, 20, 1.62),
    },
    {
      id: "telephoto_compress",
      name: "10. Telephoto Compression",
      group: "Framing & Distance",
      lens: "120mm",
      fn: (c) => orbit(c, 11.0 - c.u * 0.6, 5, 3, 18, 1.38),
    },

    // --- 2. Vertical Angle & Perspective (10) ---
    {
      id: "eye_level",
      name: "11. Eye-Level Neutral",
      group: "Angle & Perspective",
      lens: "50mm",
      fn: (c) => orbit(c, 3.8 - c.u * 0.25, 0, 0, 40, 1.58),
    },
    {
      id: "low_angle_hero",
      name: "12. Low Angle Heroic",
      group: "Angle & Perspective",
      lens: "28mm",
      fn: (c) => orbit(c, 3.6 - c.u * 0.2, 6, -18, 48, 1.35),
    },
    {
      id: "worms_eye",
      name: "13. Worm's-Eye Extreme Low",
      group: "Angle & Perspective",
      lens: "20mm",
      fn: (c) => safeResult(orbit(c, 2.8, 0, -34, 58, 1.45), c.sy, 0.22),
    },
    {
      id: "high_angle",
      name: "14. High Angle Vulnerable",
      group: "Angle & Perspective",
      lens: "35mm",
      fn: (c) => orbit(c, 4.8 - c.u * 0.2, 0, 32, 44, 1.28),
    },
    {
      id: "birds_eye",
      name: "15. Bird's-Eye Overhead",
      group: "Angle & Perspective",
      lens: "28mm",
      fn: (c) => orbit(c, 7.5 - c.u * 0.4, 0, 58, 48, 1.2),
    },
    {
      id: "top_down_god",
      name: "16. Top-Down God's Eye",
      group: "Angle & Perspective",
      lens: "24mm",
      fn: (c) => orbit(c, 8.2 - c.u * 0.5, 0, 82, 50, 1.15),
    },
    {
      id: "shoulder_height",
      name: "17. Shoulder-Level Intimate",
      group: "Angle & Perspective",
      lens: "45mm",
      fn: (c) => orbit(c, 2.9 - c.u * 0.15, -12, -2, 42, 1.42),
    },
    {
      id: "hip_level",
      name: "18. Hip-Level Western",
      group: "Angle & Perspective",
      lens: "35mm",
      fn: (c) => orbit(c, 3.8, 14, -8, 44, 1.02),
    },
    {
      id: "knee_level",
      name: "19. Knee-Level Power",
      group: "Angle & Perspective",
      lens: "28mm",
      fn: (c) => safeResult(orbit(c, 3.2 - c.u * 0.15, -10, -16, 48, 1.15), c.sy, 0.35),
    },
    {
      id: "ground_level",
      name: "20. Ground-Level Skim",
      group: "Angle & Perspective",
      lens: "24mm",
      fn: (c) => safeResult(orbit(c, 4.2 - c.u * 0.35, 8, -22, 54, 1.1), c.sy, 0.18),
    },

    // --- 3. Horizontal Azimuth / Subject Angle (8) ---
    {
      id: "front_symmetry",
      name: "21. Front Dead-Center",
      group: "Subject Angle",
      lens: "40mm",
      fn: (c) => orbit(c, 4.2, 0, 2, 42, 1.28),
    },
    {
      id: "three_quarter_left",
      name: "22. 3/4 Front Left",
      group: "Subject Angle",
      lens: "45mm",
      fn: (c) => orbit(c, 3.8 - c.u * 0.2, -38, 4, 42, 1.32),
    },
    {
      id: "three_quarter_right",
      name: "23. 3/4 Front Right",
      group: "Subject Angle",
      lens: "45mm",
      fn: (c) => orbit(c, 3.8 - c.u * 0.2, 38, 4, 42, 1.32),
    },
    {
      id: "profile_left",
      name: "24. Side Profile Left",
      group: "Subject Angle",
      lens: "50mm",
      fn: (c) => orbit(c, 3.6, -90, 2, 40, 1.35),
    },
    {
      id: "profile_right",
      name: "25. Side Profile Right",
      group: "Subject Angle",
      lens: "50mm",
      fn: (c) => orbit(c, 3.6, 90, 2, 40, 1.35),
    },
    {
      id: "rear_three_quarter_l",
      name: "26. Rear 3/4 Left",
      group: "Subject Angle",
      lens: "40mm",
      fn: (c) => orbit(c, 4.2 - c.u * 0.2, -142, 8, 44, 1.28),
    },
    {
      id: "rear_three_quarter_r",
      name: "27. Rear 3/4 Right",
      group: "Subject Angle",
      lens: "40mm",
      fn: (c) => orbit(c, 4.2 - c.u * 0.2, 142, 8, 44, 1.28),
    },
    {
      id: "back_center",
      name: "28. Rear Dead-Center Hero",
      group: "Subject Angle",
      lens: "35mm",
      fn: (c) => orbit(c, 4.4 - c.u * 0.25, 180, 6, 46, 1.28),
    },

    // --- 4. Dolly, Zoom & Vertigo Moves (8) ---
    {
      id: "dolly_in_slow",
      name: "29. Slow Dolly Push-In",
      group: "Dolly & Zoom",
      lens: "45mm",
      fn: (c) => orbit(c, lerp(6.2, 2.5, smooth(c.u)), 0, 3, 42, 1.38),
    },
    {
      id: "dolly_in_fast",
      name: "30. Dramatic Dolly Rush-In",
      group: "Dolly & Zoom",
      lens: "38mm",
      fn: (c) => orbit(c, lerp(9.0, 2.1, Math.pow(c.u, 0.65)), 4, 2, 44, 1.42),
    },
    {
      id: "dolly_out_reveal",
      name: "31. Dolly Pull-Out Reveal",
      group: "Dolly & Zoom",
      lens: "35mm",
      fn: (c) => orbit(c, lerp(2.2, 9.8, smooth(c.u)), 0, lerp(1, 14, c.u), 46, 1.35),
    },
    {
      id: "dolly_zoom_vertigo",
      name: "32. Vertigo Dolly Zoom",
      group: "Dolly & Zoom",
      lens: "24–75mm",
      fn: (c) => {
        const k = smooth(c.u);
        const fov = lerp(26, 68, k);
        // Compensate distance to keep subject roughly same frame height.
        const dist = 2.6 * (Math.tan((26 * DEG) / 2) / Math.tan((fov * DEG) / 2));
        return orbit(c, Math.max(1.6, dist * 2.2), 0, 2, fov, 1.38);
      },
    },
    {
      id: "dolly_zoom_reverse",
      name: "33. Reverse Vertigo Zoom",
      group: "Dolly & Zoom",
      lens: "75–24mm",
      fn: (c) => {
        const k = smooth(c.u);
        const fov = lerp(68, 26, k);
        const dist = 2.6 * (Math.tan((26 * DEG) / 2) / Math.tan((fov * DEG) / 2));
        return orbit(c, Math.max(1.6, dist * 2.2), 0, 2, fov, 1.38);
      },
    },
    {
      id: "crash_zoom_in",
      name: "34. Crash Zoom In (Punch)",
      group: "Dolly & Zoom",
      lens: "28–90mm",
      fn: (c) => {
        const k = clamp((c.u - 0.25) / 0.22, 0, 1);
        return orbit(c, 4.4, 0, 2, lerp(56, 22, k * k), 1.48, 0, k > 0 && k < 1 ? 0.08 : 0);
      },
    },
    {
      id: "crash_zoom_out",
      name: "35. Crash Zoom Out",
      group: "Dolly & Zoom",
      lens: "90–28mm",
      fn: (c) => {
        const k = clamp((c.u - 0.25) / 0.25, 0, 1);
        return orbit(c, 4.4, 0, 4, lerp(22, 58, smooth(k)), 1.32);
      },
    },
    {
      id: "breathing_push",
      name: "36. Subtle Breathing Push-Pull",
      group: "Dolly & Zoom",
      lens: "50mm",
      fn: (c) => orbit(c, 3.6 + Math.sin(c.u * Math.PI * 2) * 0.65, Math.sin(c.u * Math.PI) * 8, 2, 40, 1.38),
    },

    // --- 5. Orbits, Arcs & Tracking (8) ---
    {
      id: "orbit_90_cw",
      name: "37. 90° Orbit Clockwise",
      group: "Orbits & Tracking",
      lens: "40mm",
      fn: (c) => orbit(c, 4.4, lerp(-45, 45, smooth(c.u)), 5, 42, 1.32),
    },
    {
      id: "orbit_90_ccw",
      name: "38. 90° Orbit Counter-CW",
      group: "Orbits & Tracking",
      lens: "40mm",
      fn: (c) => orbit(c, 4.4, lerp(45, -45, smooth(c.u)), 5, 42, 1.32),
    },
    {
      id: "orbit_180_hero",
      name: "39. 180° Heroic Arc",
      group: "Orbits & Tracking",
      lens: "38mm",
      fn: (c) => orbit(c, 4.5, lerp(-90, 90, smooth(c.u)), 4, 44, 1.32),
    },
    {
      id: "orbit_360_matrix",
      name: "40. 360° Full Orbit Spin",
      group: "Orbits & Tracking",
      lens: "35mm",
      fn: (c) => orbit(c, 4.8, c.u * 360, 8, 46, 1.3),
    },
    {
      id: "low_arc_orbit",
      name: "41. Low-Angle Dramatic Arc",
      group: "Orbits & Tracking",
      lens: "28mm",
      fn: (c) => safeResult(orbit(c, 3.8, lerp(-55, 55, c.u), -14, 48, 1.32), c.sy, 0.3),
    },
    {
      id: "high_spiral_orbit",
      name: "42. High Descending Spiral",
      group: "Orbits & Tracking",
      lens: "32mm",
      fn: (c) => orbit(c, lerp(11.0, 3.8, smooth(c.u)), c.u * 210, lerp(42, 5, smooth(c.u)), 46, 1.32),
    },
    {
      id: "lateral_track_lr",
      name: "43. Lateral Slider L → R",
      group: "Orbits & Tracking",
      lens: "45mm",
      fn: (c) => {
        const fx = Math.sin(c.face), fz = Math.cos(c.face);
        const rx = Math.cos(c.face), rz = -Math.sin(c.face);
        const lat = lerp(-3.6, 3.6, smooth(c.u));
        return {
          cx: c.sx + fx * 4.2 + rx * lat,
          cy: c.sy + 1.55,
          cz: c.sz + fz * 4.2 + rz * lat,
          tx: c.sx, ty: c.sy + 1.32, tz: c.sz,
          fov: 42, roll: 0, shake: 0,
        };
      },
    },
    {
      id: "lateral_track_rl",
      name: "44. Lateral Slider R → L",
      group: "Orbits & Tracking",
      lens: "45mm",
      fn: (c) => {
        const fx = Math.sin(c.face), fz = Math.cos(c.face);
        const rx = Math.cos(c.face), rz = -Math.sin(c.face);
        const lat = lerp(3.6, -3.6, smooth(c.u));
        return {
          cx: c.sx + fx * 4.2 + rx * lat,
          cy: c.sy + 1.55,
          cz: c.sz + fz * 4.2 + rz * lat,
          tx: c.sx, ty: c.sy + 1.32, tz: c.sz,
          fov: 42, roll: 0, shake: 0,
        };
      },
    },

    // --- 6. Crane, Jib & Drone Moves (6) ---
    {
      id: "crane_up",
      name: "45. Crane Boom Rise",
      group: "Crane & Drone",
      lens: "32mm",
      fn: (c) => orbit(c, lerp(3.6, 9.2, smooth(c.u)), 12, lerp(-4, 44, smooth(c.u)), 46, 1.3),
    },
    {
      id: "crane_down",
      name: "46. Crane Descend to Subject",
      group: "Crane & Drone",
      lens: "35mm",
      fn: (c) => orbit(c, lerp(9.2, 3.3, smooth(c.u)), -12, lerp(44, 2, smooth(c.u)), 44, 1.35),
    },
    {
      id: "jib_sweep_up",
      name: "47. Jib Arc Sweep Up",
      group: "Crane & Drone",
      lens: "32mm",
      fn: (c) => orbit(c, 5.2, lerp(-40, 20, smooth(c.u)), lerp(-12, 32, smooth(c.u)), 46, 1.32),
    },
    {
      id: "drone_dive_in",
      name: "48. Drone Aerial Dive-In",
      group: "Crane & Drone",
      lens: "26mm",
      fn: (c) => orbit(c, lerp(24.0, 4.2, smooth(c.u)), lerp(28, 0, smooth(c.u)), lerp(46, 5, smooth(c.u)), 48, 1.32),
    },
    {
      id: "drone_pullback_epic",
      name: "49. Epic Drone Pull-Back",
      group: "Crane & Drone",
      lens: "24mm",
      fn: (c) => orbit(c, lerp(3.6, 26.0, Math.pow(c.u, 1.25)), lerp(0, -18, c.u), lerp(4, 38, smooth(c.u)), 52, 1.3),
    },
    {
      id: "drone_top_orbit",
      name: "50. Aerial Top-Down Orbit",
      group: "Crane & Drone",
      lens: "28mm",
      fn: (c) => orbit(c, 13.5, c.u * 140, 62, 48, 1.2),
    },

    // --- 7. Dutch, Handheld & Stylized Cinema (10) ---
    {
      id: "dutch_left",
      name: "51. Dutch Tilt Left (-14°)",
      group: "Stylized Cinema",
      lens: "35mm",
      fn: (c) => orbit(c, 3.6 - c.u * 0.25, -8, 2, 44, 1.36, -14),
    },
    {
      id: "dutch_right",
      name: "52. Dutch Tilt Right (+14°)",
      group: "Stylized Cinema",
      lens: "35mm",
      fn: (c) => orbit(c, 3.6 - c.u * 0.25, 8, 2, 44, 1.36, 14),
    },
    {
      id: "dutch_roll_swing",
      name: "53. Swinging Dutch Roll",
      group: "Stylized Cinema",
      lens: "32mm",
      fn: (c) => orbit(c, 3.7, 0, 2, 46, 1.36, Math.sin(c.u * Math.PI * 2) * 22),
    },
    {
      id: "inverted_upside_down",
      name: "54. Upside-Down (180° Flip)",
      group: "Stylized Cinema",
      lens: "35mm",
      fn: (c) => orbit(c, 3.8, 0, 0, 44, 1.35, 180),
    },
    {
      id: "handheld_doc",
      name: "55. Handheld Documentary",
      group: "Stylized Cinema",
      lens: "40mm",
      fn: (c) => {
        const t = c.elapsed;
        const r = orbit(c, 3.4, Math.sin(t * 1.1) * 5, 2 + Math.cos(t * 1.4) * 2, 42, 1.36, Math.sin(t * 0.9) * 2.5, 0.03);
        return r;
      },
    },
    {
      id: "shaky_action",
      name: "56. High-Energy Action Shake",
      group: "Stylized Cinema",
      lens: "28mm",
      fn: (c) => orbit(c, 3.3 - c.u * 0.4, 10, -4, 48, 1.32, Math.sin(c.elapsed * 12) * 4, 0.14),
    },
    {
      id: "snorricam_lock",
      name: "57. SnorriCam Chest-Lock",
      group: "Stylized Cinema",
      lens: "22mm",
      fn: (c) => orbit(c, 1.7, Math.sin(c.elapsed * 2.4) * 3, -6, 62, 1.48, Math.sin(c.elapsed * 1.7) * 5),
    },
    {
      id: "wes_anderson_flat",
      name: "58. Wes Anderson Flat Center",
      group: "Stylized Cinema",
      lens: "42mm",
      fn: (c) => orbit(c, 5.2, 0, 0, 38, 1.24, 0),
    },
    {
      id: "tarantino_trunk",
      name: "59. Tarantino Trunk Shot",
      group: "Stylized Cinema",
      lens: "24mm",
      fn: (c) => safeResult(orbit(c, 2.5, 0, -28, 56, 1.48, 0), c.sy, 0.2),
    },
    {
      id: "kubrick_corridor",
      name: "60. Kubrick One-Point Push",
      group: "Stylized Cinema",
      lens: "28mm",
      fn: (c) => orbit(c, lerp(8.5, 2.6, smooth(c.u)), 0, 0, 48, 1.34, 0),
    },

    // --- 8. Director Signatures (10) ---
    { id: "spielberg_oner_push", name: "61. Spielberg Oner Push", group: "Director Signatures", lens: "32mm", fn: (c) => orbit(c, lerp(9.0, 2.8, smooth(c.u)), lerp(-28, 8, smooth(c.u)), lerp(14, 2, c.u), 46, 1.38) },
    { id: "nolan_imax_rise", name: "62. Nolan IMAX Rise", group: "Director Signatures", lens: "24mm", fn: (c) => orbit(c, lerp(5.5, 11.5, smooth(c.u)), lerp(-12, 12, c.u), lerp(-8, 28, smooth(c.u)), 58, 1.32) },
    { id: "fincher_clinical_glide", name: "63. Fincher Clinical Glide", group: "Director Signatures", lens: "40mm", fn: (c) => orbit(c, lerp(6.2, 3.6, smooth(c.u)), lerp(-18, 18, smooth(c.u)), 0, 40, 1.42) },
    { id: "edgar_wright_snap", name: "64. Edgar Wright Snap-Zoom", group: "Director Signatures", lens: "35–90mm", fn: (c) => { const k = c.u < 0.45 ? 0 : smooth(clamp((c.u - 0.45) / 0.14, 0, 1)); return orbit(c, lerp(4.8, 2.0, k), 0, 2, lerp(48, 22, k), lerp(1.3, 1.56, k), 0, c.u > 0.45 && c.u < 0.62 ? 0.06 : 0); } },
    { id: "michael_bay_hero360", name: "65. Michael Bay 360° Hero", group: "Director Signatures", lens: "24mm", fn: (c) => safeResult(orbit(c, 3.9, c.u * 360, -14, 54, 1.28, Math.sin(c.u * Math.PI * 2) * 3), c.sy, 0.35) },
    { id: "refn_neon_drift", name: "66. Refn Neon Slow Drift", group: "Director Signatures", lens: "50mm", fn: (c) => orbit(c, 3.4, lerp(-32, 32, smooth(c.u)), 1, 36, 1.44, 0) },
    { id: "wong_kar_wai_stagger", name: "67. Wong Kar-wai Drift", group: "Director Signatures", lens: "28mm", fn: (c) => orbit(c, 3.2 + Math.sin(c.u * 5) * 0.2, lerp(-22, 18, c.u), 2, 50, 1.38, Math.sin(c.u * 6) * 4) },
    { id: "anderson_whip_center", name: "68. Anderson Deadpan Whip", group: "Director Signatures", lens: "38mm", fn: (c) => { const a = c.u < 0.15 ? lerp(-75, 0, smooth(c.u / 0.15)) : 0; return orbit(c, 4.9, a, 0, 38, 1.30); } },
    { id: "villeneuve_monolith", name: "69. Villeneuve Monolith Scale", group: "Director Signatures", lens: "24mm", fn: (c) => orbit(c, lerp(14.0, 19.0, c.u), lerp(-6, 6, c.u), -6, 62, 1.15) },
    { id: "scorsese_creep_in", name: "70. Scorsese Creep-In", group: "Director Signatures", lens: "50mm", fn: (c) => orbit(c, lerp(5.4, 1.9, c.u * c.u), lerp(10, -4, c.u), 1, 38, 1.50) },

    // --- 9. Bollywood & Reel Viral (10) ---
    { id: "srk_arms_pull", name: "71. SRK Arms-Wide Pull", group: "Bollywood & Viral", lens: "35mm", fn: (c) => orbit(c, lerp(2.8, 9.2, smooth(c.u)), lerp(-16, 16, smooth(c.u)), lerp(4, 14, c.u), 48, 1.30) },
    { id: "rohit_shetty_roll", name: "72. Rohit Shetty Blast Roll", group: "Bollywood & Viral", lens: "24mm", fn: (c) => safeResult(orbit(c, lerp(5.6, 3.0, smooth(c.u)), lerp(-35, 25, c.u), -12, 58, 1.25, Math.sin(c.u * Math.PI) * 14, c.u > 0.5 ? 0.08 : 0), c.sy, 0.3) },
    { id: "slomo_entry_sweep", name: "73. Hero Slow-Mo Entry", group: "Bollywood & Viral", lens: "35mm", fn: (c) => safeResult(orbit(c, lerp(6.8, 3.2, smooth(c.u)), lerp(-45, 0, smooth(c.u)), -10, 46, 1.22), c.sy, 0.35) },
    { id: "punjabi_bass_drop", name: "74. Bass Drop Punch", group: "Bollywood & Viral", lens: "28mm", fn: (c) => { const k = c.u < 0.5 ? 0 : Math.min(1, (c.u - 0.5) / 0.12); return orbit(c, lerp(4.8, 2.5, k), lerp(-10, 8, c.u), lerp(6, -8, k), lerp(52, 42, k), 1.36, k * -4, c.u > 0.5 && c.u < 0.68 ? 0.11 : 0); } },
    { id: "desi_punchline_crash", name: "75. Desi Punchline Crash", group: "Bollywood & Viral", lens: "35–85mm", fn: (c) => { const k = smooth(clamp((c.u - 0.55) / 0.15, 0, 1)); return orbit(c, lerp(4.2, 1.6, k), 0, 1, lerp(44, 24, k), lerp(1.32, 1.56, k), 0, k * 0.07); } },
    { id: "serial_triple_zoom", name: "76. Soap Opera Triple-Zoom", group: "Bollywood & Viral", lens: "50–100mm", fn: (c) => { const step = c.u < 0.33 ? 0 : c.u < 0.66 ? 1 : 2; return orbit(c, [4.6, 2.9, 1.85][step], [0, 14, -12][step], 2, [44, 30, 22][step], 1.52, [0, 4, -5][step], step === 2 ? 0.05 : 0); } },
    { id: "chai_stop_candid", name: "77. Chai-Stop Candid", group: "Bollywood & Viral", lens: "50mm", fn: (c) => orbit(c, 3.6, lerp(48, 32, smooth(c.u)), 4, 38, 1.40) },
    { id: "viral_hook_dive", name: "78. Viral 3s Hook Dive", group: "Bollywood & Viral", lens: "24mm", fn: (c) => orbit(c, lerp(11.0, 2.9, Math.pow(c.u, 0.55)), lerp(30, 0, smooth(c.u)), lerp(32, 2, smooth(c.u)), 56, 1.40) },
    { id: "meme_freeze_creep", name: "79. Meme Freeze Creep", group: "Bollywood & Viral", lens: "70mm", fn: (c) => orbit(c, lerp(2.8, 1.55, c.u), 0, 0, lerp(34, 22, c.u), 1.55, 0) },
    { id: "whip_orbit_trans", name: "80. Whip-Orbit Transition", group: "Bollywood & Viral", lens: "32mm", fn: (c) => orbit(c, 3.7, smooth(c.u) * 180 - 90, 4, 48, 1.35, Math.sin(c.u * Math.PI) * 8) },

    // --- 10. Aerial, FPV & Drone (10) ---
    { id: "fpv_dive_level", name: "81. FPV Dive & Level", group: "Aerial, FPV & Drone", lens: "18mm", fn: (c) => safeResult(orbit(c, lerp(18.0, 3.4, smooth(c.u)), lerp(-40, 0, smooth(c.u)), lerp(56, 2, smooth(c.u)), 68, 1.32, Math.sin(c.u * Math.PI) * -12), c.sy, 0.6) },
    { id: "drone_corkscrew", name: "82. Orbiting Corkscrew", group: "Aerial, FPV & Drone", lens: "24mm", fn: (c) => orbit(c, lerp(11.0, 4.5, c.u), c.u * 270, lerp(48, 10, c.u), 56, 1.28) },
    { id: "alpine_pull_away", name: "83. Alpine Pull-Away", group: "Aerial, FPV & Drone", lens: "24mm", fn: (c) => orbit(c, lerp(4.2, 24.0, smooth(c.u)), lerp(0, 22, c.u), lerp(6, 36, smooth(c.u)), 58, 1.25) },
    { id: "topdown_vortex", name: "84. Top-Down Vortex Spin", group: "Aerial, FPV & Drone", lens: "24mm", fn: (c) => orbit(c, lerp(7.0, 14.0, c.u), c.u * 180, 78, 56, 1.0, c.u * 24) },
    { id: "valley_skim", name: "85. Valley Skim Approach", group: "Aerial, FPV & Drone", lens: "28mm", fn: (c) => safeResult(orbit(c, lerp(16.0, 4.2, smooth(c.u)), lerp(18, -6, c.u), lerp(8, 2, c.u), 52, 1.32), c.sy, 0.8) },
    { id: "Alpine_tilt_reveal", name: "86. Alpine Reveal Tilt", group: "Aerial, FPV & Drone", lens: "24mm", fn: (c) => safeResult(orbit(c, lerp(5.0, 15.0, smooth(c.u)), lerp(-14, 14, c.u), lerp(-8, 26, smooth(c.u)), 60, 1.4), c.sy, 0.4) },
    { id: "birdseye_lock", name: "87. Bird's-Eye Lock-On", group: "Aerial, FPV & Drone", lens: "35mm", fn: (c) => orbit(c, lerp(11.0, 6.5, smooth(c.u)), lerp(-20, 20, c.u), 64, 46, 1.0) },
    { id: "high_crane_arc", name: "88. High Crane Arc", group: "Aerial, FPV & Drone", lens: "28mm", fn: (c) => orbit(c, 9.5, lerp(-55, 55, smooth(c.u)), lerp(18, 42, Math.sin(c.u * Math.PI)), 50, 1.30) },
    { id: "low_alt_chase", name: "89. Low-Altitude Chase", group: "Aerial, FPV & Drone", lens: "22mm", fn: (c) => safeResult(orbit(c, lerp(6.8, 3.8, smooth(c.u)), lerp(155, 195, c.u), 12, 60, 1.35, Math.sin(c.u * Math.PI * 2) * 5), c.sy, 0.5) },
    { id: "satellite_plummet", name: "90. Satellite Plummet", group: "Aerial, FPV & Drone", lens: "24mm", fn: (c) => orbit(c, lerp(28.0, 4.0, Math.pow(smooth(c.u), 0.7)), lerp(0, 35, c.u), lerp(82, 8, smooth(c.u)), 56, 1.32) },

    // --- 11. Lens & Optical Illusions (10) ---
    { id: "super_vertigo_stretch", name: "91. Super Vertigo Stretch", group: "Lens & Optics", lens: "18–85mm", fn: (c) => { const k = smooth(c.u); const fov = lerp(74, 22, k); const d = 2.6 * Math.tan(37 * DEG) / Math.tan((fov / 2) * DEG); return orbit(c, clamp(d, 2.0, 18.0), 0, 2, fov, 1.42); } },
    { id: "reverse_vertigo_crush", name: "92. Reverse Vertigo Crush", group: "Lens & Optics", lens: "85–20mm", fn: (c) => { const k = smooth(c.u); const fov = lerp(22, 72, k); const d = 2.6 * Math.tan(37 * DEG) / Math.tan((fov / 2) * DEG); return orbit(c, clamp(d, 2.0, 18.0), 0, 2, fov, 1.42); } },
    { id: "anamorphic_24_sweep", name: "93. Anamorphic 24mm Sweep", group: "Lens & Optics", lens: "24mm", fn: (c) => orbit(c, 4.6, lerp(-40, 40, smooth(c.u)), 3, 58, 1.34) },
    { id: "fisheye_skate_crouch", name: "94. Fish-Eye Skate Crouch", group: "Lens & Optics", lens: "14mm", fn: (c) => safeResult(orbit(c, 2.15, lerp(-18, 18, c.u), -22, 74, 1.24, Math.sin(c.u * Math.PI * 2) * 8), c.sy, 0.25) },
    { id: "macro_eye_push", name: "95. Macro Eye Push", group: "Lens & Optics", lens: "120mm", fn: (c) => orbit(c, lerp(2.2, 1.15, smooth(c.u)), 0, 0, 18, 1.60) },
    { id: "rack_shift_drift", name: "96. Rack-Shift Drift", group: "Lens & Optics", lens: "85mm", fn: (c) => orbit(c, 4.8, lerp(-14, 14, smooth(c.u)), 2, lerp(24, 30, Math.sin(c.u * Math.PI)), 1.48) },
    { id: "sniper_200_float", name: "97. 200mm Sniper Float", group: "Lens & Optics", lens: "200mm", fn: (c) => orbit(c, 16.5, Math.sin(c.elapsed * 0.8) * 3, 2, 14, 1.45) },
    { id: "ultrawide_14_loom", name: "98. Ultra-Wide 14mm Loom", group: "Lens & Optics", lens: "14mm", fn: (c) => safeResult(orbit(c, lerp(2.6, 1.8, smooth(c.u)), 0, -18, 76, 1.38), c.sy, 0.25) },
    { id: "tiltshift_miniature", name: "99. Tilt-Shift Miniature", group: "Lens & Optics", lens: "90mm", fn: (c) => orbit(c, 15.0, lerp(-18, 18, c.u), 44, 24, 1.0) },
    { id: "breathing_portrait", name: "100. Breathing Portrait", group: "Lens & Optics", lens: "50mm", fn: (c) => orbit(c, 2.75 + Math.sin(c.u * Math.PI * 2) * 0.2, Math.sin(c.u * Math.PI * 2) * 4, 1, 36 + Math.sin(c.u * Math.PI * 2) * 3, 1.50) },

    // --- 12. Action, Combat & Stunt (10) ---
    { id: "bullet_time_180", name: "101. Bullet-Time 180°", group: "Action & Stunt", lens: "35mm", fn: (c) => orbit(c, 3.6, lerp(-90, 90, smooth(c.u)), 6, 46, 1.30) },
    { id: "speed_ramp_lunge", name: "102. Speed-Ramp Lunge", group: "Action & Stunt", lens: "24mm", fn: (c) => orbit(c, lerp(7.5, 2.2, Math.pow(c.u, 2.2)), lerp(-22, 0, c.u), lerp(10, -4, c.u), 56, 1.36, 0, c.u > 0.78 ? 0.08 : 0) },
    { id: "handheld_brawl", name: "103. Handheld Brawl Jitter", group: "Action & Stunt", lens: "28mm", fn: (c) => orbit(c, 2.9, Math.sin(c.elapsed * 3.1) * 10, Math.cos(c.elapsed * 2.4) * 5, 52, 1.40, Math.sin(c.elapsed * 2.9) * 5, 0.07) },
    { id: "matrix_back_lean", name: "104. Matrix Back-Lean Arc", group: "Action & Stunt", lens: "28mm", fn: (c) => safeResult(orbit(c, 3.4, c.u * 210 - 105, lerp(8, -16, Math.sin(c.u * Math.PI)), 52, 1.28, Math.sin(c.u * Math.PI) * 10), c.sy, 0.3) },
    { id: "uppercut_whip", name: "105. Uppercut Tilt Whip", group: "Action & Stunt", lens: "24mm", fn: (c) => safeResult(orbit(c, 3.2, lerp(-25, 25, c.u), lerp(-22, 34, smooth(c.u)), 56, 1.35, -6), c.sy, 0.25) },
    { id: "standoff_dual", name: "106. Standoff Dual-Axis", group: "Action & Stunt", lens: "65mm", fn: (c) => orbit(c, lerp(6.0, 2.5, smooth(c.u)), lerp(62, 18, smooth(c.u)), -4, 30, 1.48) },
    { id: "sprint_lead_track", name: "107. Sprint Lead Track", group: "Action & Stunt", lens: "28mm", fn: (c) => safeResult(orbit(c, 3.8 + Math.sin(c.elapsed * 5) * 0.12, Math.sin(c.elapsed * 2) * 5, -3, 52, 1.34, Math.sin(c.elapsed * 4.5) * 2.5), c.sy, 0.35) },
    { id: "jump_scare_snap", name: "108. Jump-Scare Snap", group: "Action & Stunt", lens: "24mm", fn: (c) => { const k = c.u < 0.65 ? 0 : smooth(clamp((c.u - 0.65) / 0.12, 0, 1)); return orbit(c, lerp(5.4, 1.5, k), 0, 2, lerp(48, 56, k), lerp(1.3, 1.54, k), k * 5, k * 0.12); } },
    { id: "shockwave_recoil", name: "109. Shockwave Recoil", group: "Action & Stunt", lens: "24mm", fn: (c) => { const hit = c.u < 0.3 ? 0 : Math.exp(-(c.u - 0.3) * 6); return orbit(c, 3.2 + (c.u > 0.3 ? (1 - hit) * 2.8 : 0), 0, 0, 54 + hit * 10, 1.34, hit * 7, hit * 0.12); } },
    { id: "impact_tremor_push", name: "110. Impact Tremor Push", group: "Action & Stunt", lens: "32mm", fn: (c) => orbit(c, lerp(5.0, 2.6, smooth(c.u)), 0, -2, 48, 1.40, 0, 0.05) },

    // --- 13. Horror, Thriller & Mystery (10) ---
    { id: "stalker_peek", name: "111. Stalker Peek", group: "Horror & Thriller", lens: "75mm", fn: (c) => orbit(c, 7.2, lerp(-32, -24, smooth(c.u)), -2, 28, 1.44, -2) },
    { id: "dread_corridor", name: "112. Dread Corridor Creep", group: "Horror & Thriller", lens: "28mm", fn: (c) => orbit(c, lerp(9.5, 4.2, smooth(c.u)), 0, -1, 48, 1.40, 1.5) },
    { id: "paranoia_dutch", name: "113. Paranoia Dutch Swing", group: "Horror & Thriller", lens: "24mm", fn: (c) => orbit(c, 3.3, lerp(-18, 18, c.u), 2, 54, 1.46, Math.sin(c.u * Math.PI * 2) * 16) },
    { id: "keyhole_creep", name: "114. Keyhole Slow Creep", group: "Horror & Thriller", lens: "85mm", fn: (c) => orbit(c, lerp(5.8, 2.4, smooth(c.u)), 18, 0, 24, 1.54) },
    { id: "ceiling_watch", name: "115. Ceiling Hover Watch", group: "Horror & Thriller", lens: "20mm", fn: (c) => orbit(c, 4.6, lerp(-12, 12, c.u), 54, 62, 1.25) },
    { id: "rear_shadow_follow", name: "116. Rear-Shadow Follow", group: "Horror & Thriller", lens: "35mm", fn: (c) => orbit(c, lerp(4.6, 2.6, smooth(c.u)), 180 + Math.sin(c.u * 4) * 8, 6, 46, 1.40, -2) },
    { id: "sudden_reveal_whip", name: "117. Sudden Reveal Whip", group: "Horror & Thriller", lens: "35mm", fn: (c) => { const a = c.u < 0.35 ? lerp(165, 0, smooth(c.u / 0.35)) : 0; return orbit(c, 3.5, a, 2, 44, 1.46); } },
    { id: "uneasy_lean", name: "118. Uneasy Breathing Lean", group: "Horror & Thriller", lens: "40mm", fn: (c) => orbit(c, 2.9, Math.sin(c.elapsed * 0.9) * 6, -4, 42, 1.50, Math.sin(c.elapsed * 1.1) * 7) },
    { id: "basement_crawl", name: "119. Basement Low Crawl", group: "Horror & Thriller", lens: "24mm", fn: (c) => safeResult(orbit(c, lerp(5.8, 2.8, smooth(c.u)), lerp(-10, 6, c.u), -20, 56, 1.32, 3), c.sy, 0.22) },
    { id: "vanishing_pullout", name: "120. Vanishing Pull-Out", group: "Horror & Thriller", lens: "28mm", fn: (c) => orbit(c, lerp(2.8, 16.0, c.u * c.u), 0, lerp(1, 22, smooth(c.u)), 52, 1.35) },

    // --- 14. Music Video & Performance (10) ---
    { id: "cypher_fisheye", name: "121. Cypher Fish-Eye Bounce", group: "Music Video", lens: "16mm", fn: (c) => safeResult(orbit(c, 2.3 + Math.abs(Math.sin(c.elapsed * 4)) * 0.35, Math.sin(c.elapsed * 2) * 28, -14, 70, 1.34, Math.sin(c.elapsed * 3) * 9), c.sy, 0.25) },
    { id: "rapper_low_nod", name: "122. Rapper Low-Angle Nod", group: "Music Video", lens: "24mm", fn: (c) => safeResult(orbit(c, 2.7, lerp(-14, 14, c.u), -18 + Math.sin(c.elapsed * 4) * 3, 56, 1.38, Math.sin(c.elapsed * 2) * 5), c.sy, 0.25) },
    { id: "concert_crane_soar", name: "123. Concert Crane Soar", group: "Music Video", lens: "24mm", fn: (c) => orbit(c, lerp(4.0, 12.0, smooth(c.u)), lerp(-60, 45, c.u), lerp(-8, 34, smooth(c.u)), 56, 1.30) },
    { id: "club_strobe_drift", name: "124. Club Strobe Drift", group: "Music Video", lens: "28mm", fn: (c) => orbit(c, 3.2, lerp(-35, 35, c.u), Math.sin(c.u * Math.PI * 2) * 8, 50, 1.40, Math.cos(c.u * Math.PI * 2) * 8) },
    { id: "rooftop_sunset_orbit", name: "125. Rooftop Sunset Orbit", group: "Music Video", lens: "35mm", fn: (c) => orbit(c, 4.8, lerp(-95, 95, smooth(c.u)), 8, 46, 1.34) },
    { id: "stage_spot_dive", name: "126. Stage Spotlight Dive", group: "Music Video", lens: "24mm", fn: (c) => orbit(c, lerp(9.0, 3.1, smooth(c.u)), lerp(40, -10, smooth(c.u)), lerp(46, 2, smooth(c.u)), 54, 1.42) },
    { id: "mic_drop_pull", name: "127. Mic-Drop Pull-Back", group: "Music Video", lens: "35mm", fn: (c) => orbit(c, lerp(2.2, 8.6, Math.pow(c.u, 0.85)), lerp(8, -12, c.u), lerp(0, 14, smooth(c.u)), 46, 1.38) },
    { id: "beat_lateral_pop", name: "128. Beat-Sync Lateral Pop", group: "Music Video", lens: "35mm", fn: (c) => { const side = Math.floor(c.u * 4) % 2 === 0 ? -24 : 24; return orbit(c, 3.4, side, 2, 44, 1.38, side > 0 ? -3 : 3); } },
    { id: "hypnotic_pendulum", name: "129. Hypnotic Pendulum", group: "Music Video", lens: "40mm", fn: (c) => orbit(c, 3.9, Math.sin(c.u * Math.PI * 2) * 42, 4, 42, 1.36, Math.sin(c.u * Math.PI * 2) * 6) },
    { id: "finale_fireworks_rise", name: "130. Finale Sky Rise", group: "Music Video", lens: "24mm", fn: (c) => orbit(c, lerp(3.4, 13.5, smooth(c.u)), c.u * 120, lerp(-6, 38, smooth(c.u)), 58, 1.28) },

    // --- 15. Documentary & Storytelling (10) ---
    { id: "bbc_earth_orbit", name: "131. BBC Earth Slow Orbit", group: "Documentary", lens: "70mm", fn: (c) => orbit(c, 7.6, lerp(-28, 28, smooth(c.u)), 10, 28, 1.36) },
    { id: "natgeo_tele_wait", name: "132. NatGeo Telephoto Hold", group: "Documentary", lens: "135mm", fn: (c) => orbit(c, 12.0, lerp(-6, 6, c.u), 3, 18, 1.44) },
    { id: "street_interview_walk", name: "133. Street Interview Walk", group: "Documentary", lens: "35mm", fn: (c) => orbit(c, 2.8, lerp(-8, 6, c.u), 2, 46, 1.46, Math.sin(c.elapsed * 2.2) * 1.2) },
    { id: "confession_booth", name: "134. Confession Booth Tight", group: "Documentary", lens: "50mm", fn: (c) => orbit(c, 2.1, 0, 1, 36, 1.54) },
    { id: "observer_ots", name: "135. Observer Over-Shoulder", group: "Documentary", lens: "50mm", fn: (c) => orbit(c, 3.8, 148, 8, 38, 1.46) },
    { id: "archival_static", name: "136. Archival Static Lock", group: "Documentary", lens: "40mm", fn: (c) => orbit(c, 4.5, 0, 0, 42, 1.35) },
    { id: "news_anchor_dolly", name: "137. News Anchor Dolly", group: "Documentary", lens: "50mm", fn: (c) => orbit(c, lerp(3.4, 2.5, smooth(c.u)), 0, 1, 38, 1.48) },
    { id: "travelogue_reveal", name: "138. Travelogue Pan Reveal", group: "Documentary", lens: "28mm", fn: (c) => orbit(c, lerp(6.8, 4.6, smooth(c.u)), lerp(-68, 0, smooth(c.u)), 12, 52, 1.34) },
    { id: "bts_peek", name: "139. Behind-the-Scenes Peek", group: "Documentary", lens: "35mm", fn: (c) => orbit(c, 4.2, lerp(42, 26, c.u), 5, 44, 1.40, 1.8) },
    { id: "quiet_outro_rise", name: "140. Quiet Outro Rise", group: "Documentary", lens: "35mm", fn: (c) => orbit(c, lerp(4.0, 9.8, smooth(c.u)), lerp(0, 14, c.u), lerp(2, 24, smooth(c.u)), 46, 1.32) },

    // --- 16. Experimental & Avant-Garde (10) ---
    { id: "infinity_spiral", name: "141. Infinity Spiral Ascent", group: "Experimental", lens: "24mm", fn: (c) => orbit(c, lerp(3.2, 10.5, c.u), c.u * 420, lerp(0, 52, c.u), 54, 1.30) },
    { id: "pendulum_horizon", name: "142. Pendulum Horizon Rock", group: "Experimental", lens: "28mm", fn: (c) => orbit(c, 4.1, Math.sin(c.u * Math.PI * 2) * 20, 4, 50, 1.36, Math.sin(c.u * Math.PI * 2) * 22) },
    { id: "inverted_world", name: "143. Inverted World Flip", group: "Experimental", lens: "24mm", fn: (c) => orbit(c, 4.2, 0, 2, 52, 1.36, smooth(c.u) * 180) },
    { id: "metronome_cut", name: "144. Metronome Snap Angles", group: "Experimental", lens: "35mm", fn: (c) => { const idx = Math.floor(c.u * 4); return orbit(c, [4.2, 2.6, 5.2, 2.1][idx] || 3.5, [-30, 25, 0, -15][idx] || 0, [6, -6, 18, 2][idx] || 0, [44, 34, 52, 28][idx] || 42, 1.40); } },
    { id: "diamond_path", name: "145. Diamond Orbit Path", group: "Experimental", lens: "32mm", fn: (c) => { const t = c.u * 4; const s = t % 1; const p = Math.floor(t); const az = [0, 90, 180, 270][p % 4]; const nz = [90, 180, 270, 360][p % 4]; return orbit(c, lerp(3.4, 5.2, Math.abs(s - 0.5) * 2), lerp(az, nz, s), lerp(2, 18, Math.abs(s - 0.5) * 2), 48, 1.34); } },
    { id: "figure_8_glide", name: "146. Figure-8 Glide", group: "Experimental", lens: "32mm", fn: (c) => orbit(c, 4.6 + Math.sin(c.u * Math.PI * 4) * 0.9, Math.sin(c.u * Math.PI * 2) * 58, Math.sin(c.u * Math.PI * 4) * 14 + 8, 48, 1.34) },
    { id: "helix_descend", name: "147. Helix Descend", group: "Experimental", lens: "28mm", fn: (c) => safeResult(orbit(c, lerp(8.5, 2.8, c.u), c.u * 360, lerp(58, -8, c.u), 52, 1.36), c.sy, 0.3) },
    { id: "slowmo_sway_float", name: "148. Slow-Mo Sway Float", group: "Experimental", lens: "40mm", fn: (c) => orbit(c, 3.8 + Math.cos(c.u * Math.PI * 2) * 0.6, Math.sin(c.u * Math.PI * 2) * 22, 6 + Math.sin(c.u * Math.PI * 3) * 6, 44, 1.38, Math.sin(c.u * Math.PI * 2) * 4) },
    { id: "elastic_bounce_zoom", name: "149. Elastic Bounce Zoom", group: "Experimental", lens: "24–70mm", fn: (c) => { const b = Math.abs(Math.sin(c.u * Math.PI * 3)) * (1 - c.u * 0.5); return orbit(c, lerp(4.8, 2.5, b), 0, 2, lerp(52, 28, b), 1.44); } },
    { id: "zero_g_tumble", name: "150. Zero-G Tumble Drift", group: "Experimental", lens: "24mm", fn: (c) => safeResult(orbit(c, 3.9, c.u * 140 - 70, Math.sin(c.u * Math.PI * 2) * 26, 56, 1.32, Math.sin(c.u * Math.PI * 2) * 32), c.sy, 0.35) },
  ];

  const byId = new Map(STYLES.map((st) => [st.id, st]));

  window.CINE_STYLES = STYLES;
  window.getCineStyle = (id) => byId.get(id) || null;
})();
