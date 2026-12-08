import { useVideoPlayer, VideoView } from "expo-video";
import { StyleSheet, Text, View } from "react-native";
import { colors, font } from "@/constants/brand";

type Props = {
  title: string;
  uri: string;
};

export function GuideVideoPlayer({ title, uri }: Props) {
  const player = useVideoPlayer(uri, (instance) => {
    instance.loop = false;
  });

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{title}</Text>
      <VideoView player={player} style={styles.video} nativeControls contentFit="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 18, borderWidth: 1, borderColor: "#e4e4e7", overflow: "hidden", backgroundColor: "#000" },
  label: { fontFamily: font.bold, fontSize: 14, color: colors.ink, backgroundColor: colors.cream, paddingHorizontal: 14, paddingVertical: 10 },
  video: { width: "100%", aspectRatio: 16 / 9, backgroundColor: "#000" },
});
