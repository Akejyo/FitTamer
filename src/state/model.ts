export type Pet = {
  id: string;
  name: string;
  emoji: string;
  rarity: string;
  /** Workouts this pet loves — completing one grants bonus XP. */
  enjoys: string[];
  fact: string;
};
export const pets: Pet[] = [
  {
    id: "panda",
    name: "Panda",
    emoji: "🐼",
    rarity: "Common",
    enjoys: ["Planks", "Standing stretch"],
    fact: "Panda does a happy somersault every time you finish a plank, then naps for exactly 4 minutes.",
  },
  {
    id: "fox",
    name: "Ember",
    emoji: "🦊",
    rarity: "Rare",
    enjoys: ["Runs", "Jumping jacks"],
    fact: "Ember's tail glows a little warmer with every step you take together.",
  },
  {
    id: "frog",
    name: "Sprout",
    emoji: "🐸",
    rarity: "Super Rare",
    enjoys: ["Jumping jacks", "Standing stretch"],
    fact: "Sprout once out-jumped a library cart and still talks about it.",
  },
];
/** Extra XP for doing a workout your active pet enjoys. */
export const ENJOY_BONUS = 5;
export const XP_PER_LEVEL = 100;
export function petEnjoys(petId: string, workout: string) {
  return !!pets.find((p) => p.id === petId)?.enjoys.includes(workout);
}
export function petLevel(xp: number) {
  return {
    level: Math.floor(xp / XP_PER_LEVEL) + 1,
    progress: ((xp % XP_PER_LEVEL) / XP_PER_LEVEL) * 100,
    toNext: XP_PER_LEVEL - (xp % XP_PER_LEVEL),
  };
}
export const DEFAULT_AVATAR = "👤";
export const avatarOptions = [
  DEFAULT_AVATAR,
  "🐼",
  "🦊",
  "🐨",
  "🐯",
  "🐸",
  "🐵",
  "🦁",
  "🐧",
  "🦄",
  "🐙",
  "🐲",
];
export type Friend = {
  name: string;
  emoji: string;
  minutes: number;
  activity: string;
};
export const friends: Friend[] = [
  { name: "Ben", emoji: "🐻", minutes: 22, activity: "Walking" },
  { name: "Priya", emoji: "🐱", minutes: 18, activity: "Stretching" },
  { name: "Sam", emoji: "🐰", minutes: 9, activity: "Walking" },
];
export type State = {
  energy: number;
  xp: number;
  mood: "Sleepy" | "Happy" | "Refreshed" | "Hiding";
  unlocked: string[];
  activePet: string;
  eggs: number;
  completed: string[];
  party: {
    name: string;
    logo: string;
    members: string[];
    hatched: boolean;
  } | null;
  goal: number;
  activity: string;
  goalActivity: string;
  weekStart: string;
  weeklyMinutes: Record<string, number>;
  hunt: { started: boolean; step: number; petId: string; invited: string[]; mode: HuntMode };
  minutes: number;
  evolved: boolean;
  partyLevel: number;
  rechargeReroll: string | null;
  questReroll: string | null;
  draft: string[];
  friends: Friend[];
  username: string;
  avatar: string;
  /** XP earned by each pet while it was your active companion. */
  petXp: Record<string, number>;
  /** Hatch date (YYYY-MM-DD) for each unlocked pet. */
  hatchedAt: Record<string, string>;
};
export type HuntMode = "Join hunt" | "Watch & cheer";
export function createInitialState(date = new Date()): State { return {
  energy: 25,
  xp: 120,
  mood: "Sleepy",
  unlocked: ["panda"],
  activePet: "panda",
  eggs: 0,
  completed: [],
  party: null,
  goal: 90,
  activity: "Walking",
  goalActivity: "Walking",
  weekStart: weekStart(date),
  weeklyMinutes: {},
  hunt: { started: false, step: 0, petId: "panda", invited: [], mode: "Join hunt" },
  minutes: 0,
  evolved: false,
  partyLevel: 1,
  rechargeReroll: null,
  questReroll: null,
  draft: [],
  friends,
  username: "User",
  avatar: DEFAULT_AVATAR,
  petXp: { panda: 120 },
  hatchedAt: { panda: localDate(date) },
}; }
export type Action =
  | {
      type: "recharge";
      activity?: string;
      energy: number;
      xp: number;
      minutes: number;
    }
  | {
      type: "mood";
      mood: State["mood"];
    }
  | {
      type: "quest";
      id: string;
      xp: number;
    }
  | {
      type: "claim";
    }
  | {
      type: "select";
      id: string;
    }
  | {
      type: "party";
      name: string;
      logo: string;
      members: string[];
    }
  | {
      type: "members";
      members: string[];
    }
  | {
      type: "addFriend";
      friend: Friend;
    }
  | {
      type: "avatar";
      avatar: string;
    }
  | {
      type: "rename";
      username: string;
    }
  | {
      type: "draft";
      members: string[];
    }
  | {
      type: "leave";
    }
  | {
      type: "hatchParty";
    }
  | {
      type: "goal";
      minutes: number;
      activity: string;
    }
  | {
      type: "move";
      activity?: string;
      minutes: number;
    }
  | {
      type: "evolve";
    }
  | {
      type: "reroll";
      kind: "recharge" | "quest";
      date: string;
    }
  | { type: "reset" }
  | { type: "hydrate"; state: State }
  | { type: "rollWeek"; date?: Date }
  | { type: "huntStart" } | { type: "huntStep" } | { type: "huntEnd" }
  | { type: "huntInvite"; members: string[]; mode: HuntMode };
