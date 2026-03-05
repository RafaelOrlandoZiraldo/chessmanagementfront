import { http } from "./http";

export type PlayerListItem = { id: string; name: string; rating: number | null };

export async function listPlayers() {
  const { data } = await http.get<PlayerListItem[]>("/players");
  return data;
}

export async function createPlayer(input: { name: string; rating?: number | null }) {
  const { data } = await http.post<string>("/players", input);
  return data; // returns id
}