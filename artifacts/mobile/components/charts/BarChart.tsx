import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface BarChartProps {
  data: { label: string; value: number }[];
  maxValue?: number;
  height?: number;
  color?: string;
  style?: object;
}

export function BarChart({ data, maxValue, height = 120, color, style }: BarChartProps) {
  const colors = useColors();
  const max = maxValue || Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={[styles.container, { height: height + 28 }, style]}>
      <View style={[styles.chartArea, { height }]}>
        {data.map((item, i) => {
          const barHeight = max > 0 ? (item.value / max) * height : 0;
          const isLast = i === data.length - 1;
          return (
            <View key={i} style={styles.barGroup}>
              <View style={[styles.barBg, { height, backgroundColor: colors.muted, borderRadius: 5 }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: barHeight,
                      backgroundColor: isLast
                        ? color || colors.primary
                        : (color || colors.primary) + "80",
                      borderRadius: 5,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>
      <View style={styles.labels}>
        {data.map((item, i) => (
          <Text
            key={i}
            style={[
              styles.label,
              { color: colors.mutedForeground },
            ]}
            numberOfLines={1}
          >
            {item.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  chartArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 5,
  },
  barGroup: {
    flex: 1,
    alignItems: "center",
  },
  barBg: {
    width: "100%",
    justifyContent: "flex-end",
    overflow: "hidden",
  },
  bar: {
    width: "100%",
  },
  labels: {
    flexDirection: "row",
    marginTop: 6,
    gap: 5,
  },
  label: {
    flex: 1,
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textAlign: "center",
  },
});