export function demoReducer(s: State, a: Action): State {
  if (a.type === "hydrate") return a.state;
  if (a.type === "rollWeek") return rollWeek(s, a.date);
  if (a.type === "reset") return createInitialState();
  s = rollWeek(s);

  switch (a.type) {
    case "recharge":
      return {
        ...s,
        energy: Math.min(100, s.energy + a.energy),
        xp: s.xp + a.xp,
        mood: "Refreshed",
        minutes: s.minutes + a.minutes,
        weeklyMinutes: addMinutes(s, a.activity ?? "Walking", a.minutes),
        petXp: addPetXp(s, a.xp),
      };
    case "mood":
      return {
        ...s,
        mood: a.mood,
        energy: a.mood === "Sleepy" ? 25 : s.energy,
      };
    case "quest":
      return s.completed.includes(a.id)
        ? s
        : {
            ...s,
            completed: [...s.completed, a.id],
            xp: s.xp + a.xp,
            eggs: s.eggs + 1,
            minutes: s.minutes + 10,
            weeklyMinutes: addMinutes(s, "Walking", 10),
            mood: "Happy",
            energy: Math.min(100, s.energy + 30),
            petXp: addPetXp(s, a.xp),
          };
    case "claim": {
      const next = pets.find((p) => !s.unlocked.includes(p.id));
      return !s.eggs || !next
        ? s
        : {
            ...s,
            eggs: s.eggs - 1,
            unlocked: [...s.unlocked, next.id],
            hatchedAt: { ...s.hatchedAt, [next.id]: today() },
          };
    }
    case "select":
      return s.unlocked.includes(a.id) ? { ...s, activePet: a.id } : s;
    case "party":
      return {
        ...s,
        party: {
          name: a.name,
          logo: a.logo,
          members: a.members,
          hatched: false,
        },
        evolved: false,
        partyLevel: 1,
      };
    case "members":
      return s.party ? { ...s, party: { ...s.party, members: a.members } } : s;
    case "addFriend":
      return s.friends.some(
        (f) => f.name.toLowerCase() === a.friend.name.toLowerCase(),
      )
        ? s
        : { ...s, friends: [...s.friends, a.friend] };
    case "avatar":
      return { ...s, avatar: a.avatar };
    case "rename":
      return a.username.trim() ? { ...s, username: a.username.trim() } : s;
    case "draft":
      return { ...s, draft: a.members };
    case "leave":
      return { ...s, party: null, evolved: false, partyLevel: 1 };
    case "hatchParty":
      return s.party ? { ...s, party: { ...s.party, hatched: true } } : s;
    case "goal":
      return s.evolved || !isGoalMinutes(a.minutes) || !["Walking", "Stretching"].includes(a.activity)
        ? s : { ...s, goal: a.minutes, goalActivity: a.activity };
    case "move":
      return { ...s, minutes: s.minutes + a.minutes, weeklyMinutes: addMinutes(s, a.activity ?? s.goalActivity, a.minutes) };
    case "evolve":
      return s.evolved || !s.party?.hatched || partyMinutes(s) < s.goal
        ? s
        : {
            ...s,
            evolved: true,
            partyLevel: s.partyLevel + 1,
            xp: s.xp + 100,
            petXp: addPetXp(s, 100),
          };
    case "reroll":
      return {
        ...s,
        [a.kind === "quest" ? "questReroll" : "rechargeReroll"]: a.date,
      };
    case "huntStart":
      return s.hunt.started || s.completed.includes("hunt") ? s : { ...s, mood: "Hiding", hunt: { ...s.hunt, started: true, petId: s.activePet, step: 0 } };
    case "huntStep":
      return !s.hunt.started ? s : { ...s, hunt: { ...s.hunt, step: Math.min(3, s.hunt.step + 1) } };
    case "huntInvite":
      return { ...s, hunt: { ...s.hunt, invited: a.members, mode: a.mode } };
    case "huntEnd":
      return { ...s, mood: "Happy", hunt: { ...s.hunt, started: false, step: 0, invited: [] } };
  }
}
export function today() {
  return new Date().toLocaleDateString("en-CA");
}
export function isGoalMinutes(value: number) {
  return Number.isInteger(value) && value >= 30 && value <= 300;
}
function addPetXp(s: State, xp: number) {
  return { ...s.petXp, [s.activePet]: (s.petXp[s.activePet] ?? 0) + xp };
}
export function partyMinutes(s: State) {
  return (s.weeklyMinutes[s.goalActivity] ?? 0) + s.friends
    .filter(f => s.party?.members.includes(f.name) && f.activity === s.goalActivity)
    .reduce((sum, f) => sum + f.minutes, 0);
}
function addMinutes(s: State, activity: string, minutes: number) {
  return { ...s.weeklyMinutes, [activity]: (s.weeklyMinutes[activity] ?? 0) + minutes };
}
export function localDate(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}
export function weekStart(date = new Date()) {
  const d = new Date(date); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return localDate(d);
}
export function rollWeek(s: State, date = new Date()): State {
  const week = weekStart(date);
  return week === s.weekStart ? s : { ...s, weekStart: week, weeklyMinutes: {}, evolved: false, friends: s.friends.map(f => ({ ...f, minutes: 0 })) };
}
export function weekLabel(start: string) {
  const [y,m,d] = start.split("-").map(Number);
  const from = new Date(y,m-1,d), to = new Date(y,m-1,d+6);
  const format = (v: Date) => v.toLocaleDateString("en-US", {month:"short",day:"numeric"});
  return `${format(from)} – ${format(to)}, ${to.getFullYear()}`;
}
export const STORAGE_KEY = "fittamer-progress-v1";
export function serializeState(state: State) { return JSON.stringify({ version: 1, state }); }
export function restoreState(raw: string | null): State {
  if (raw === null) return createInitialState();
  const data = JSON.parse(raw);
  if (data.version !== 1 || !data.state) throw new Error("Unsupported saved progress");
  const s = data.state as State;
  const finite = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= 0;
  const names = (v: unknown): v is string[] => Array.isArray(v) && v.every(n => typeof n === "string");
  const record = (v: unknown) => !!v && typeof v === "object" && !Array.isArray(v);
  if (![s.energy,s.xp,s.eggs,s.goal,s.minutes,s.partyLevel].every(finite) || s.energy > 100 || s.goal < 30 || s.goal > 300 ||
      !names(s.unlocked) || !s.unlocked.includes("panda") || s.unlocked.some(id => !pets.some(p => p.id === id)) ||
      !s.unlocked.includes(s.activePet) || !names(s.completed) || !names(s.draft) ||
      !["Sleepy","Happy","Refreshed","Hiding"].includes(s.mood) || typeof s.evolved !== "boolean" ||
      typeof s.username !== "string" || typeof s.avatar !== "string" || typeof s.activity !== "string" ||
      !["Walking","Stretching"].includes(s.goalActivity) || !/^\d{4}-\d{2}-\d{2}$/.test(s.weekStart) ||
      !record(s.weeklyMinutes) || !Object.values(s.weeklyMinutes).every(finite) ||
      !record(s.petXp) || !Object.values(s.petXp).every(finite) || !record(s.hatchedAt) || !Object.values(s.hatchedAt).every(v => typeof v === "string") ||
      !Array.isArray(s.friends) || !s.friends.every(f => f && typeof f.name === "string" && typeof f.emoji === "string" && finite(f.minutes) && typeof f.activity === "string") ||
      !s.hunt || typeof s.hunt.started !== "boolean" || !Number.isInteger(s.hunt.step) || s.hunt.step < 0 || s.hunt.step > 3 ||
      !pets.some(p => p.id === s.hunt.petId) || !names(s.hunt.invited) || !["Join hunt","Watch & cheer"].includes(s.hunt.mode) ||
      (s.party !== null && (!s.party || typeof s.party.name !== "string" || typeof s.party.logo !== "string" || !names(s.party.members) || typeof s.party.hatched !== "boolean")) ||
      ![s.questReroll,s.rechargeReroll].every(v => v === null || typeof v === "string")) throw new Error("Invalid saved progress");
  return rollWeek(s);
}

/** Serialize writes so an older slow write cannot overwrite newer progress. */
export function createSaveQueue(write: (value: string) => Promise<void>) {
  let pending = Promise.resolve();
  return (value: string) => {
    pending = pending.catch(() => {}).then(() => write(value));
    return pending;
  };
}
