import { useState } from "react";
import { router } from "expo-router";
import { Platform, Share, Text } from "react-native";
import {
  Badge,
  Button,
  Card,
  Copy,
  Progress,
  Row,
  Screen,
  Sheet,
  Title,
  c,
} from "@/components/demo/ui";
import { CampusMap } from "@/components/demo/campus-map";
import { FriendPicker } from "@/components/demo/friend-picker";
import { pets, useDemo } from "@/state/demo";
export default function Hunt() {
  const { state, dispatch } = useDemo();
  const { step, started, invited, mode } = state.hunt;
  const [invite, setInvite] = useState(false);
  const [summary, setSummary] = useState(false);
  const [found, setFound] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [abandon, setAbandon] = useState(false);
  const pet = pets.find((p) => p.id === (started || state.completed.includes("hunt") ? state.hunt.petId : state.activePet))!;
  const complete = state.completed.includes("hunt");
  const message = `I found ${pet.name} near the coffee cart in FitTamer! +60 XP and a mystery egg. A little move, a big adventure. (Demo hunt)`;
  async function share() {
    if (Platform.OS === "web") {
      setSharing(true);
      return;
    }
    try {
      await Share.share({ message });
    } catch {
      setSharing(true);
    }
  }
  return (
    <Screen back>
      <Row>
        <Badge>{complete ? "HUNT COMPLETE" : "CAMPUS HIDE & SEEK"}</Badge>
        <Button
          label="Invite friends"
          secondary
          onPress={() => setInvite(true)}
        />
      </Row>
      <CampusMap hunt progress={complete ? 3 : step} />
      <Progress
        value={((complete ? 3 : step) / 3) * 100}
        label={
          [
            "Cold… time to explore",
            "Warmer! You’re on the right track",
            "Getting hot! Look nearby",
            "Found! Behind the coffee cart",
          ][complete ? 3 : step]
        }
      />
      {invited.length > 0 && (
        <Card tint={c.lime}>
          <Copy muted>{invited.join(", ")} · {mode === "Join hunt" ? "Joining your hunt" : "Watching & cheering"} (demo)</Copy>
          <Copy>💬 {invited[0]}: “You’ve got this! Keep exploring!”</Copy>
        </Card>
      )}
      <Card>
        <Row>
          <Title>
            {step === 3 || complete
              ? `${pet.name} is back home!`
              : `Where could ${pet.name} be?`}
          </Title>
          <Badge>+60 XP</Badge>
        </Row>
        <Copy muted>
          {started ? "Try the coffee cart." : "Explore the shaded hint zone."}
        </Copy>
        <Copy>Reward: 🥚 Mystery egg · +30 energy</Copy>
        {complete ? (
          <Button label="See hunt summary" onPress={() => setSummary(true)} />
        ) : !started ? (
          <Button
            label="Start hunt →"
            onPress={() => {
              dispatch({ type: "huntStart" });
            }}
          />
        ) : step < 3 ? (
          <Button
            label="Demo: keep walking →"
            onPress={() => {
              dispatch({ type: "huntStep" });
              if (step === 2) setFound(true);
            }}
          />
        ) : (
          <Button label={`Catch ${pet.name}!`} onPress={() => setFound(true)} />
        )}
      </Card>
      {started && !complete && (
        <Button
          label="End hunt for now"
          secondary
          onPress={() => setAbandon(true)}
        />
      )}
      <FriendPicker
        visible={invite}
        onClose={() => setInvite(false)}
        selected={invited}
        initialMode={mode}
        onConfirm={(members, mode) => dispatch({ type: "huntInvite", members, mode })}
        hunt
      />
      <Sheet
        visible={found}
        title={`You found ${pet.name}!`}
        onClose={() => setFound(false)}
      >
        <Text style={{ fontSize: 95, textAlign: "center" }}>{pet.emoji}</Text>
        <Copy>Behind the coffee cart.</Copy>
        <Button
          label={`Catch ${pet.name} ✨`}
          onPress={() => {
            dispatch({ type: "quest", id: "hunt", xp: 60 });
            setFound(false);
            setSummary(true);
          }}
        />
      </Sheet>
      <Sheet
        visible={summary}
        title="Hunt complete"
        onClose={() => setSummary(false)}
      >
        <Text style={{ fontSize: 70, textAlign: "center" }}>{pet.emoji}💚</Text>
        <Title>+60 XP · 🥚 Mystery egg</Title>
        <Copy>+30 energy · +10 party minutes</Copy>
        <Button label="Share hunt summary" secondary onPress={share} />
        <Button label="Back home →" onPress={() => router.replace("/")} />
      </Sheet>
      <Sheet
        visible={sharing}
        title="Share your adventure"
        onClose={() => setSharing(false)}
      >
        <Copy>{message}</Copy>
        <Button
          label="Copy summary"
          onPress={async () => {
            try {
              await navigator.clipboard.writeText(message);
              setShareNote("Copied!");
            } catch {
              setShareNote(
                "Copy isn’t available here. Select the summary text to share.",
              );
            }
          }}
        />
        <Copy>{shareNote}</Copy>
      </Sheet>
      <Sheet
        visible={abandon}
        title="End hunt?"
        onClose={() => setAbandon(false)}
      >
        <Copy>Your companion will return home.</Copy>
        <Button
          label="Back home"
          onPress={() => {
            dispatch({ type: "huntEnd" });
            router.replace("/");
          }}
        />
      </Sheet>
    </Screen>
  );
}
