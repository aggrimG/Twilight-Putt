/**
 * Dedicated Space Diorama course rendered behind the Main Menu & Level Select screens
 * (cool blue/cyan/gold space palette, zero pink).
 */
export const MENU_SHOWCASE_LEVEL = {
  id: 0,
  name: 'Orbital Sanctuary',
  par: 4,
  tee: [0, 0.19, 10.5],
  hole: [0, 0.8, -11.5],
  overview: { pos: [14, 18, 12], look: [0, 0.2, -1.5] },
  menuOrbit: { target: [0, 0.4, -1.0], radius: 22.5, height: 9.8 },
  lights: [
    { pos: [0, 2.8, 10.5], color: 0x5ce1ff, intensity: 8.5, distance: 15 },
    { pos: [0, 2.8, 1.5], color: 0xffe066, intensity: 10.0, distance: 16 },
    { pos: [0, 2.6, -11.5], color: 0x7dd3fc, intensity: 9.0, distance: 15 },
    { pos: [-6.5, 2.0, -3.5], color: 0x38bdf8, intensity: 8.0, distance: 14 },
  ],
  build(b) {
    // Launch pad island
    b.addFloor(-2.8, 2.8, 6.2, 12.6, 0.0, true);
    b.addTeeMat(0, 0.008, 10.5);
    b.addWall(-2.6, 12.4, 2.6, 12.4, 0.0, 0.68);
    b.addWall(-2.6, 12.4, -2.6, 6.4, 0.0, 0.68);
    b.addWall(2.6, 12.4, 2.6, 6.4, 0.0, 0.68);
    b.addLanternPost(-2.6, 0.68, 12.4, 0x67e8f9);
    b.addLanternPost(2.6, 0.68, 12.4, 0x67e8f9);
    b.addBouncePad(0, 0.0, 7.8, 1.2, 9.2, 0, -6.5);

    // Central orbital carousel island
    b.addCarousel(0, 0.4, 0.8, 4.8, 0.55, [
      { r: 2.3, angle: 0, color: 0x00eaff },
      { r: 2.3, angle: Math.PI * 0.5, color: 0xffd84d },
      { r: 2.3, angle: Math.PI, color: 0x38bdf8 },
      { r: 2.3, angle: Math.PI * 1.5, color: 0x00f5d4 },
    ]);
    b.addCarouselGuardRing(0, 0.4, 0.8, 4.96, 22, [
      { center: Math.PI * 0.5, halfGap: 0.5 },
      { center: -Math.PI * 0.5, halfGap: 0.5 },
    ]);
    b.addStar(0, 0.95, 0.8);

    // Portal island off to the left
    b.addFloor(-10.5, -5.8, -4.5, 1.5, 0.2, true);
    b.addWall(-10.3, 1.3, -6.0, 1.3, 0.2, 0.66);
    b.addWall(-10.3, 1.3, -10.3, -4.3, 0.2, 0.66);
    b.addWall(-6.0, 1.3, -6.0, -4.3, 0.2, 0.66);
    b.addWall(-10.3, -4.3, -6.0, -4.3, 0.2, 0.66);
    b.addLanternPost(-10.3, 0.86, 1.3, 0x38bdf8);
    b.addStar(-8.1, 0.72, -1.5);

    // Space cup green
    b.addCupGreen(-4.8, 4.8, -14.8, -4.5, 0, 0.8, -11.5);
    b.addWall(-4.6, -4.5, -2.0, -4.5, 0.8, 0.72);
    b.addWall(2.0, -4.5, 4.6, -4.5, 0.8, 0.72);
    b.addWall(-4.6, -4.5, -4.6, -12.6, 0.8, 0.72);
    b.addWall(-4.6, -12.6, -2.4, -14.6, 0.8, 0.72);
    b.addWall(-2.4, -14.6, 2.4, -14.6, 0.8, 0.72);
    b.addWall(2.4, -14.6, 4.6, -12.6, 0.8, 0.72);
    b.addWall(4.6, -12.6, 4.6, -4.5, 0.8, 0.72);
    b.addLanternPost(-4.6, 1.52, -14.5, 0xffe066);
    b.addLanternPost(4.6, 1.52, -14.5, 0xffe066);

    b.addPortalPair([-8.1, 0.2, -2.8], [-2.8, 0.8, -8.5], [0.5, -0.86], 0x00f6ff, 0xffd84d);
    b.addMovingGate(0, 0.8, -8.2, 2.4, 2.4, 1.1);
  },
};

/**
 * Level definitions for all 5 progressive holes.
 * Size progression: Hole 1 (1.00x) -> Hole 2 (larger multi-island) ->
 * Hole 3 (1.10x map) -> Hole 4 (larger carousel) -> Hole 5 (1.21x grand finale).
 */
