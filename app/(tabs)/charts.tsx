import { useFocusEffect } from "expo-router";
import { Fragment, useCallback, useMemo, useState } from "react";
import { Dimensions, PanResponder, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Circle, Line, Rect, Text as SvgText } from "react-native-svg";
import { loadDailyLogs, loadSettings } from "../lib/storage";
import { DailyLogsByDate, UserSettings } from "../types";

type ChartView = "calories" | "weight";

const chartWidth = Dimensions.get("window").width - 48;

const chartHeight = 280;

type WeekDayData = {
  date: Date;
  intakeCalories: number;
  maintenanceCalories: number;
  deficit: number;
};

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonday(date: Date) {
  const monday = new Date(date);
  const day = monday.getDay();
  const daysSinceMonday = day === 0 ? 6 : day - 1;

  monday.setDate(monday.getDate() - daysSinceMonday);
  monday.setHours(12, 0, 0, 0);

  return monday;
}

function getWeekDays(monday: Date) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return date;
  });
}

function formatDayLabel(date: Date) {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
  });
}

function formatWeekLabel(monday: Date) {
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  return `${monday.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  })} - ${sunday.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

function CaloriesChart({
  days,
  referenceMaintenance,
}: {
  days: WeekDayData[];
  referenceMaintenance: number;
}) {
  const axisLeft = 42;
  const axisRight = 12;
  const axisTop = 18;
  const axisBottom = 42;
  const plotWidth = chartWidth - axisLeft - axisRight;
  const plotHeight = chartHeight - axisTop - axisBottom;

  const chartMaximum = Math.floor(referenceMaintenance / 800) * 800 + 800;

  const tickValues = Array.from(
    { length: chartMaximum / 800 + 1 },
    (_, index) => index * 800,
  );

  const barSlotWidth = plotWidth / days.length;
  const barWidth = Math.min(30, barSlotWidth * 0.5);

  const yForValue = (value: number) =>
    axisTop + plotHeight - (Math.max(0, value) / chartMaximum) * plotHeight;

  const maintenanceY = yForValue(referenceMaintenance);

  return (
    <View style={styles.chartContainer}>
      <Svg width={chartWidth} height={chartHeight}>
        {tickValues.map((value) => {
          const y = yForValue(value);

          return (
            <Fragment key={value}>
              <Line
                x1={axisLeft}
                x2={chartWidth - axisRight}
                y1={y}
                y2={y}
                stroke="#e5e5ea"
                strokeWidth={1}
              />

              <SvgText
                x={axisLeft - 8}
                y={y + 4}
                fill="#6e6e73"
                fontSize="11"
                textAnchor="end"
              >
                {value}
              </SvgText>
            </Fragment>
          );
        })}

        <Line
          x1={axisLeft}
          x2={chartWidth - axisRight}
          y1={maintenanceY}
          y2={maintenanceY}
          stroke="#6b9cff"
          strokeWidth={2}
          strokeDasharray="6 5"
        />

        <SvgText
          x={chartWidth - axisRight}
          y={maintenanceY - 8}
          fill="#5d82d6"
          fontSize="11"
          textAnchor="end"
        >
          {`Maintenance ${referenceMaintenance}`}
        </SvgText>

        {days.map((day, index) => {
          const x =
            axisLeft + barSlotWidth * index + (barSlotWidth - barWidth) / 2;

          const y = yForValue(day.intakeCalories);
          const barHeight = axisTop + plotHeight - y;
          const dayLabel = formatDayLabel(day.date);

          return (
            <Fragment key={getDateKey(day.date)}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={5}
                fill="#6b9cff"
              />

              {day.intakeCalories > 0 ? (
                <SvgText
                  x={x + barWidth / 2}
                  y={Math.max(axisTop + 12, y - 7)}
                  fill="#333333"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {day.intakeCalories}
                </SvgText>
              ) : null}

              <SvgText
                x={x + barWidth / 2}
                y={chartHeight - 14}
                fill="#6e6e73"
                fontSize="11"
                textAnchor="middle"
              >
                {dayLabel}
              </SvgText>
            </Fragment>
          );
        })}
      </Svg>
    </View>
  );
}

function WeightChart({
  days,
}: {
  days: Array<{
    date: Date;
    weight?: number;
  }>;
}) {
  const axisLeft = 42;
  const axisRight = 12;
  const axisTop = 18;
  const axisBottom = 42;
  const plotWidth = chartWidth - axisLeft - axisRight;
  const plotHeight = chartHeight - axisTop - axisBottom;

  const recordedWeights = days
    .map((day) => day.weight)
    .filter((weight): weight is number => weight !== undefined);

  if (recordedWeights.length === 0) {
    return (
      <Text style={styles.placeholder}>No weight recorded for this week.</Text>
    );
  }

  const lowestWeight = Math.min(...recordedWeights);
  const highestWeight = Math.max(...recordedWeights);

  const chartMinimum = Math.floor(lowestWeight / 5) * 5 - 5;
  const chartMaximum = Math.ceil(highestWeight / 5) * 5 + 5;
  const tickValues = Array.from(
    { length: (chartMaximum - chartMinimum) / 5 + 1 },
    (_, index) => chartMinimum + index * 5,
  );

  const xForIndex = (index: number) =>
    axisLeft + (index / Math.max(1, days.length - 1)) * plotWidth;

  const yForValue = (value: number) =>
    axisTop +
    plotHeight -
    ((value - chartMinimum) / (chartMaximum - chartMinimum)) * plotHeight;

  return (
    <View style={styles.chartContainer}>
      <Svg width={chartWidth} height={chartHeight}>
        {tickValues.map((value) => {
          const y = yForValue(value);

          return (
            <Fragment key={`tick-${value}`}>
              <Line
                x1={axisLeft}
                x2={chartWidth - axisRight}
                y1={y}
                y2={y}
                stroke="#e5e5ea"
                strokeWidth={1}
              />

              <SvgText
                x={axisLeft - 8}
                y={y + 4}
                fill="#6e6e73"
                fontSize="11"
                textAnchor="end"
              >
                {value}
              </SvgText>
            </Fragment>
          );
        })}

        {days.map((day, index) => {
          const currentWeight = day.weight;
          const nextDay = days[index + 1];
          const nextWeight = nextDay?.weight;

          if (currentWeight === undefined || nextWeight === undefined) {
            return null;
          }

          return (
            <Line
              key={`segment-${getDateKey(day.date)}`}
              x1={xForIndex(index)}
              y1={yForValue(currentWeight)}
              x2={xForIndex(index + 1)}
              y2={yForValue(nextWeight)}
              stroke="#6b9cff"
              strokeWidth={3}
              strokeLinecap="round"
            />
          );
        })}

        {days.map((day, index) => {
          if (day.weight === undefined) {
            return null;
          }

          const x = xForIndex(index);
          const y = yForValue(day.weight);

          return (
            <Fragment key={`point-${getDateKey(day.date)}`}>
              <Circle
                cx={x}
                cy={y}
                r={5}
                fill="#ffffff"
                stroke="#6b9cff"
                strokeWidth={3}
              />

              <SvgText
                x={x}
                y={Math.max(axisTop + 12, y - 9)}
                fill="#333333"
                fontSize="11"
                textAnchor="middle"
              >
                {day.weight}
              </SvgText>
            </Fragment>
          );
        })}

        {days.map((day, index) => (
          <SvgText
            key={`day-${getDateKey(day.date)}`}
            x={xForIndex(index)}
            y={chartHeight - 14}
            fill="#6e6e73"
            fontSize="11"
            textAnchor="middle"
          >
            {formatDayLabel(day.date)}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

export default function Charts() {
  const [selectedView, setSelectedView] = useState<ChartView>("calories");
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [dailyLogs, setDailyLogs] = useState<DailyLogsByDate>({});
  const [settings, setSettings] = useState<UserSettings>({
    defaultMaintenanceCalories: 2200,
  });

  const weekDays = useMemo(() => getWeekDays(weekStart), [weekStart]);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;

      async function loadChartData() {
        const [logs, loadedSettings] = await Promise.all([
          loadDailyLogs(),
          loadSettings(),
        ]);

        if (isMounted) {
          setDailyLogs(logs);
          setSettings(loadedSettings);
        }
      }

      loadChartData();

      return () => {
        isMounted = false;
      };
    }, []),
  );

  const weekData = weekDays.map((date) => {
    const dateKey = getDateKey(date);
    const day = dailyLogs[dateKey];

    const intakeCalories =
      day?.items.reduce((total, item) => total + item.calories, 0) ?? 0;

    const maintenanceCalories =
      day?.maintenanceCalories ?? settings.defaultMaintenanceCalories;

    return {
      date,
      weight: day?.weight,
      intakeCalories,
      maintenanceCalories,
      deficit: maintenanceCalories - intakeCalories,
    };
  });

  const weeklyDeficit = weekData.reduce((total, day) => total + day.deficit, 0);

  const averageDailyDeficit = Math.round(weeklyDeficit / 7);

  const weeklyWeights = weekData
    .map((day) => day.weight)
    .filter((weight): weight is number => weight !== undefined);

  const startingWeight = weeklyWeights[0];
  const currentWeight = weeklyWeights[weeklyWeights.length - 1];

  const weightDifference =
    startingWeight !== undefined && currentWeight !== undefined
      ? Math.round((currentWeight - startingWeight) * 10) / 10
      : undefined;

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gestureState) =>
      Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
      Math.abs(gestureState.dx) > 20,

    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx < -50) {
        setWeekStart((currentWeek) => {
          const previousWeek = new Date(currentWeek);
          previousWeek.setDate(previousWeek.getDate() + 7);
          return previousWeek;
        });
      }

      if (gestureState.dx > 50) {
        setWeekStart((currentWeek) => {
          const previousWeek = new Date(currentWeek);
          previousWeek.setDate(previousWeek.getDate() - 7);
          return previousWeek;
        });
      }
    },
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container} {...panResponder.panHandlers}>
        <View style={styles.segmentedControl}>
          <View
            style={[
              styles.segment,
              selectedView === "calories" && styles.selectedSegment,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                selectedView === "calories" && styles.selectedSegmentText,
              ]}
              onPress={() => setSelectedView("calories")}
            >
              Calories
            </Text>
          </View>

          <View
            style={[
              styles.segment,
              selectedView === "weight" && styles.selectedSegment,
            ]}
          >
            <Text
              style={[
                styles.segmentText,
                selectedView === "weight" && styles.selectedSegmentText,
              ]}
              onPress={() => setSelectedView("weight")}
            >
              Weight
            </Text>
          </View>
        </View>

        {selectedView === "calories" ? (
          <>
            <Text style={styles.weekLabel}>{formatWeekLabel(weekStart)}</Text>

            <CaloriesChart
              days={weekData}
              referenceMaintenance={settings.defaultMaintenanceCalories}
            />

            <View style={styles.deficitSummary}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Weekly deficit</Text>
                <Text style={styles.summaryValue}>{weeklyDeficit} kcal</Text>
              </View>

              <View style={styles.summaryItem}>
                <Text style={styles.summaryLabel}>Average daily deficit</Text>
                <Text style={styles.summaryValue}>
                  {averageDailyDeficit} kcal
                </Text>
              </View>
            </View>
          </>
        ) : (
          <>
            <Text style={styles.weekLabel}>{formatWeekLabel(weekStart)}</Text>

            <WeightChart days={weekData} />

            {startingWeight !== undefined &&
            currentWeight !== undefined &&
            weightDifference !== undefined ? (
              <View style={styles.weightSummary}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Starting weight</Text>
                  <Text style={styles.summaryValue}>{startingWeight}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Current weight</Text>
                  <Text style={styles.summaryValue}>{currentWeight}</Text>
                </View>

                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Difference</Text>
                  <Text style={styles.summaryValue}>
                    {weightDifference > 0 ? "+" : ""}
                    {weightDifference}
                  </Text>
                </View>
              </View>
            ) : null}
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    padding: 24,
  },
  segmentedControl: {
    flexDirection: "row",
    padding: 3,
    borderRadius: 10,
    backgroundColor: "#e5e5ea",
  },
  segment: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  selectedSegment: {
    backgroundColor: "#ffffff",
  },
  segmentText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#6e6e73",
    textAlign: "center",
  },
  selectedSegmentText: {
    color: "#111111",
    fontWeight: "600",
  },
  weekLabel: {
    marginTop: 24,
    marginBottom: 8,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: "#333333",
  },
  chartContainer: {
    marginTop: 8,
    marginBottom: 4,
  },
  deficitSummary: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#f6f6f8",
    gap: 16,
  },
  summaryItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  summaryLabel: {
    fontSize: 15,
    color: "#666666",
  },
  summaryValue: {
    fontSize: 17,
    fontWeight: "700",
    color: "#222222",
  },
  placeholder: {
    marginTop: 32,
    textAlign: "center",
    color: "#8e8e93",
    fontSize: 16,
  },
  weightSummary: {
    marginTop: 16,
    padding: 18,
    borderRadius: 16,
    backgroundColor: "#f6f6f8",
    gap: 16,
  },
});
