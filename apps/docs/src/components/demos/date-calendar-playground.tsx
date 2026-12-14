"use client";

import { useCallback, useMemo, useState } from "react";
import { DateCalendar } from "@palmpay/ui";
import type { PlaygroundSection } from "@/components/property-rail";
import { DocsPlayground, pickRandom, pickRandomBool } from "./docs-playground";
import { buildSelectRow, buildToggleRow } from "./playground-rows";

const DEC_2026 = new Date(2026, 11, 1);

const MODES = ["single", "range"] as const;
const MONTHS = ["1", "2"] as const;
const WEEK_STARTS = ["0", "1", "2", "3", "4", "5", "6"] as const;

type Mode = (typeof MODES)[number];
type Months = (typeof MONTHS)[number];
type WeekStart = (typeof WEEK_STARTS)[number];

type PlaygroundState = {
  mode: Mode;
  numberOfMonths: Months;
  weekStartsOn: WeekStart;
  showOutsideDays: boolean;
  disabled: boolean;
};

function buildCode(state: PlaygroundState) {
  const attrs = [
    `  mode="${state.mode}"`,
    `  numberOfMonths={${state.numberOfMonths}}`,
    `  weekStartsOn={${state.weekStartsOn}}`,
  ];
  if (!state.showOutsideDays) attrs.push("  showOutsideDays={false}");
  if (state.disabled) attrs.push("  disabled={isWeekend}");
  attrs.push('  className="rounded-md border border-subtle"');

  if (state.mode === "range") {
    return `<DateCalendar
${attrs.join("\n")}
  selectedRange={range}
  onSelectRange={setRange}
/>`;
  }
  return `<DateCalendar
${attrs.join("\n")}
  selectedDate={value}
  onSelectDate={setValue}
/>`;
}

function isWeekend(date: Date) {
  return date.getDay() === 0 || date.getDay() === 6;
}

export function DateCalendarPlayground({ locale }: { locale?: "zh" | "en" }) {
  const [mode, setMode] = useState<Mode>("single");
  const [numberOfMonths, setNumberOfMonths] = useState<Months>("1");
  const [weekStartsOn, setWeekStartsOn] = useState<WeekStart>("1");
  const [showOutsideDays, setShowOutsideDays] = useState(true);
  const [disabled, setDisabled] = useState(false);
  const [value, setValue] = useState<Date | undefined>(() => new Date(2026, 11, 15));
  const [range, setRange] = useState<{ from?: Date; to?: Date } | undefined>(() => ({
    from: new Date(2026, 11, 10),
    to: new Date(2026, 11, 20),
  }));
  const [popupOpen, setPopupOpen] = useState(false);

  const state: PlaygroundState = { mode, numberOfMonths, weekStartsOn, showOutsideDays, disabled };
  const code = buildCode(state);

  const handleShuffle = useCallback(() => {
    setMode(pickRandom(MODES));
    setNumberOfMonths(pickRandom(MONTHS));
    setWeekStartsOn(pickRandom(WEEK_STARTS));
    setShowOutsideDays(pickRandomBool(0.7));
    setDisabled(pickRandomBool());
  }, []);

  const sections: PlaygroundSection[] = useMemo(
    () => [
      {
        id: "date-calendar",
        rows: [
          buildSelectRow({
            id: "mode",
            label: "Mode",
            value: mode,
            options: MODES,
            onChange: setMode,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "numberOfMonths",
            label: "Months",
            value: numberOfMonths,
            options: MONTHS,
            onChange: setNumberOfMonths,
            onOpenChange: setPopupOpen,
          }),
          buildSelectRow({
            id: "weekStartsOn",
            label: "WeekStartsOn",
            value: weekStartsOn,
            options: WEEK_STARTS,
            onChange: setWeekStartsOn,
            onOpenChange: setPopupOpen,
          }),
          buildToggleRow({
            id: "showOutsideDays",
            label: "ShowOutsideDays",
            checked: showOutsideDays,
            onChange: setShowOutsideDays,
          }),
          buildToggleRow({
            id: "disabled",
            label: "Disable weekend",
            checked: disabled,
            onChange: setDisabled,
          }),
        ],
      },
    ],
    [mode, numberOfMonths, weekStartsOn, showOutsideDays, disabled]
  );

  return (
    <DocsPlayground
      code={code}
      locale={locale}
      sections={sections}
      onShuffle={handleShuffle}
      focusDeps={[mode, numberOfMonths, weekStartsOn, showOutsideDays, disabled]}
      popupOpen={popupOpen}
    >
      <DateCalendar
        mode={mode}
        selectedDate={value}
        onSelectDate={setValue}
        selectedRange={range}
        onSelectRange={setRange}
        numberOfMonths={Number(numberOfMonths) as 1 | 2}
        weekStartsOn={Number(weekStartsOn) as 0 | 1 | 2 | 3 | 4 | 5 | 6}
        showOutsideDays={showOutsideDays}
        disabled={disabled ? [isWeekend] : undefined}
        defaultMonth={DEC_2026}
        className="rounded-md border border-subtle"
      />
    </DocsPlayground>
  );
}
