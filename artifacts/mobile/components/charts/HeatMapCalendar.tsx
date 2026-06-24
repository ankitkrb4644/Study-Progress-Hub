import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/useColors";

interface HeatMapCalendarProps {
  data: { date: string; value: number }[];
  weeks?: number;
  style?: object;
}

const DAYS = ["S", "M", "T", "W", "T", "F", "S"];

function getColor(value: number, maxValue: number, primary: string): string {
  if (value === 0) return "transparent";
  const intensity = Math.min(value / maxValue, 1);
  const opacity = Math.round(0.15 + intensity * 0.85);
  return primary;
}

function getOpacity(value: number, maxValue: number): number {
  if (value === 0) return 0;
  return 0.15 + (Math.min(value / maxValue, 1)) * 0.85;
}

export function HeatMapCalendar({ data, weeks = 13, style }: HeatMapCalendarProps) {
  const colors = useColors();
  const maxValue = Math.max(...data.map((d) => d.value), 1);

  const today = new Date();
  const totalDays = weeks * 7;
  const cells: { date: string; value: number; dayOfWeek: number }[] = [];

  for (let i = totalDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const found = data.find((x) => x.date === dateStr);
    cells.push({
      date: dateStr,
      value: found ? found.value : 0,
      dayOfWeek: d.getDay(),
    });
  }

  const columns: { date: string; value: number }[][] = [];
  for (let w = 0; w < weeks; w++) {
    columns.push(cells.slice(w * 7, w * 7 + 7));
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.dayLabels}>
        {DAYS.map((d, i) => (
          <Text key={i} style={[styles.dayLabel, { color: colors.mutedForeground }]}>
            {i % 2 === 1 ? d : ""}
          </Text>
        ))}
      </View>
      <View style={styles.grid}>
        {columns.map((col, wi) => (
          <View key={wi} style={styles.column}>
            {col.map((cell, di) => (
              <View
                key={di}
                style={[
                  styles.cell,
                  {
                    backgroundColor:
                      cell.value > 0
                        ? colors.primary
                        : colors.muted,
                    opacity: cell.value > 0 ? getOpacity(cell.value, maxValue) : 0.3,
                    borderRadius: 3,
                  },
                ]}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: 4,
  },
  dayLabels: {
    gap: 2,
    justifyContent: "space-between",
    paddingTop: 0,
  },
  dayLabel: {
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    width: 10,
    height: 10,
    lineHeight: 10,
    textAlign: "center",
  },
  grid: {
    flexDirection: "row",
    gap: 2,
    flex: 1,
  },
  column: {
    flex: 1,
    gap: 2,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
  },
});
