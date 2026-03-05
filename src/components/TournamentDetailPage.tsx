import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { generateFirstRound, getRound, getStandings, getTournament } from "../api/tournaments";
import { PairingsTable } from "../components/PairingsTable";
import { StandingsTable } from "../components/StandingsTable";

export function TournamentDetailPage() {
  const { id } = useParams();
  const tournamentId = id!;

  const qc = useQueryClient();

  const t = useQuery({ queryKey: ["tournament", tournamentId], queryFn: () => getTournament(tournamentId) });
  const standings = useQuery({ queryKey: ["standings", tournamentId], queryFn: () => getStandings(tournamentId) });

  const gen = useMutation({
    mutationFn: () => generateFirstRound(tournamentId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["round", tournamentId, 1] });
      await qc.invalidateQueries({ queryKey: ["standings", tournamentId] });
    }
  });

  const round1 = useQuery({
    queryKey: ["round", tournamentId, 1],
    queryFn: () => getRound(tournamentId, 1),
    retry: false,
  });

  if (t.isLoading) return <div>Loading...</div>;
  if (t.isError) return <div>Error loading tournament</div>;

  return (
    <div style={{ padding: 16 }}>
      <h2>{t.data!.name}</h2>
      <div>Start: {new Date(t.data!.startDate).toLocaleDateString()}</div>
      <div>Total rounds: {t.data!.totalRounds}</div>

      <div style={{ marginTop: 16 }}>
        <h3>Enrolled Players</h3>
        <ul>
          {t.data!.players.map(p => (
            <li key={p.playerId}>{p.playerId} (rating snapshot: {p.ratingSnapshot ?? "-"})</li>
          ))}
        </ul>
      </div>

      <div style={{ marginTop: 16 }}>
        <button onClick={() => gen.mutate()} disabled={gen.isPending}>
          Generate First Round
        </button>
        {gen.isError && <div style={{ marginTop: 8 }}>Error generating round (maybe already generated)</div>}
      </div>

      <div style={{ marginTop: 16 }}>
        {round1.data ? (
          <PairingsTable tournamentId={tournamentId} roundNumber={1} round={round1.data} />
        ) : (
          <div>Round 1 not generated yet.</div>
        )}
      </div>

      <div style={{ marginTop: 16 }}>
        {standings.data ? <StandingsTable standings={standings.data} /> : <div>Loading standings...</div>}
      </div>
    </div>
  );
}