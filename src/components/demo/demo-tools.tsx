import { useState, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { c, s } from "./ui";

/** Presentation shortcuts stay out of the normal task action stack. */
export function DemoTools({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 12, borderTopWidth: 1, borderColor: c.line, paddingTop: 12 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Demo tools"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((value) => !value)}
        style={{ minHeight: 48, justifyContent: "center" }}
      >
        <Text style={[s.copy, { color: c.muted }]}>
          {open ? "▾" : "▸"} Demo tools
        </Text>
      </Pressable>
      {open && children}
    </View>
  );
}
