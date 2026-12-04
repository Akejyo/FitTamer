import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useDemo, type HuntMode } from "@/state/demo";
import { Button, Copy, Field, Sheet, c } from "./ui";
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
        <View style={{ gap: 8 }}>
          <Copy muted>How should friends take part? (choose one)</Copy>
          {/* Segmented control: one track, one selected segment */}
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Hunt mode"
            style={st.segmentTrack}
          >
            {(["Join hunt", "Watch & cheer"] as const).map((m) => {
              const on = mode === m;
              return (
                <Pressable
                  key={m}
                  role="radio"
                  aria-checked={on}
                  onPress={() => setMode(m)}
                  style={[st.segment, on && st.segmentOn]}
                >
                  <Text style={[st.segmentText, on && { color: "#FFFFFF" }]}>{m}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}
      {hunt && <Copy muted>Friends to invite (choose any)</Copy>}
      <View style={st.list}>
        {filtered.map((f, i) => {
          const on = draft.includes(f.name);
          return (
            // Whole row is the checkbox; the friend's name is its label
            <Pressable
              key={f.name}
              role="checkbox"
              aria-checked={on}
              aria-label={f.name}
              onPress={() =>
                setDraft(on ? draft.filter((n) => n !== f.name) : [...draft, f.name])
              }
              style={({ pressed }) => [
                st.row,
                i > 0 && st.rowDivider,
                pressed && { opacity: 0.7 },
              ]}
            >
              <Text style={{ fontSize: 26 }}>{f.emoji}</Text>
              <Text style={st.name}>{f.name}</Text>
              <View style={[st.box, on && st.boxOn]}>
                {on && <Text style={st.tick}>✓</Text>}
              </View>
            </Pressable>
          );
        })}
      </View>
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

const st = StyleSheet.create({
  segmentTrack: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
    borderRadius: 14,
    backgroundColor: c.cream,
    borderWidth: 1,
    borderColor: c.line,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentOn: { backgroundColor: c.orange },
  segmentText: { color: c.muted, fontSize: 14, fontWeight: "700" },
  list: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: c.line,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 14,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: c.line },
  name: { flex: 1, color: c.ink, fontSize: 15, fontWeight: "600" },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: c.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: c.orange, borderColor: c.orange },
  tick: { color: "#FFFFFF", fontSize: 15, fontWeight: "800", lineHeight: 18 },
});
