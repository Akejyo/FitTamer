import { useState } from "react";
import { Text, View } from "react-native";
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
  moodTone,
  s,
} from "@/components/demo/ui";
import { pets, useDemo, type State } from "@/state/demo";

export default function Home() {
  const { state, dispatch } = useDemo();
  const [settings, setSettings] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  // Snapshot taken just before a reset so it can be undone
  const [undoState, setUndoState] = useState<State | null>(null);
  const closeSettings = () => {
    setSettings(false);
    setConfirmReset(false);
  };
  const pet = pets.find((p) => p.id === state.activePet)!;
  return (
    <Screen>
      {undoState && (
        <Card tint={c.tint}>
          <Copy>Demo progress was reset.</Copy>
          <Row>
            <View style={{ flex: 1 }}>
              <Button
                label="Undo reset"
                onPress={() => {
                  dispatch({ type: "hydrate", state: undoState });
                  setUndoState(null);
                }}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="Dismiss"
                secondary
                onPress={() => setUndoState(null)}
              />
            </View>
          </Row>
        </Card>
      )}
      <Row>
        <Badge>LEVEL {Math.floor(state.xp / 100) + 1} TAMER</Badge>
        <Copy>{state.xp} XP ✦</Copy>
      </Row>
      <Card>
        <Row>
          <Title>{pet.name}&apos;s little world</Title>
          <Badge tone={moodTone[state.mood] ?? "blue"}>
            {state.mood.toUpperCase()}
          </Badge>
        </Row>
        <View style={s.petStage}>
          <Text style={s.petEmoji}>
            {state.mood === "Hiding" ? "❔" : pet.emoji}
          </Text>
          {state.mood === "Sleepy" && (
            <Text style={{ color: c.green, fontWeight: "600" }}>Z z z …</Text>
          )}
        </View>
        <Progress
          value={state.energy}
          label="Companion energy"
          color={c.mint}
        />
        {state.mood === "Hiding" ? (
          <Go label={`Find ${pet.name} →`} href="/hunt" />
        ) : null}
        <Go label="ϟ Recharge" href="/recharge" />
      </Card>
      {state.eggs > 0 && (
        <Card tint={c.peach}>
          <Title>🥚 Eggs: {state.eggs}</Title>
          <Go label="Hatch your egg →" href="/egg" />
        </Card>
      )}
      <Row>
        <Title>Your next little adventure</Title>
        <Badge>NO PRESSURE</Badge>
      </Row>
      <Card tint={c.tint}>
        <Row>
          <Text style={{ fontSize: 35 }}>🧭</Text>
          <View style={{ flex: 1 }}>
            <Title>Someone is hiding…</Title>
          </View>
        </Row>
        <Go label="Start a pet hunt →" href="/hunt" />
      </Card>
      <Row>
        <View style={{ flex: 1 }}>
          <Go label="⚑ Quests" href="/quests" secondary />
        </View>
        <View style={{ flex: 1 }}>
          <Go
            label="Party"
            href="/party"
            secondary
            icon={{ ios: "person.3.fill", android: "groups", web: "groups" }}
          />
        </View>
      </Row>
      <Go label="How this demo works" href="/help" secondary />
      <Button
        label="Demo controls"
        secondary
        onPress={() => setSettings(true)}
      />
      <Sheet
        visible={settings}
        title="Demo controls"
        onClose={closeSettings}
      >
        {(["Sleepy", "Happy", "Hiding"] as const).map((mood) => (
          <Button
            key={mood}
            label={`Show ${mood.toLowerCase()} pet`}
            secondary
            onPress={() => {
              dispatch({ type: "mood", mood });
              setSettings(false);
            }}
          />
        ))}
        {confirmReset ? (
          <Card tint={c.peach}>
            <Title>Reset all demo progress?</Title>
            <Copy>
              This clears your pets, eggs, XP, quests, and party. You can undo
              right after.
            </Copy>
            <Button label="Cancel" onPress={() => setConfirmReset(false)} />
            <Button
              label="Yes, reset everything"
              secondary
              onPress={() => {
                setUndoState(state);
                dispatch({ type: "reset" });
                closeSettings();
              }}
            />
          </Card>
        ) : (
          <Button
            label="Reset all demo progress…"
            secondary
            onPress={() => setConfirmReset(true)}
          />
        )}
      </Sheet>
    </Screen>
  );
}
