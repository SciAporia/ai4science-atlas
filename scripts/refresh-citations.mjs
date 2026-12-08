import { readFile, rename, writeFile } from 'node:fs/promises';

const file = new URL('../data/citations.json', import.meta.url);
const snapshot = JSON.parse(await readFile(file, 'utf8'));
const entries = Object.entries(snapshot.records);
const workUrl = id => 'https://openalex.org/' + id;

for (let offset = 0; offset < entries.length; offset += 100) {
  const batch = entries.slice(offset, offset + 100);
  const endpoint = new URL('https://api.openalex.org/works');
  endpoint.searchParams.set('filter', 'ids.openalex:' + batch.map(([, record]) => record.work).join('|'));
  endpoint.searchParams.set('per_page', '100');
  endpoint.searchParams.set('select', 'id,cited_by_count');

  const response = await fetch(endpoint);
  if (!response.ok) throw new Error('OpenAlex returned HTTP ' + response.status);
  const { results, meta } = await response.json();
  const counts = new Map(results.map(work => [work.id, work.cited_by_count]));
  const merges = new Map((meta.merged_ids ?? []).map(merge => [merge.id, merge.merge_into_id]));

  for (const [paper, record] of batch) {
    const source = workUrl(record.work);
    const current = merges.get(source) ?? source;
    const count = counts.get(current);
    if (!Number.isInteger(count) || count < 0) throw new Error('Check the OpenAlex record for ' + paper + ': ' + current);
    record.work = current.split('/').at(-1);
    record.count = count;
  }
}

snapshot.asOf = new Date().toISOString().slice(0, 10);
const temp = new URL(file.href + '.' + process.pid + '.tmp');
await writeFile(temp, JSON.stringify(snapshot, null, 2) + '\n');
await rename(temp, file);
console.log('Updated ' + entries.length + ' OpenAlex records for ' + snapshot.asOf);
