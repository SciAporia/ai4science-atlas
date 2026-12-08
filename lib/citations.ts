import snapshot from "../data/citations.json";

type Citation = { count: number; work: string };

export const citationSnapshot = snapshot;
const records: Record<string, Citation> = snapshot.records;
export const citationFor = (paperId: string): Citation | undefined => records[paperId];
export const citationLink = (record: Citation) => "https://openalex.org/" + record.work;
