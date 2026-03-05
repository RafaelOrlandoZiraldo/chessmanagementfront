import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { enrollPlayer, generateFirstRound,generateNextRound, previewNextRound,getRound, getStandings, getTournament } from "../api/tournaments";
import { PairingsTable } from "../components/PairingsTable";
import { StandingsTable } from "../components/StandingsTable";
import { createPlayer, listPlayers, PlayerListItem } from "../api/players";
import { useMemo, useState } from "react";

export function TournamentDetailPage() {
  const { id } = useParams();
  const tournamentId = id!;
  const qc = useQueryClient();

  const t = useQuery({ queryKey: ["tournament", tournamentId], queryFn: () => getTournament(tournamentId) });
  const standings = useQuery({ queryKey: ["standings", tournamentId], queryFn: () => getStandings(tournamentId) });
  const players = useQuery({ queryKey: ["players"], queryFn: listPlayers });
  const preview = useQuery({
    queryKey: ["preview", tournamentId],
    queryFn: () => previewNextRound(tournamentId),
    enabled: false,
  });
  const round1 = useQuery({
    queryKey: ["round", tournamentId, 1],
    queryFn: () => getRound(tournamentId, 1),
    retry: false,
  });

  const gen = useMutation({
    mutationFn: () => generateFirstRound(tournamentId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["round", tournamentId, 1] });
      await qc.invalidateQueries({ queryKey: ["standings", tournamentId] });
    },
  });
const [roundNumber, setRoundNumber] = useState(1);

  const genNext = useMutation({
    mutationFn: () => generateNextRound(tournamentId),
    onSuccess: async (r: any) => {
      const next = r.number as number;
      setRoundNumber(next);
      await qc.invalidateQueries({ queryKey: ["round", tournamentId, next] });
      await qc.invalidateQueries({ queryKey: ["standings", tournamentId] });
    }
  });

  const round = useQuery({
    queryKey: ["round", tournamentId, roundNumber],
    queryFn: () => getRound(tournamentId, roundNumber),
    retry: false
  });
  const enroll = useMutation({
    mutationFn: (playerId: string) => enrollPlayer(tournamentId, playerId),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["tournament", tournamentId] });
      await qc.invalidateQueries({ queryKey: ["standings", tournamentId] });
    },
  });

  const [newName, setNewName] = useState("");
  const [newRating, setNewRating] = useState<number | "">("");

  const create = useMutation({
    mutationFn: () => createPlayer({ name: newName, rating: newRating === "" ? null : newRating }),
    onSuccess: async () => {
      setNewName("");
      setNewRating("");
      await qc.invalidateQueries({ queryKey: ["players"] });
    },
  });

  const enrolledIds = useMemo(() => new Set(t.data?.players.map(p => p.playerId) ?? []), [t.data]);

  const availablePlayers = useMemo(() => {
    const ps = players.data ?? [];
    return ps.filter(p => !enrolledIds.has(p.id));
  }, [players.data, enrolledIds]);

  if (t.isLoading) return <div>Loading...</div>;
  if (t.isError) return <div>Error loading tournament</div>;

  return (
    <div style={{ padding: 16 }}>
      <h2>{t.data!.name}</h2>
      <div>Start: {new Date(t.data!.startDate).toLocaleDateString()}</div>
      <div>Total rounds: {t.data!.totalRounds}</div>
      <button onClick={() => preview.refetch()} disabled={preview.isFetching}>
        Preview Next Round
      </button>

      {preview.data && (
        <div style={{ border: "1px solid #ccc", padding: 12, marginTop: 12 }}>
          <h3>Preview Round {preview.data.roundNumber}</h3>
          <ul>
            {preview.data.pairings.map((p, idx) => (
              <li key={idx}>
                {p.whiteName} vs {p.isBye ? "BYE" : p.blackName}
              </li>
            ))}
          </ul>
          <button onClick={() => genNext.mutate()} disabled={genNext.isPending}>
            Confirm Generate
          </button>
        </div>
      )}
      <div style={{ display: "flex", gap: 24, marginTop: 16 }}>
        <div style={{ flex: 1 }}>
          <h3>Enrolled Players</h3>
          <ul>
            {t.data!.players.map(p => (
              <li key={p.playerId}>{p.name} (rating snapshot: {p.ratingSnapshot ?? "-"})</li>
            ))}
          </ul>
          <button onClick={() => genNext.mutate()} disabled={genNext.isPending}>
            Generate Next Round
          </button>

          <select value={roundNumber} onChange={(e) => setRoundNumber(Number(e.target.value))}>
            {Array.from({ length: t.data!.totalRounds }, (_, i) => i + 1).map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          <button onClick={() => gen.mutate()} disabled={gen.isPending}>
            Generate First Round
          </button>
          {gen.isError && <div style={{ marginTop: 8 }}>Error generating round (maybe already generated)</div>}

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

        <div style={{ width: 420 }}>
          <h3>Create Player</h3>
          <div>
            <input placeholder="Name" value={newName} onChange={(e) => setNewName(e.target.value)} />
          </div>
          <div>
            <input
              placeholder="Rating"
              type="number"
              value={newRating}
              onChange={(e) => setNewRating(e.target.value === "" ? "" : Number(e.target.value))}
            />
          </div>
          <button disabled={create.isPending || !newName.trim()} onClick={() => create.mutate()}>
            Create Player
          </button>
          {create.isError && <div style={{ marginTop: 8 }}>Error creating player</div>}

          <hr style={{ margin: "16px 0" }} />

          <h3>Enroll Player</h3>
          {players.isLoading ? (
            <div>Loading players...</div>
          ) : (
            <div>
              {availablePlayers.length === 0 ? (
                <div>No available players to enroll</div>
              ) : (
                <ul>
                  {availablePlayers.map((p: PlayerListItem) => (
                    <li key={p.id} style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <span>
                        {p.name} ({p.rating ?? "-"})
                      </span>
                      <button disabled={enroll.isPending} onClick={() => enroll.mutate(p.id)}>
                        Enroll
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {enroll.isError && <div style={{ marginTop: 8 }}>Error enrolling player (maybe already enrolled)</div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}