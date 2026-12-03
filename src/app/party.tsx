import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Badge,
  Button,
  Card,
  Copy,
  Field,
  Go,
  Progress,
  Row,
  Screen,
  Sheet,
  Title,
  c,
} from "@/components/demo/ui";
import { FriendPicker } from "@/components/demo/friend-picker";
import { partyMinutes, useDemo, weekLabel } from "@/state/demo";
export default function Party() {
  const { state, dispatch } = useDemo();
  const [create, setCreate] = useState(false);
  const [name, setName] = useState("Night Owls");
  const [logo, setLogo] = useState("🌙");
  const members = state.draft;
  const setMembers = (m: string[]) => dispatch({ type: "draft", members: m });
  const [picker, setPicker] = useState(false);
  const [leave, setLeave] = useState(false);
  const [error, setError] = useState("");
  const total = partyMinutes(state);
  return (
    <Screen>
      {state.party ? (
        <>
          <Card tint={c.tint}>
            <Row>
              <Text style={{ fontSize: 32 }}>{state.party.logo}</Text>
              <View style={{ flex: 1 }}>
                <Title>{state.party.name}</Title>
                <Copy muted>You + {state.party.members.length} friends</Copy>
              </View>
              <Badge>LV {state.partyLevel}</Badge>
            </Row>
            <Text
              style={{ textAlign: "center", fontSize: 90, paddingVertical: 10 }}
            >
              {state.party.hatched ? "🦊" : "🥚"}
            </Text>
            <Title>
              {state.party.hatched
                ? state.evolved
                  ? "Ember evolved!"
                  : "Ember"
                : "Party egg"}
            </Title>
            {state.party.hatched ? (
              <>
                <Progress
                  value={Math.min(100, (total / state.goal) * 100)}
                  label={`${total} / ${state.goal} ${state.goalActivity.toLowerCase()} minutes`}
                />
                <Copy muted>{weekLabel(state.weekStart)}</Copy>
                <Go label="Weekly goal & progress →" href="/goal" />
              </>
            ) : (
              <Button
                label="Hatch your party egg ✨"
                onPress={() => dispatch({ type: "hatchParty" })}
              />
            )}
          </Card>
          <Card>
            <Title>In your party</Title>
            <Row>
              <Copy>
              {state.avatar} {state.username} (you)
            </Copy>
              <Badge>{state.completed.length} QUESTS</Badge>
            </Row>
            {state.party.members.map((member) => (
              <Row key={member}>
                <Copy>
                  {state.friends.find((f) => f.name === member)?.emoji} {member}
                </Copy>
                <Badge>
                  {state.friends.find((f) => f.name === member)?.minutes} MIN
                </Badge>
              </Row>
            ))}
            <Button
              label="Add or manage members"
              secondary
              onPress={() => {
                setMembers(state.party!.members);
                setPicker(true);
              }}
            />
            <Button
              label="Leave party"
              secondary
              onPress={() => setLeave(true)}
            />
          </Card>
        </>
      ) : (
        <Card tint={c.lime}>
          <Text style={{ fontSize: 65, textAlign: "center" }}>🥚🌱</Text>
          <Title>Create a party</Title>
          <Button label="+ Create a party" onPress={() => setCreate(true)} />
        </Card>
      )}
      {!state.party && (
        <Card>
          <Row>
            <Title>In your party</Title>
            <Badge tone="orange">NO PARTY YET</Badge>
          </Row>
          <Copy muted>
            Your party is empty. Create one and invite friends to grow a pet
            together.
          </Copy>
          <Row>
            <Copy>
              {state.avatar} {state.username} (you)
            </Copy>
          </Row>
          {members.map((member) => (
            <Row key={member}>
              <Copy>
                {state.friends.find((f) => f.name === member)?.emoji} {member}
              </Copy>
              <Badge tone="green">PICKED</Badge>
            </Row>
          ))}
          {Array.from({ length: Math.max(0, 3 - members.length) }, (_, i) => (
            <View key={i} style={styles.slot}>
              <Copy muted>+ Open slot</Copy>
            </View>
          ))}
          <Go label="Find friends →" href="/friends" secondary />
        </Card>
      )}
      <Sheet
        visible={create}
        title="New party"
        onClose={() => setCreate(false)}
      >
        <Copy>Party name</Copy>
        <Field
          placeholder="Name your party"
          value={name}
          onChangeText={setName}
        />
        <Copy>Choose your logo</Copy>
        <Row>
          {["🌙", "🌱", "🔥", "👑"].map((l) => (
            <Button
              key={l}
              label={`${l}${logo === l ? " ✓" : ""}`}
              secondary={logo !== l}
              onPress={() => setLogo(l)}
            />
          ))}
        </Row>
        <Copy>
          Members: you{members.length > 0 ? `, ${members.join(", ")}` : ""}
        </Copy>
        <Button
          label="+ Add friends"
          secondary
          onPress={() => {
            setCreate(false);
            setPicker(true);
          }}
        />
        {!!error && <Copy>{error}</Copy>}
        <Button
          label="Create your party →"
          onPress={() => {
            if (!name.trim()) {
              setError("Give your party a name first.");
              return;
            }
            dispatch({ type: "party", name: name.trim(), logo, members });
            setError("");
            setCreate(false);
          }}
        />
      </Sheet>
      <FriendPicker
        visible={picker}
        selected={members}
        onConfirm={(names) => {
          if (state.party) dispatch({ type: "members", members: names });
          else setMembers(names);
        }}
        onClose={() => {
          setPicker(false);
          if (!state.party) setCreate(true);
        }}
      />
      <Sheet
        visible={leave}
        title="Leave your party?"
        onClose={() => setLeave(false)}
      >
        <Copy>Your pets and XP will be kept.</Copy>
        <Button label="Stay with my party" onPress={() => setLeave(false)} />
        <Button
          label="Leave party"
          secondary
          onPress={() => {
            dispatch({ type: "leave" });
            setMembers([]);
            setLeave(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}
const styles = StyleSheet.create({
  slot: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: c.line,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
});
