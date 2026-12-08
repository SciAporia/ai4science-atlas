// Distances use the same control points as the finished sculpture in both renderers.
export const growthDuration = 5400;
const bloomLength = .95;

function follow(points, start, reverse = false) {
  const stops = new Array(points.length);
  let distance = start;
  for (let i = 0; i < points.length; i++) {
    const j = reverse ? points.length - 1 - i : i;
    if (i) {
      const a = points[j], b = points[j + (reverse ? 1 : -1)];
      distance += Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    }
    stops[j] = distance;
  }
  return { start, end: distance, stops };
}

// The main stems rise monotonically. Their branches attach at a known elevation.
function arrivalAt(stem, timing, y) {
  for (let i = 1; i < stem.length; i++) {
    if (y <= stem[i].y) {
      const fraction = Math.max(0, (y - stem[i-1].y) / (stem[i].y - stem[i-1].y));
      return timing.stops[i-1] + fraction * (timing.stops[i] - timing.stops[i-1]);
    }
  }
  return timing.end;
}

export function makeGrowthPlan(layout) {
  const paths = new Map();
  let extent = 0;
  function add(points, timing) {
    paths.set(points, timing);
    extent = Math.max(extent, timing.end);
  }
  for (const branch of layout.branches) {
    const stem = branch.pathPoints;
    const timing = follow(stem, 0);
    add(stem, timing);
    for (const fiber of branch.fibers) add(fiber, timing);
    for (const root of branch.roots) {
      add(root, follow(root, arrivalAt(stem, timing, root.at(-1).y), true));
    }
    for (const limb of branch.limbPaths) {
      add(limb.points, follow(limb.points, arrivalAt(stem, timing, limb.points[0].y)));
    }
    for (const entry of branch.entries) {
      const twig = follow(entry.twigPoints, arrivalAt(stem, timing, entry.attachPoint.y));
      add(entry.twigPoints, twig);
      extent = Math.max(extent, twig.end + bloomLength);
    }
  }
  return { paths, extent };
}

export function nodeBloom(front, arrival) {
  const t = Math.min(1, Math.max(0, (front - arrival) / bloomLength));
  return t * t * (3 - 2*t);
}
