/** 客户端与服务端共用的社区共识规则（无 fs 依赖） */
export const CONSENSUS_MIN_CONFIRM = 3;
export const CONSENSUS_RATIO = 0.7;

export interface VoteCounts {
  confirm: number;
  doubt: number;
  reject: number;
}

export function reachedConsensus(votes: VoteCounts): boolean {
  const total = votes.confirm + votes.doubt + votes.reject;
  return total > 0 && votes.confirm >= CONSENSUS_MIN_CONFIRM && votes.confirm / total >= CONSENSUS_RATIO;
}
