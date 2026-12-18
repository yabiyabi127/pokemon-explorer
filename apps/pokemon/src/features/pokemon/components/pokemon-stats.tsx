const statLabels: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Attack",
  "special-defense": "Sp. Defense",
  speed: "Speed"
};

export function PokemonStats({ stats }: { stats: Array<{ name: string; value: number }> }) {
  return (
    <div className="space-y-4">
      {stats.map((stat) => {
        const percentage = Math.min(100, (stat.value / 255) * 100);
        return (
          <div key={stat.name} className="grid grid-cols-[92px_38px_1fr] items-center gap-3">
            <span className="text-xs font-bold text-slate-500">{statLabels[stat.name] ?? stat.name}</span>
            <span className="text-right text-sm font-black tabular-nums text-slate-900">{stat.value}</span>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500" style={{ width: `${percentage}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
