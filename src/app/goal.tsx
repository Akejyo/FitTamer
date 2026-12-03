import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { DemoTools } from "@/components/demo/demo-tools";
import {
  Badge,
  Button,
  Card,
  Copy,
  Go,
  Progress,
  Row,
  Screen,
  Sheet,
  Title,
  c,
  s,
} from "@/components/demo/ui";
import { isGoalMinutes, partyMinutes, useDemo, weekLabel } from "@/state/demo";
export default function Goal() {
  const { state, dispatch } = useDemo();
  const [target, setTarget] = useState(String(state.goal));
  const minutes = Number(target);
  const validTarget = /^\d+$/.test(target) && isGoalMinutes(minutes);
  const [activity, setActivity] = useState(state.goalActivity);
  const [saved, setSaved] = useState(false);
  const [recap, setRecap] = useState(false);
  const total = partyMinutes(state);
  const contributors = [
    {
      name: `${state.username} (you)`,
      minutes: state.weeklyMinutes[state.goalActivity] ?? 0,
      activity: state.goalActivity,
      emoji: state.avatar,
    },
    ...state.friends.filter((f) => state.party?.members.includes(f.name)).map(f => ({ ...f, minutes: f.activity === state.goalActivity ? f.minutes : 0 })),
  ];
  const mvp = contributors.reduce(
    (best, f) => (f.minutes > best.minutes ? f : best),
    contributors[0],
  );
  if (!state.party)
    return (
      <Screen back>
        <Card>
          <Copy>Create your party to set a shared weekly goal.</Copy>
          <Go label="Create a party →" href="/party" />
        </Card>
      </Screen>
    );
  return (
    <Screen back>
      {!state.party.hatched ? (
        <Card>
          <Title>Your party pet is waiting.</Title>
          <Go label="Hatch your shared egg first →" href="/party" />
        </Card>
      ) : (
        <>
          <Card>
            <Badge>WEEKLY GOAL</Badge>
            <Copy>{weekLabel(state.weekStart)}</Copy>
            <Title>How much shall we move?</Title>
            <Row>
              <Button
                label="−"
                secondary
                disabled={!validTarget || minutes <= 30 || state.evolved}
                onPress={() => {
                  setTarget(String(Math.max(30, minutes - 5)));
                  setSaved(false);
                }}
              />
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <TextInput
                  accessibilityLabel="Weekly goal minutes"
                  value={target}
                  onChangeText={(value) => { setTarget(value); setSaved(false); }}
                  keyboardType="number-pad"
                  inputMode="numeric"
                  maxLength={3}
                  editable={!state.evolved}
                  selectTextOnFocus
                  returnKeyType="done"
                  style={[s.input, { width: 90, fontSize: 28, fontWeight: "800", textAlign: "center" }]}
                />
                <Text style={{ color: c.ink }}>min</Text>
              </View>
              <Button
                label="+"
                secondary
                disabled={!validTarget || minutes >= 300 || state.evolved}
                onPress={() => {
                  setTarget(String(Math.min(300, minutes + 5)));
                  setSaved(false);
                }}
              />
            </Row>
            <Copy muted>{validTarget ? "30–300 min · type any whole number" : "Enter a whole number from 30 to 300."}</Copy>
            <Copy muted>
              Only {activity.toLowerCase()} minutes count, including earlier this week. Resets Monday at 00:00 on this device.
            </Copy>
            <Row>
              {["Walking", "Stretching"].map((a) => (
                <Button
                  key={a}
                  label={a}
                  secondary={activity !== a}
                  disabled={state.evolved}
                  onPress={() => {
                    setActivity(a);
                    setSaved(false);
                  }}
                />
              ))}
            </Row>
            <Button
              label={
                state.evolved
                  ? "This week is complete ✓"
                  : saved
                    ? "Goal saved ✓"
                    : "Set weekly goal"
              }
              disabled={state.evolved || !validTarget}
              onPress={() => {
                dispatch({ type: "goal", minutes, activity });
                setSaved(true);
              }}
            />
          </Card>
          <Card tint={c.tint}>
            <Row>
              <Title>Growing Ember together</Title>
              <Badge>LEVEL {state.partyLevel}</Badge>
            </Row>
            <Text style={{ fontSize: 80, textAlign: "center" }}>
              {state.evolved ? "🦊✨" : "🦊"}
            </Text>
            <Progress
              value={Math.min(100, (total / state.goal) * 100)}
              label={`${total} of ${state.goal} ${state.goalActivity.toLowerCase()} minutes`}
            />
            <Title>{state.goalActivity} contributions</Title>
            {contributors.map((f) => (
              <Row key={f.name}>
                <Text style={{ fontSize: 26 }}>{f.emoji}</Text>
                <Copy>{f.name}</Copy>
                <Copy muted>
                  {f.activity === state.goalActivity
                    ? `${f.minutes} min · ${f.activity}`
                    : `${f.minutes} counted · ${f.activity} excluded`}
                </Copy>
              </Row>
            ))}
            <Copy muted>Your movement: {Object.entries(state.weeklyMinutes).map(([type, amount]) => `${type} ${amount} min`).join(" · ") || "No movement recorded this week"}</Copy>
            <Button
              label="View weekly recap →"
              secondary
              onPress={() => setRecap(true)}
            />
          </Card>
          <DemoTools>
            <Copy muted>
              Advance your contribution to demonstrate shared growth. Friends’
              contributions are sample data.
            </Copy>
            <Button
              label="Demo: add 10 movement minutes"
              secondary
              disabled={state.evolved}
              onPress={() => dispatch({ type: "move", minutes: 10 })}
            />
            <Button
              label="Demo: complete the weekly goal"
              secondary
              disabled={total >= state.goal || state.evolved}
              onPress={() =>
                dispatch({
                  type: "move",
                  minutes: Math.max(0, state.goal - total),
                })
              }
            />
          </DemoTools>
          <Sheet
            visible={recap}
            title="Your week, together."
            onClose={() => setRecap(false)}
          >
            <Copy>{weekLabel(state.weekStart)} · {state.goalActivity}</Copy>
            <Badge>
              {total >= state.goal ? "GOAL COMPLETE ✨" : "STILL GROWING 🌱"}
            </Badge>
            <Text style={{ fontSize: 60, textAlign: "center" }}>🏆🦊</Text>
            <Title>This week’s MVP: {mvp.name}</Title>
            <Copy>{mvp.minutes} minutes of little adventures.</Copy>
            <Progress
              value={Math.min(100, (total / state.goal) * 100)}
              label={`${total} / ${state.goal} shared minutes`}
            />
            <Copy>
              {total >= state.goal
                ? "Every small contribution helped. Ember is ready to evolve!"
                : "There’s still time. Every little move counts, at your own pace."}
            </Copy>
            <Button
              label={
                state.evolved
                  ? `Ember reached level ${state.partyLevel} ✓`
                  : "Evolve Ember · +100 XP"
              }
              disabled={total < state.goal || state.evolved}
              onPress={() => dispatch({ type: "evolve" })}
            />
            {state.evolved && (
              <Card tint={c.lime}>
                <Title>Party level {state.partyLevel - 1} → {state.partyLevel}</Title>
                <Copy>You did this together. +100 XP collected!</Copy>
              </Card>
            )}
          </Sheet>
        </>
      )}
    </Screen>
  );
}
