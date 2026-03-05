import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RoundView, setResult } from "../api/tournaments";

const results = ["WhiteWin", "BlackWin", "Draw"] as const;

export function PairingsTable(props: { tournamentId: string; roundNumber: number; round: RoundView }) {
  const qc = useQueryClient();

  const mut = useMutation({
    mutationFn: setResult,
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["round", props.tournamentId, props.roundNumber] });
      await qc.invalidateQueries({ queryKey: ["standings", props.tournamentId] });
    },
  });

  return (
    <div>
      <h3>Round {props.round.number} Pairings</h3>
      <table cellPadding={8} border={1}>
        <thead>
          <tr>
            <th>Table</th>
            <th>White</th>
            <th>Black</th>
            <th>Result</th>
            <th>Set</th>
          </tr>
        </thead>
        <tbody>
          {props.round.pairings.map((p, idx) => (
            <tr key={p.id}>
              <td>{idx + 1}</td>
              <td>{p.whitePlayerId}</td>
              <td>{p.blackPlayerId ?? "BYE"}</td>
              <td>{p.result}</td>
              <td>
                {p.blackPlayerId ? (
                  <select
                    disabled={mut.isPending}
                    defaultValue=""
                    onChange={(e) => {
                      const r = e.target.value;
                      if (!r) return;
                      mut.mutate({ tournamentId: props.tournamentId, roundNumber: props.roundNumber, pairingId: p.id, result: r });
                      e.currentTarget.value = "";
                    }}
                  >
                    <option value="">Set...</option>
                    {results.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                ) : (
                  <span>Auto BYE</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {mut.isError && <div style={{ marginTop: 8 }}>Error setting result</div>}
    </div>
  );
}