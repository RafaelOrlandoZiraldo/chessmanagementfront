import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { listTournaments } from "../api/tournaments";
import { http } from "../api/http";
import { useState } from "react";

async function createTournament(input: { name: string; startDate: string; totalRounds: number }) {
  const { data } = await http.post<string>("/tournaments", input);
  return data;
}

export function TournamentsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["tournaments"], queryFn: listTournaments });

  const [name, setName] = useState("");
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [totalRounds, setTotalRounds] = useState(5);

  const mut = useMutation({
    mutationFn: createTournament,
    onSuccess: async () => {
      setName("");
      await qc.invalidateQueries({ queryKey: ["tournaments"] });
    },
  });

  return (
    <div style={{ padding: 16 }}>
      <h2>Tournaments</h2>

      <div style={{ border: "1px solid #ccc", padding: 12, marginBottom: 16 }}>
        <h3>Create Tournament</h3>
        <div>
          <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <input
            type="number"
            min={1}
            value={totalRounds}
            onChange={(e) => setTotalRounds(Number(e.target.value))}
          />
        </div>
        <button
          disabled={mut.isPending || !name.trim()}
          onClick={() => mut.mutate({ name, startDate, totalRounds })}
        >
          Create
        </button>
        {mut.isError && <div style={{ marginTop: 8 }}>Error creating tournament</div>}
      </div>

      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <ul>
          {data!.map((t) => (
            <li key={t.id}>
              <Link to={`/tournaments/${t.id}`}>{t.name}</Link> — {new Date(t.startDate).toLocaleDateString()} — rounds:{" "}
              {t.totalRounds}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}