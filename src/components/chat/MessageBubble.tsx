import { StyleSheet, Text, View } from "react-native";
import { colors, fontFamily } from "@/theme/tokens";
import { formatTime } from "@/utils/format";

export interface MessageBubbleProps {
  mine: boolean;
  text: string;
  time: string;
  senderLabel?: string;
}

export function MessageBubble({ mine, text, time, senderLabel }: MessageBubbleProps) {
  return (
    <View style={[styles.row, { justifyContent: mine ? "flex-end" : "flex-start" }]}>
      <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleTheirs]}>
        <Text style={[styles.text, { color: mine ? colors.accentOn : colors.textPrimary }]}>{text}</Text>
        <Text
          style={[styles.time, { color: mine ? colors.accentOn : colors.textMuted, textAlign: mine ? "right" : "left" }]}
        >
          {mine ? "" : senderLabel ? `${senderLabel} · ` : ""}
          {formatTime(time)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  bubble: { maxWidth: "76%", paddingHorizontal: 13, paddingTop: 11, paddingBottom: 9, borderRadius: 14 },
  bubbleMine: { backgroundColor: colors.accent, borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  text: { fontSize: 13.5, lineHeight: 19 },
  time: { fontFamily: fontFamily.mono, fontSize: 9.5, marginTop: 6, opacity: 0.75 },
});

export default MessageBubble;
