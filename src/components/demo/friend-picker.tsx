import { useState } from "react";
import { Text, View } from "react-native";
import { useDemo, type HuntMode } from "@/state/demo";
import { Button, Copy, Field, Row, Sheet } from "./ui";
function FriendPickerContent({
  visible,
  onClose,
  selected,
  onConfirm,
  initialMode = "Join hunt",
  hunt = false,
}: {
  visible: boolean;
  onClose: () => void;
  selected: string[];
  onConfirm: (names: string[], mode: HuntMode) => void;
  initialMode?: HuntMode;
  hunt?: boolean;
}) {
  const { state } = useDemo();
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<HuntMode>(initialMode);
  const [draft, setDraft] = useState(selected);
  const filtered = state.friends.filter((f) =>
    f.name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Sheet
      visible={visible}
      title={hunt ? "Bring your friends" : "Find your people"}
      onClose={onClose}
    >
      <Field
        placeholder="Search friends"
        value={query}
        onChangeText={setQuery}
      />
      {hunt && (
        <View accessibilityRole="radiogroup" accessibilityLabel="Hunt mode">
          <Copy muted>How should friends take part? (choose one)</Copy>
          <Row>
            {(["Join hunt", "Watch & cheer"] as const).map((m) => (
              <Button
                key={m}
                role="radio"
                checked={mode === m}
                label={`${mode === m ? "◉" : "○"} ${m}`}
                secondary={mode !== m}
                onPress={() => setMode(m)}
              />
            ))}
          </Row>
        </View>
      )}
      {hunt && <Copy muted>Friends to invite (choose any)</Copy>}
      {filtered.map((f) => {
        const on = draft.includes(f.name);
        return (
          <Row key={f.name}>
            <Text style={{ fontSize: 30 }}>{f.emoji}</Text>
            <Copy>{f.name}</Copy>
            <Button
              secondary
              role="checkbox"
              checked={on}
              a11yLabel={f.name}
              label={on ? "☑ Added" : "☐ Add"}
              onPress={() =>
                setDraft(on ? draft.filter((n) => n !== f.name) : [...draft, f.name])
              }
            />
          </Row>
        );
      })}
      {filtered.length === 0 && (
        <Copy>No friends found.</Copy>
      )}
      <Button
        label={hunt ? `Invite (${draft.length})` : "Done"}
        disabled={hunt && draft.length === 0}
        onPress={() => { onConfirm(draft, mode); onClose(); }}
      />
    </Sheet>
  );
}

export function FriendPicker(props: Parameters<typeof FriendPickerContent>[0]) {
  return props.visible ? <FriendPickerContent {...props} /> : null;
}
