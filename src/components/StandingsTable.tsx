import { StandingViewItem } from "../api/tournaments";

export function StandingsTable(props: { standings: StandingViewItem[] }) {
  return (
    <div style={{ marginTop: 16 }}>
      <h3>Standings</h3>
      <table cellPadding={8} border={1}>
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Points</th>
            <th>TieBreak (Rating)</th>
            <th>Buchholz </th>
            <th>Cut1</th>
          </tr>
        </thead>
        <tbody>
          {props.standings.map((s, idx) => (
            <tr key={s.playerId}>
              <td>{idx + 1}</td>
              <td>{s.name}</td>
              <td>{s.points}</td>
              <td>{s.ratingTieBreak ?? "-"}</td>
              <td>{s.ratingTieBreak ?? "-"}</td>
              <td>{s.ratingTieBreak ?? "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}