import { http } from "./http";

export type TournamentListItem = {
  id: string;
  name: string;
  startDate: string;
  totalRounds: number;
};
export type StandingDto = { playerId: string; points: number; ratingTieBreak: number | null };

export async function listTournaments() {
  const { data } = await http.get<TournamentListItem[]>("/tournaments");
  return data;
}
export type RoundPreviewDto = {
  roundNumber: number;
  pairings: { whitePlayerId: string; whiteName: string; blackPlayerId: string | null; blackName: string | null; isBye: boolean }[];
};

export async function previewNextRound(id: string) {
  const { data } = await http.get<RoundPreviewDto>(`/tournaments/${id}/rounds/next/preview`);
  return data;
}
export async function getTournament(id: string) {
  const { data } = await http.get<TournamentResponse>(`/tournaments/${id}`);
  return data;
}

export async function generateFirstRound(id: string) {
  const { data } = await http.post(`/tournaments/${id}/rounds/first`);
  return data;
}
export async function generateNextRound(id: string) {
  const { data } = await http.post(`/tournaments/${id}/rounds/next`);
  return data;
}
export async function getRound(id: string, roundNumber: number) {
  const { data } = await http.get<RoundView>(`/tournaments/${id}/rounds/${roundNumber}`);
  return data;
}

export async function setResult(args: { tournamentId: string; roundNumber: number; pairingId: string; result: string }) {
  await http.post(
    `/tournaments/${args.tournamentId}/rounds/${args.roundNumber}/pairings/${args.pairingId}/result`,
    { result: args.result }
  );
}

export type TournamentResponse = {
  id: string;
  name: string;
  startDate: string;
  totalRounds: number;
  players: { playerId: string; name: string; ratingSnapshot: number | null }[];
};

export type RoundView = {
  id: string;
  number: number;
  pairings: {
    id: string;
    whitePlayerId: string;
    whiteName: string;
    blackPlayerId: string | null;
    blackName: string | null;
    result: string;
  }[];
};

export type StandingViewItem = { playerId: string; name: string; points: number; ratingTieBreak: number | null; buchholz: number,
    buchholzCut1:number };

export async function getStandings(id: string) {
  const { data } = await http.get<StandingViewItem[]>(`/tournaments/${id}/standings`);
  return data;
}

export async function enrollPlayer(tournamentId: string, playerId: string) {
  await http.post(`/tournaments/${tournamentId}/players/${playerId}`);
}