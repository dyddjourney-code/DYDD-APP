// One source-image coordinate plane. Hiking and water adventures never share geometry.
// Spiritual Gifts / DesignPD positions and route geometry exchanged December 3, 2026.
// Vivid review palette; water and hiking trails retain independent geometry.
export const mapTerrain = { width: 1672, height: 941, image: "/brand/adventure/realistic-ranger-traced-connectors-20261202.webp" };
export const positions: Record<string, [number, number]> = {
 "start-here": [92,92.4], "base-camp": [80.2,49.7], "ranger-station": [83.2,43.3],
 "trailheads": [60.6,54.5], "fireside": [86.9,54.5], "camp-circles": [52.2,79],
 "waypoints": [16.8,49.1], "dydd-journey": [30.4,6.4], "spiritual-gifts": [70.6,64], "expedition": [44,3.8],
 "fruitlife-360": [87.4,37.8], "designpd": [21.6,39.1], "designid": [57.8,43.9], "field-kit": [74.2,51.3]
};
// River centerline is reviewed independently against the actual native image.
export const riverAdventure = "M74 13 L72 13.7 L69.5 14.6 L68.5 15.6 L68.1 16.6 L68.7 17.6 L69.7 18.5 L69.8 19.5 M65.7 21.3 L63.5 22.4 L62.5 23.8 L62.7 25 L63.8 26.6 L65.5 27.8 L66.1 29 L65.2 30.5 L64.8 32 L65.4 33.7 L66.4 35.1 L66.3 36.2 L65 37.4 L63 38.7 L62 40 L61.3 42 L59.5 43.4 L57.5 44.4 L55.3 45.4 L53.6 46.8 L53.2 48.3 L54 49.6 M55.7 55.3 L56.1 56.7 L55.4 58 L54.6 59.1 L55 60.4 L53.7 61.8 L52.8 63 L51.4 64 L49.6 65.3 L47.2 66.9 L44.5 68 L42 69.2 L40 70.3 L39.4 71.7 L40.1 73.4 L39.2 75 L37.2 76.1 L35.5 77.1 L33.7 78.1 L31.8 79.4 L30 80.9 L28.7 82.4 L27.1 83.9 L25.7 85.1 L24.5 86.3 L23.5 87.5 L22.2 89";
// Only exposed trail is drawn. M breaks deliberately hide guidance behind foliage,
// buildings and bridge rails; they are not invented shortcuts over the source art.
// The shared approach ends at the hilltop fork. Each branch has its own stop.
const stationToJunction = "M80.8 49.2 L80.1 51 L79.1 52.2 L77.9 53 L76.4 53.8 L75.1 54.3 M73.4 54.6 L71.8 54.7 L70.2 54.4 M68.5 54.1 L66.8 54 L65 54.3 L62.8 54.2 L60.6 53.8 L59.8 53.3 L58.5 52.5 L57 52 L55.3 51.5 L53.5 50.7 L51.6 49.8 L50 49 L49.2 48.1 L48.7 46.7 L48.4 45.2 L48 44.1 L47.1 43.3 L46.2 42.9 L44.4 42.5 L42.8 42.1 L41.2 41.2 L40 40 L38.4 39.4 L36.9 38.7 L35.4 37.9 L34.6 37 L34 36 L33.1 34.7 L32.2 33.4 L31.3 32.7 L30.5 32.5 L29.3 32.5";
// Traced at native resolution against the painted switchbacks. The northward
// ascent first follows the long western/back-corner footpath around the mountain.
const junctionToPeak = "M29.3 32.5 L28.3 32 L26.8 31.6 L25.4 31.3 L24 31 L22.8 30.7 L22.1 30.2 L22 29.7 L22.5 29.2 L23.2 28.7 L24 28 L24.6 27.3 L24.8 26.7 L24.3 26 L23 25.5 L21.3 24.9 L19.5 24.3 L17.8 23.8 L16.5 23.3 L15.8 22.9 L15.5 22.3 L15.9 21.7 L16.7 21.2 L17.8 20.8 L19.2 20.4 L20.7 20 L21.6 19.6 L22.1 19.1 L22 18.7 L21.3 18.3 L20.7 17.9 L20.6 17.6 L21 17.2 L22.1 16.9 L23.3 16.5 L24.3 16 L25.2 15.3 L26 15 L26.8 14.7 L27.1 14.2 L26.9 13.7 L26.6 13.3 L27 12.8 L27.6 12.4 L28.1 11.8 L28.7 11.2 C29 10.5 28.1 10.2 28.2 9.6 C28.4 9 29.7 8.6 29.5 8 C29.3 7.4 29.5 6.9 30.4 6.4";
// Four alternating bends descend the left slope; none cut across the rocks.
const junctionToWaypoints = "C28.3 33.2 27.5 34.5 26.6 35.3 C25.6 36.3 24.3 36.5 23.1 36.8 C21.7 37.2 21.5 37.8 22.6 38.7 C23.8 39.4 24 40.1 22.9 40.8 C21.6 41.5 20.3 41.8 18.9 42.4 C17.5 43 17.2 43.6 17.8 44.3 C18.5 45.2 20.3 45.8 21.3 46.2 C22.7 46.9 22.7 47.6 21.8 48.3 C20.7 49.2 18.8 50 17.3 50.9 C16.4 51.5 16.1 52 16.8 52.5";
export const trails = [
 { id: "dydd-journey", color: "#27f34f", hot: "#27f34f", kind: "hike", d: stationToJunction + " " + junctionToPeak },
 { id: "spiritual-gifts", color: "#1585ff", hot: "#1585ff", kind: "hike", d: "M80.8 49.2 L80.1 51 L79.1 52.2 L77.9 53 L76.4 53.8 L75.1 54.3 M73.5 55.5 L73 57.7 M72.1 60.2 L71.2 62 M70 64.5 L69 66.4 L67.8 68.4 M67.1 69.3 L66.5 70.8 L66.2 72.3 L65.4 73.7 M64.8 75 L64 76.5 L62.6 78 L60.7 79.2 L58.8 80 C57.1 80.5 55.3 80.5 54.3 80.2 C53.2 80 52.3 80.3 51.3 80.1 C50.1 79.8 49.2 79 48.6 78" },
 { id: "fruitlife-360", color: "#ff2929", hot: "#ff2929", kind: "hike", d: "M80.8 49.2 C82.3 49.5 83.8 49.4 85.4 49.2 C87.2 49 89.7 48.2 91.2 47.2 M90.05 46.7 C90.4 45.7 90.1 45 89.8 44.3 C89.4 43.3 89.1 42.5 88.8 41.8 C88.4 40.9 88.1 40.4 88 39.7 C87.9 39.3 87.7 39.2 87.9 38.8 C88.4 38.2 89.1 37.4 89.6 36.7 C90.1 35.9 90.3 35.1 90.1 34.3 C90 33.5 89.9 33 89.7 32.5 M89.1 28.8 C88.5 28.6 87.9 28.9 87.4 29.5 C86.9 30.1 86.5 30.9 86.1 31.4 C85.9 31.7 85.6 32 85.4 32.4" },
 { id: "designpd", color: "#ff6900", hot: "#ff6900", kind: "hike", d: stationToJunction + " " + junctionToWaypoints },
 { id: "designid", color: "#b62aff", hot: "#b62aff", kind: "water", d: riverAdventure }
];
// Short whitecap glints are each registered to clear open water, not a scene filter.
export const riverWaterPools = [
 "65.5,28.5 66,28.7 66,29.2 65.3,30.1 64.9,30.3 65,29.6",
 "54.8,45.8 55.4,45.6 56.8,45.1 57.2,45.3 56,46.1 54.8,46.8 54,47.3 53.8,47",
 "40,70.1 41.9,69.2 44.4,68.2 46.1,67.6 46.3,68 44.5,68.8 42.2,69.7 40.2,70.8",
 "22.1,88.9 23.6,87.1 25,85.8 25.4,85.8 24.5,87.1 22.8,89.4"
];
export const riverFlow = [
 "M65.8 28.9 L65.5 29.4 L65.1 30",
 "M56.8 45.4 L55.7 45.9 L54.8 46.3 L54.2 47",
 "M45.9 67.9 L44.3 68.5 L42.2 69.5 L40.4 70.4",
 "M25 86.1 L24.4 86.7 L23.6 87.8 L22.6 89"
];
export const routeNotes: Record<string, string> = {
 "dydd-journey": "Leave Base Camp, cross the timber footbridge and follow the long winding northwest trail around the back of the mountain, then take the switchbacks toward the summit. Stop at the summit and return along the same trail.",
 "spiritual-gifts": "Leave Base Camp past the emblem and turn sharply back-left onto the dirt trail. Guidance disappears behind the jungle, resumes around the edge of Camp Circles, then heads toward the water and stops at the trees.",
 "fruitlife-360": "Leave Base Camp to the right and head north above Ranger Station along the treeline and cliff, on this side of the river. Guidance passes behind the first trees, then weaves a short way down the left-hand slope on the other side. Return along the same approach.",
 "designpd": "Leave Base Camp, cross the timber footbridge, then take the left branch at the hilltop junction toward Waypoints. Stop at Waypoints; return along the same trail.",
 "designid": "A water adventure follows the actual turquoise river channel, winding through the valley and below the timber footbridge to the foreground pools. Purple guidance and whitecaps stay on water."
};