export const LEVELS = [
  {
    id: 1,
    name: 'Twisted Skyway',
    par: 5,
    scaleLabel: '1.00x',
    tee: [0, 0.19, 12.2],
    hole: [2.5, 0.4, -21.2],
    overview: { pos: [14, 21.5, 13.5], look: [2.2, 0, -5.5] },
    menuOrbit: { target: [1.5, 0.2, -5.5], radius: 23.5, height: 10.8 },
    lights: [
      { pos: [0, 2.4, 12.6], color: 0xffb24a, intensity: 6.5, distance: 12 },
      { pos: [0, 1.8, 8.2], color: 0xff5e4d, intensity: 7.5, distance: 12 },
      { pos: [0, 1.5, 1.3], color: 0x00f0ff, intensity: 9.0, distance: 11 },
      { pos: [6.1, 1.5, -6.0], color: 0xff42c2, intensity: 12.0, distance: 16 },
    ],
    build(b) {
      // Zone 1: Tee Fairway
      b.addFloor(-2.92, 2.92, 3.0, 14.32, 0.0);
      b.addTeeMat(0, 0.008, 12.2);
      b.addWall(-2.76, 14.16, 2.76, 14.16, 0.0);
      b.addWall(-2.76, 14.16, -2.76, 3.0, 0.0);
      b.addWall(2.76, 14.16, 2.76, 3.0, 0.0);
      b.addLanternPost(-2.76, 0.64, 14.16, 0xffaa44);
      b.addLanternPost(2.76, 0.64, 14.16, 0xffaa44);
      b.addLanternPost(-2.76, 0.64, 8.2, 0xff6b57);
      b.addLanternPost(2.76, 0.64, 8.2, 0xff6b57);

      b.addWindmill(0, 0.0, 8.2, 1.35);

      // Zone 2A: Launch Ramp & Boost
      const ramp = b.addRamp(-2.92, 2.92, 3.0, 0.0, -0.5, 1.05);
      b.addWall(-2.76, 3.0, -2.76, -0.5, 0.0, 1.55);
      b.addWall(2.76, 3.0, 2.76, -0.5, 0.0, 1.55);
      b.addBoostPad(0, 1.35, 3.0, 0.0, -0.5, 1.05, 2.2, 2.0, ramp.angle, 13.8);

      // Zone 2B: Upper Shortcut Bridge
      b.addFloor(-2.16, 2.16, -10.5, -2.6, 0.85, true);
      b.addWall(-2.04, -2.6, -2.04, -10.5, 0.85, 0.44, 0.28);
      b.addWall(2.04, -2.6, 2.04, -10.5, 0.85, 0.44, 0.28);

      b.addRamp(-2.16, 2.16, -10.5, 0.85, -13.5, 0.4);
      b.addWall(-2.04, -10.5, -2.04, -13.5, 0.4, 0.9, 0.28);
      b.addWall(2.04, -10.5, 2.04, -14.5, 0.4, 0.9, 0.28);

      // Zone 2C: Lower Catch Basin & Pinball Alley
      b.addFloor(-2.92, 2.6, -4.4, 0.2, -1.0, false);
      b.addFloor(2.5, 9.92, -10.5, 0.2, -1.0, true);
      b.addWall(-2.76, 0.2, 9.76, 0.2, -1.0, 1.3);
      b.addWall(-2.76, 0.2, -2.76, -2.8, -1.0, 1.3);
      b.addWall(-2.76, -2.8, 2.4, -4.4, -1.0, 1.15);
      b.addWall(2.42, -4.4, 2.42, -14.5, -1.0, 1.96);
      b.addWall(9.76, 0.2, 9.76, -14.5, -1.0, 1.96);
      b.addRamp(2.5, 9.92, -10.5, -1.0, -14.5, 0.4);

      b.addLanternPost(9.76, 0.96, -4.5, 0xff3ec9);
      b.addLanternPost(9.76, 0.96, -10.5, 0x00f0ff);

      b.addBumper(4.8, -1.0, -3.0, 0xff38b8);
      b.addBumper(7.6, -1.0, -4.9, 0x00eaff);
      b.addBumper(5.1, -1.0, -7.2, 0xff8c38);
      b.addBumper(7.8, -1.0, -9.0, 0xff38b8);

      // Zone 3: Final Boss Green
      b.addFloor(-4.82, 2.5, -14.5, -13.5, 0.4, true);
      b.addCupGreen(-4.82, 9.92, -24.82, -14.5, 2.5, 0.4, -21.2);

      const H = 0.76;
      b.addWall(-2.04, -13.5, -4.66, -14.5, 0.4, H);
      b.addWall(-4.66, -14.5, -4.66, -22.2, 0.4, H);
      b.addWall(-4.66, -22.2, -2.2, -24.66, 0.4, H);
      b.addWall(-2.2, -24.66, 7.3, -24.66, 0.4, H);
      b.addWall(7.3, -24.66, 9.76, -22.2, 0.4, H);
      b.addWall(9.76, -22.2, 9.76, -14.5, 0.4, H);

      b.addLanternPost(-4.66, 0.4 + H, -14.5, 0xffe066);
      b.addLanternPost(-4.66, 0.4 + H, -24.5, 0xffe066);
      b.addLanternPost(9.76, 0.4 + H, -24.5, 0xffe066);

      b.addBumper(-1.4, 0.4, -19.6, 0x00f5d4);
      b.addBumper(6.4, 0.4, -19.6, 0x00f5d4);
      b.addMovingGate(2.5, 0.4, -17.5, 2.6, 4.1, 1.15);

      b.addStar(0, 0.52, 5.2);
      b.addStar(0, 1.75, -1.55);
      b.addStar(6.35, -0.5, -5.9);
    },
  },

  {
    id: 2,
    name: 'Portal Crossing',
    par: 5,
    scaleLabel: '1.05x',
    tee: [0, 0.19, 14.0],
    hole: [9.5, 1.0, -26.5],
    overview: { pos: [24, 24, 14], look: [6.0, 0.2, -7.5] },
    menuOrbit: { target: [5.5, 0.4, -7.0], radius: 27, height: 12.5 },
    lights: [
      { pos: [0, 2.5, 14.0], color: 0xffb24a, intensity: 7.0, distance: 12 },
      { pos: [0, 1.8, 4.75], color: 0x00f6ff, intensity: 10.0, distance: 12 },
      { pos: [9.5, 2.0, -5.0], color: 0xff42c2, intensity: 12.0, distance: 16 },
      { pos: [9.5, 2.2, -13.4], color: 0x00f0ff, intensity: 10.0, distance: 12 },
    ],
    build(b) {
      // Island A: Tee & Windmill + Portal A IN
      b.addFloor(-3.2, 3.2, 3.5, 16.0, 0.0, true);
      b.addTeeMat(0, 0.008, 14.0);
      b.addWall(-3.0, 15.8, 3.0, 15.8, 0.0, 0.72);
      b.addWall(-3.0, 15.8, -3.0, 3.7, 0.0, 0.72);
      b.addWall(3.0, 15.8, 3.0, 3.7, 0.0, 0.72);
      b.addWall(-3.0, 3.7, 3.0, 3.7, 0.0, 0.72);
      b.addLanternPost(-3.0, 0.72, 15.8, 0xffaa44);
      b.addLanternPost(3.0, 0.72, 15.8, 0xffaa44);

      b.addWindmill(0, 0.0, 9.8, 1.4);
      b.addBumper(0, 0.0, 6.6, 0x00eaff);
      b.addStar(-1.9, 0.52, 6.6);

      // Island B: Pinball Canyon & Turbo Jump Ramp
      b.addFloor(5.5, 13.5, -11.5, 0.8, 0.2, true);
      b.addWall(5.7, 0.6, 13.3, 0.6, 0.2, 0.74);
      b.addWall(5.7, 0.6, 5.7, -9.8, 0.2, 0.74);
      b.addWall(13.3, 0.6, 13.3, -9.8, 0.2, 0.74);
      // Angled funnel into boost ramp
      b.addWall(5.7, -9.8, 7.2, -11.5, 0.2, 0.74);
      b.addWall(13.3, -9.8, 11.8, -11.5, 0.2, 0.74);

      b.addBumper(7.4, 0.2, -3.4, 0xff38b8);
      b.addBumper(11.6, 0.2, -4.4, 0x00eaff);
      b.addBumper(7.6, 0.2, -7.2, 0xff8c38);
      b.addBumper(11.4, 0.2, -8.2, 0xff38b8);
      b.addStar(9.5, 0.68, -5.8);

      // Portal Pair A: Island A -> Island B
      b.addPortalPair([0, 0.0, 4.8], [9.5, 0.2, -0.7], [0, -1], 0x00f6ff, 0xff42c2);

      // Launch Ramp off Island B
      const ramp = b.addRamp(7.0, 12.0, -11.5, 0.2, -15.3, 1.35);
      b.addWall(7.2, -11.5, 7.2, -15.3, 0.2, 1.75);
      b.addWall(11.8, -11.5, 11.8, -15.3, 0.2, 1.75);
      b.addBoostPad(9.5, -13.4, -11.5, 0.2, -15.3, 1.35, 2.4, 2.1, ramp.angle, 14.2);

      // Lower Rescue Deck under sky gap + Portal B back onto Boss Green
      b.addFloor(5.6, 13.4, -19.5, -14.8, -0.8, false);
      b.addWall(5.8, -14.8, 13.2, -14.8, -0.8, 1.45);
      b.addWall(5.8, -14.8, 5.8, -19.3, -0.8, 1.45);
      b.addWall(13.2, -14.8, 13.2, -19.3, -0.8, 1.45);
      b.addWall(5.8, -19.3, 13.2, -19.3, -0.8, 1.45);

      // Island C: Boss Green
      b.addCupGreen(4.5, 14.5, -29.6, -17.6, 9.5, 1.0, -26.5);
      const H = 0.78;
      b.addWall(4.7, -17.6, 6.9, -17.6, 1.0, H);
      b.addWall(12.1, -17.6, 14.3, -17.6, 1.0, H);
      b.addWall(4.7, -17.6, 4.7, -27.2, 1.0, H);
      b.addWall(4.7, -27.2, 7.0, -29.4, 1.0, H);
      b.addWall(7.0, -29.4, 12.0, -29.4, 1.0, H);
      b.addWall(12.0, -29.4, 14.3, -27.2, 1.0, H);
      b.addWall(14.3, -27.2, 14.3, -17.6, 1.0, H);

      b.addLanternPost(4.7, 1.0 + H, -17.6, 0xffe066);
      b.addLanternPost(14.3, 1.0 + H, -17.6, 0xffe066);
      b.addLanternPost(4.7, 1.0 + H, -29.2, 0xffe066);
      b.addLanternPost(14.3, 1.0 + H, -29.2, 0xffe066);

      // Portal Pair B: Rescue Deck -> Boss Green Left Flank
      b.addPortalPair([9.5, -0.8, -17.9], [6.2, 1.0, -20.0], [0.7, -0.71], 0xffb703, 0x00f5d4);

      b.addMovingGate(9.5, 1.0, -23.0, 2.7, 3.1, 1.25);
      b.addStar(9.5, 2.05, -16.4);
    },
  },

  {
    id: 3,
    name: 'Gravity Gauntlet',
    par: 6,
    scaleLabel: '1.10x',
    tee: [0, 0.84, 15.4],
    hole: [0, 1.65, -28.5],
    overview: { pos: [18, 27, 16], look: [0.8, 0.5, -7.0] },
    menuOrbit: { target: [0.5, 0.7, -7.5], radius: 29, height: 13.5 },
    lights: [
      { pos: [0, 3.2, 15.2], color: 0xffb24a, intensity: 7.0, distance: 14 },
      { pos: [0, 2.6, -2.0], color: 0x62f5ff, intensity: 11.0, distance: 15 },
      { pos: [4.5, 1.0, -3.5], color: 0xff3ec9, intensity: 11.0, distance: 16 },
      { pos: [0, 3.0, -11.0], color: 0x00f0ff, intensity: 10.0, distance: 14 },
    ],
    build(b) {
      // Zone 1: 1.10x Wider Tee Fairway raised to y = 0.65 so lower basin walls never protrude
      const Y1 = 0.65;
      b.addFloor(-3.2, 3.2, 4.4, 17.6, Y1, true);
      b.addTeeMat(0, Y1 + 0.008, 15.4);
      b.addWall(-3.0, 17.4, 3.0, 17.4, Y1, 0.72);
      b.addWall(-3.0, 17.4, -3.0, 4.4, Y1, 0.72);
      b.addWall(3.0, 17.4, 3.0, 4.4, Y1, 0.72);
      b.addWall(-3.0, 4.4, -2.2, 4.4, Y1, 0.72);
      b.addWall(2.2, 4.4, 3.0, 4.4, Y1, 0.72);
      b.addLanternPost(-3.0, Y1 + 0.72, 17.4, 0xffaa44);
      b.addLanternPost(3.0, Y1 + 0.72, 17.4, 0xffaa44);

      b.addWindmill(0, Y1, 10.8, 1.45);
      b.addStar(0, Y1 + 0.52, 7.2);

      // Zone 2A: Crosswind Sky Bridge at y = 0.65 (Open Sides over Rescue Basin!)
      b.addFloor(-2.35, 2.35, -8.8, 4.4, Y1, true);
      b.addWall(-2.2, 4.4, -2.2, 2.5, Y1, 0.68);
      b.addWall(2.2, 4.4, 2.2, 2.5, Y1, 0.68);
      b.addWall(-2.2, -6.6, -2.2, -8.8, Y1, 0.68);
      b.addWall(2.2, -6.6, 2.2, -8.8, Y1, 0.68);

      b.addWindZone(-2.35, 2.35, -6.6, 2.4, Y1 - 0.3, Y1 + 0.9, 9.2, 0);

      // Zone 2B: Lower Pinball Catch Basin under Crosswind Bridge (y = -1.3)
      b.addFloor(-6.4, 9.2, -10.2, 3.2, -1.3, false);
      b.addWall(-6.2, 3.0, 9.0, 3.0, -1.3, 1.25); // top at -0.05, well below Y1 (0.65)
      b.addWall(-6.2, 3.0, -6.2, -10.0, -1.3, 1.55);
      b.addWall(9.0, 3.0, 9.0, -10.0, -1.3, 1.55);
      b.addWall(-6.2, -10.0, 9.0, -10.0, -1.3, 1.25);

      b.addBumper(4.5, -1.3, -1.0, 0xff38b8);
      b.addBumper(6.8, -1.3, -4.0, 0x00eaff);
      b.addBumper(3.8, -1.3, -6.5, 0xff8c38);
      b.addBumper(-4.2, -1.3, -4.5, 0xff38b8);
      b.addStar(5.8, -0.8, -4.2);

      // Rescue Portals back onto Bridge past Crosswind
      b.addPortalPair([6.8, -1.3, -8.2], [0, Y1, -7.8], [0, -1], 0xff42c2, 0x00f6ff);
      b.addPortalPair([-4.2, -1.3, -8.2], [0, Y1, -7.8], [0, -1], 0xffb703, 0x00f6ff);

      // Zone 3A: Tailwind Boost Ramp
      const Y2 = 1.65;
      const ramp = b.addRamp(-2.6, 2.6, -8.8, Y1, -13.2, 1.9);
      b.addWall(-2.4, -8.8, -2.4, -13.2, Y1, 1.85);
      b.addWall(2.4, -8.8, 2.4, -13.2, Y1, 1.85);
      b.addBoostPad(0, -11.0, -8.8, Y1, -13.2, 1.9, 2.4, 2.2, ramp.angle, 14.6);
      b.addWindZone(-2.4, 2.4, -13.0, -8.8, Y1 - 0.2, 2.4, 0, -7.0);
      b.addStar(0, 2.75, -14.4);

      // Lower Catch Deck under gap
      b.addFloor(-3.4, 3.4, -17.4, -12.6, -0.05, false);
      b.addWall(-3.2, -12.6, 3.2, -12.6, -0.05, 1.15);
      b.addWall(-3.2, -12.6, -3.2, -17.2, -0.05, 1.45);
      b.addWall(3.2, -12.6, 3.2, -17.2, -0.05, 1.45);
      b.addWall(-3.2, -17.2, 3.2, -17.2, -0.05, 1.45);

      // Zone 3B: 1.10x Boss Green
      b.addCupGreen(-6.6, 6.6, -31.8, -15.6, 0, Y2, -28.5);
      const H = 0.78;
      b.addWall(-6.4, -15.6, -2.6, -15.6, Y2, H);
      b.addWall(2.6, -15.6, 6.4, -15.6, Y2, H);
      b.addWall(-6.4, -15.6, -6.4, -29.2, Y2, H);
      b.addWall(-6.4, -29.2, -4.0, -31.6, Y2, H);
      b.addWall(-4.0, -31.6, 4.0, -31.6, Y2, H);
      b.addWall(4.0, -31.6, 6.4, -29.2, Y2, H);
      b.addWall(6.4, -29.2, 6.4, -15.6, Y2, H);

      b.addLanternPost(-6.4, Y2 + H, -15.6, 0xffe066);
      b.addLanternPost(6.4, Y2 + H, -15.6, 0xffe066);
      b.addLanternPost(-6.4, Y2 + H, -31.4, 0xffe066);
      b.addLanternPost(6.4, Y2 + H, -31.4, 0xffe066);

      b.addPortalPair([0, -0.05, -16.1], [-4.2, Y2, -18.5], [0.45, -0.89], 0x00f5d4, 0xff42c2);

      // Crosswind + Moving Sweeper + Guard Bumpers on Boss Green
      b.addWindZone(-6.2, 6.2, -25.8, -22.2, Y2 - 0.3, Y2 + 0.8, -5.8, 0);
      b.addMovingGate(0, Y2, -20.2, 2.8, 3.6, 1.2);
      b.addBumper(-3.2, Y2, -26.8, 0x00f5d4);
      b.addBumper(3.2, Y2, -26.8, 0x00f5d4);
    },
  },

  {
    id: 4,
    name: 'Pendulum Carousel',
    par: 6,
    scaleLabel: '1.15x',
    tee: [0, 0.19, 18.2],
    hole: [0, 0.9, -30.0],
    overview: { pos: [18, 27, 17], look: [-1.5, 0, -6.5] },
    menuOrbit: { target: [-1.0, 0.3, -6.5], radius: 31, height: 13.5 },
    lights: [
      { pos: [0, 2.6, 18.0], color: 0xffb24a, intensity: 7.0, distance: 14 },
      { pos: [0, 2.5, 1.5], color: 0xffd84d, intensity: 11.0, distance: 16 },
      { pos: [-8.5, 1.6, 1.5], color: 0xff42c2, intensity: 11.0, distance: 14 },
      { pos: [0, 2.4, -12.0], color: 0x00f0ff, intensity: 10.0, distance: 14 },
    ],
    build(b) {
      // Zone 1: Tee & Tailwind Chute
      b.addFloor(-3.1, 3.1, 6.6, 20.5, 0.0, true);
      b.addTeeMat(0, 0.008, 18.2);
      b.addWall(-2.9, 20.3, 2.9, 20.3, 0.0, 0.72);
      b.addWall(-2.9, 20.3, -2.9, 6.6, 0.0, 0.72);
      b.addWall(2.9, 20.3, 2.9, 6.6, 0.0, 0.72);
      b.addLanternPost(-2.9, 0.72, 20.3, 0xffaa44);
      b.addLanternPost(2.9, 0.72, 20.3, 0xffaa44);

      b.addWindZone(-2.8, 2.8, 8.8, 14.8, -0.2, 0.9, 0, -7.2);

      // Zone 2: Giant Spinning Carousel Turntable (center 0, 0, 1.5; radius 5.4)
      b.addCarousel(0, 0.0, 1.5, 5.4, 0.65, [
        { r: 2.5, angle: 0, color: 0xff38b8 },
        { r: 2.5, angle: Math.PI * 0.5, color: 0x00eaff },
        { r: 2.5, angle: Math.PI, color: 0xff8c38 },
        { r: 2.5, angle: Math.PI * 1.5, color: 0x00f5d4 },
      ]);
      b.addStar(0, 0.55, 1.5);

      // Curved stationary walls framing Carousel while keeping +Z entry, -Z exit, and -X alcove open
      b.addCarouselGuardRing(0, 0.0, 1.5, 5.58, 24, [
        { center: Math.PI * 0.5, halfGap: 0.52 }, // +Z entry
        { center: -Math.PI * 0.5, halfGap: 0.48 }, // -Z exit
        { center: Math.PI, halfGap: 0.46 }, // -X portal alcove
      ]);

      // Zone 3B: Left Pinball Portal Alcove (-X)
      b.addFloor(-11.8, -4.8, -1.2, 4.2, 0.0, true);
      b.addWall(-5.0, -1.0, -11.6, -1.0, 0.0, 0.74);
      b.addWall(-5.0, 4.0, -11.6, 4.0, 0.0, 0.74);
      b.addWall(-11.6, -1.0, -11.6, 4.0, 0.0, 0.74);
      b.addBumper(-7.6, 0.0, 0.4, 0xff38b8);
      b.addBumper(-7.6, 0.0, 2.6, 0x00eaff);
      b.addStar(-9.2, 0.52, 1.5);

      // Zone 3A: Front Exit Windmill & Turbo Jump
      b.addFloor(-2.8, 2.8, -14.0, -3.6, 0.0, true);
      b.addWall(-2.6, -3.6, -2.6, -10.2, 0.0, 0.74);
      b.addWall(2.6, -3.6, 2.6, -10.2, 0.0, 0.74);
      b.addWindmill(0, 0.0, -7.2, 1.35);

      const ramp = b.addRamp(-2.8, 2.8, -10.2, 0.0, -14.0, 1.2);
      b.addWall(-2.6, -10.2, -2.6, -14.0, 0.0, 1.75);
      b.addWall(2.6, -10.2, 2.6, -14.0, 0.0, 1.75);
      b.addBoostPad(0, -12.1, -10.2, 0.0, -14.0, 1.2, 2.3, 2.1, ramp.angle, 14.4);
      b.addStar(0, 1.98, -15.2);

      // Rescue Catch Deck under Jump Gap
      b.addFloor(-3.5, 3.5, -17.8, -13.4, -0.8, false);
      b.addWall(-3.3, -13.4, 3.3, -13.4, -0.8, 1.0);
      b.addWall(-3.3, -13.4, -3.3, -17.6, -0.8, 1.5);
      b.addWall(3.3, -13.4, 3.3, -17.6, -0.8, 1.5);
      b.addWall(-3.3, -17.6, 3.3, -17.6, -0.8, 1.5);

      // Zone 4: Boss Green
      b.addCupGreen(-6.8, 6.8, -33.2, -16.4, 0, 0.9, -30.0);
      const H = 0.78;
      b.addWall(-6.6, -16.4, -2.6, -16.4, 0.9, H);
      b.addWall(2.6, -16.4, 6.6, -16.4, 0.9, H);
      b.addWall(-6.6, -16.4, -6.6, -30.6, 0.9, H);
      b.addWall(-6.6, -30.6, -4.2, -33.0, 0.9, H);
      b.addWall(-4.2, -33.0, 4.2, -33.0, 0.9, H);
      b.addWall(4.2, -33.0, 6.6, -30.6, 0.9, H);
      b.addWall(6.6, -30.6, 6.6, -16.4, 0.9, H);

      b.addLanternPost(-6.6, 0.9 + H, -16.4, 0xffe066);
      b.addLanternPost(6.6, 0.9 + H, -16.4, 0xffe066);
      b.addLanternPost(-6.6, 0.9 + H, -32.8, 0xffe066);
      b.addLanternPost(6.6, 0.9 + H, -32.8, 0xffe066);

      // Portals onto Boss Green (Left Pinball Shortcut + Jump Rescue)
      b.addPortalPair([-10.2, 0.0, 1.5], [-4.5, 0.9, -19.5], [0.45, -0.89], 0xff42c2, 0x00f6ff);
      b.addPortalPair([0, -0.8, -16.7], [4.5, 0.9, -19.5], [-0.45, -0.89], 0xffb703, 0x00f5d4);

      b.addWindZone(-6.4, 6.4, -22.5, -19.5, 0.6, 1.6, 5.2, 0);
      b.addMovingGate(0, 0.9, -24.5, 2.8, 3.8, 1.3);
      b.addBumper(-3.3, 0.9, -27.8, 0xff38b8);
      b.addBumper(3.3, 0.9, -27.8, 0x00eaff);
    },
  },

  {
    id: 5,
    name: 'Cosmic Finale',
    par: 7,
    scaleLabel: '1.21x',
    tee: [0, 0.19, 22.0],
    hole: [0, 2.0, -35.8],
    overview: { pos: [22, 33, 20], look: [0, 0.5, -7.5] },
    menuOrbit: { target: [0, 0.8, -8.0], radius: 36, height: 15.5 },
    lights: [
      { pos: [0, 2.8, 21.8], color: 0xffb24a, intensity: 7.5, distance: 15 },
      { pos: [0, 2.0, 11.4], color: 0xffd84d, intensity: 11.0, distance: 14 },
      { pos: [0, 3.5, 1.2], color: 0x00eaff, intensity: 12.0, distance: 17 },
      { pos: [0, 3.0, -15.0], color: 0xff42c2, intensity: 12.0, distance: 15 },
    ],
    build(b) {
      // Zone 1: Grand Tee, Windmill, Crosswind & Bounce Pad #1
      b.addFloor(-3.8, 3.8, 10.0, 24.5, 0.0, true);
      b.addTeeMat(0, 0.008, 22.0);
      b.addWall(-3.6, 24.3, 3.6, 24.3, 0.0, 0.75);
      b.addWall(-3.6, 24.3, -3.6, 10.2, 0.0, 0.75);
      b.addWall(3.6, 24.3, 3.6, 10.2, 0.0, 0.75);
      b.addLanternPost(-3.6, 0.75, 24.3, 0xffaa44);
      b.addLanternPost(3.6, 0.75, 24.3, 0xffaa44);

      b.addWindmill(0, 0.0, 17.6, 1.45);
      b.addWindZone(-3.5, 3.5, 12.8, 15.8, -0.2, 0.9, 6.2, 0);
      b.addBouncePad(0, 0.0, 11.5, 1.3, 9.8, 0, -9.0);

      // Rescue Catch Deck #1 under Jump 1 + Portal up to Carousel
      b.addFloor(-4.6, 4.6, 4.0, 10.2, -1.2, false);
      b.addWall(-4.4, 10.0, 4.4, 10.0, -1.2, 0.55);
      b.addWall(-4.4, 10.0, -4.4, 4.2, -1.2, 1.5);
      b.addWall(4.4, 10.0, 4.4, 4.2, -1.2, 1.5);
      b.addWall(-4.4, 4.2, 4.4, 4.2, -1.2, 1.5);

      // Zone 2: Elevated Cosmic Carousel (y = 1.1, radius = 5.6)
      b.addFloor(-3.3, 3.3, 4.8, 7.6, 1.1, true); // Entry apron
      b.addFloor(-3.6, 3.6, -7.6, -4.0, 1.1, true); // Exit apron
      b.addCarousel(0, 1.1, 1.2, 5.6, -0.68, [
        { r: 2.7, angle: 0, color: 0xff38b8 },
        { r: 2.7, angle: Math.PI * 0.5, color: 0x00eaff },
        { r: 2.7, angle: Math.PI, color: 0xff8c38 },
        { r: 2.7, angle: Math.PI * 1.5, color: 0x00f5d4 },
      ]);
      b.addCarouselGuardRing(0, 1.1, 1.2, 5.78, 26, [
        { center: Math.PI * 0.5, halfGap: 0.54 },
        { center: -Math.PI * 0.5, halfGap: 0.54 },
      ]);
      // Side walls on entry & exit aprons
      b.addWall(-3.1, 7.4, -3.1, 5.4, 1.1, 0.72);
      b.addWall(3.1, 7.4, 3.1, 5.4, 1.1, 0.72);
      b.addWall(-3.1, 7.4, 3.1, 7.4, 1.1, 0.72);
      b.addStar(0, 1.65, 1.2);

      // Portal Pair A: Rescue Deck #1 -> Carousel Entry Apron
      b.addPortalPair([0, -1.2, 5.6], [0, 1.1, 6.2], [0, -1], 0x00f6ff, 0xffd84d);

      // Zone 3: Pinball Bridge & Bounce Pad #2
      b.addFloor(-4.0, 4.0, -16.8, -7.6, 1.1, true);
      b.addWall(-3.8, -4.0, -3.8, -16.6, 1.1, 0.75);
      b.addWall(3.8, -4.0, 3.8, -16.6, 1.1, 0.75);
      b.addBumper(-1.8, 1.1, -8.5, 0xff38b8);
      b.addBumper(1.9, 1.1, -10.5, 0x00eaff);
      b.addBumper(-1.6, 1.1, -12.6, 0xff8c38);
      b.addStar(2.2, 1.6, -12.6);

      b.addBouncePad(0, 1.1, -15.0, 1.3, 9.6, 0, -7.8);
      b.addStar(0, 4.05, -19.3);

      // Rescue Catch Deck #2 under Jump 2 + Portal B onto Final Green
      b.addFloor(-4.6, 4.6, -22.5, -16.2, -0.5, false);
      b.addWall(-4.4, -16.2, 4.4, -16.2, -0.5, 1.5);
      b.addWall(-4.4, -16.2, -4.4, -22.3, -0.5, 1.5);
      b.addWall(4.4, -16.2, 4.4, -22.3, -0.5, 1.5);
      b.addWall(-4.4, -22.3, 4.4, -22.3, -0.5, 1.5);

      // Zone 4: Grand Cosmic Final Green (1.21x Massive Arena, y = 2.0)
      b.addCupGreen(-7.8, 7.8, -39.6, -21.0, 0, 2.0, -35.8);
      const H = 0.82;
      b.addWall(-7.6, -21.0, -3.2, -21.0, 2.0, H);
      b.addWall(3.2, -21.0, 7.6, -21.0, 2.0, H);
      b.addWall(-7.6, -21.0, -7.6, -36.8, 2.0, H);
      b.addWall(-7.6, -36.8, -4.8, -39.4, 2.0, H);
      b.addWall(-4.8, -39.4, 4.8, -39.4, 2.0, H);
      b.addWall(4.8, -39.4, 7.6, -36.8, 2.0, H);
      b.addWall(7.6, -36.8, 7.6, -21.0, 2.0, H);

      b.addLanternPost(-7.6, 2.0 + H, -21.0, 0xffe066);
      b.addLanternPost(7.6, 2.0 + H, -21.0, 0xffe066);
      b.addLanternPost(-7.6, 2.0 + H, -39.2, 0xffe066);
      b.addLanternPost(7.6, 2.0 + H, -39.2, 0xffe066);

      b.addPortalPair([0, -0.5, -20.8], [-5.2, 2.0, -23.5], [0.42, -0.91], 0xff42c2, 0x00f5d4);

      b.addWindZone(-7.4, 7.4, -29.2, -26.4, 1.7, 2.8, -5.6, 0);
      b.addMovingGate(0, 2.0, -27.5, 3.0, 4.4, 1.2, 0);
      b.addMovingGate(0, 2.0, -31.8, 3.0, 4.4, 1.35, Math.PI);
      b.addBumper(-3.6, 2.0, -34.2, 0xff38b8);
      b.addBumper(3.6, 2.0, -34.2, 0x00eaff);
    },
  },
];
