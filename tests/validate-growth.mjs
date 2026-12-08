import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildTreeLayout } from '../public/engine/tree-layout.js';
import { makeGrowthPlan, nodeBloom } from '../public/engine/tree-growth.js';

const papers = JSON.parse(readFileSync('data/nodes.json', 'utf8'));
const domains = [...new Set(papers.map(p => p.domain))].map(id => ({ id }));
const layout = buildTreeLayout(papers, domains);
const { paths, extent } = makeGrowthPlan(layout);

for (const branch of layout.branches) {
  const stem = paths.get(branch.pathPoints);
  assert.equal(stem.start, 0);
  assert(stem.end > stem.start);
  for (const fiber of branch.fibers) assert.equal(paths.get(fiber), stem);
  for (const root of branch.roots) {
    const { stops, start, end } = paths.get(root);
    assert.equal(stops.at(-1), start);
    assert.equal(stops[0], end);
    assert(start < end && end <= extent);
  }
  for (const limb of branch.limbPaths) assert(paths.get(limb.points).end <= extent);
  for (const entry of branch.entries) {
    const twig = paths.get(entry.twigPoints);
    assert(twig.start >= stem.start && twig.start <= stem.end);
    assert(twig.start < twig.end);
    assert.equal(nodeBloom(twig.end, twig.end), 0);
    assert.equal(nodeBloom(extent, twig.end), 1);
  }
}
