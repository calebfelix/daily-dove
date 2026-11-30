import { useState } from "react";
import { Linking, Pressable } from "react-native";

import { Label } from "@/components/ui";
import { useStore } from "@/store/store";

const URL = "https://www.biblica.com";

/** One-tap link to the NIV publisher. Show it wherever NIV text is on screen. */
export function NivCredit() {
  const { theme } = useStore();
  const [failed, setFailed] = useState(false);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Visit the Biblica website"
      onPress={() => Linking.openURL(URL).catch(() => setFailed(true))}
      style={{ alignSelf: "center", paddingVertical: 6, paddingHorizontal: 12 }}
    >
      <Label
        size={13}
        style={{
          color: theme.accent,
          textDecorationLine: "underline",
          textAlign: "center",
        }}
      >
        {/* NIV text from Biblica · www.biblica.com */}
      </Label>
      {failed && (
        <Label muted size={12}>
          Could not open the link. Visit {URL}
        </Label>
      )}
    </Pressable>
  );
}
