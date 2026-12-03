"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useInView } from "framer-motion";
import { ArrowUpRight, CaretDown, CaretLeft, CaretRight, GithubLogo } from "@phosphor-icons/react";
import { personalInfo } from "../mock";
import { calendarYear, fetchActivity, months, savedActivity, weekdays, type Activity } from "../lib/githubActivity";
import { RevealMask } from "./motion/KineticPrimitives";
import "./GitHubActivity.css";

const username = new URL(personalInfo.github).pathname.split("/").filter(Boolean).pop()!;
const compact = window.matchMedia("(max-width: 720px)");
const subscribe = (notify: () => void) => {
  compact.addEventListener("change", notify);
  return () => compact.removeEventListener("change", notify);
};
const formatDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

type Year = ReturnType<typeof calendarYear>;
type Day = Year["days"][number];

function lastDayWithActivity(days: Day[]) {
  const elapsed = days.filter(day => !day.future);
  return elapsed.filter(day => day.count > 0).pop() ?? elapsed[elapsed.length - 1];
}

function Calendar({ data, year }: { data: Year; year: number }) {
  const monthly = useSyncExternalStore(subscribe, () => compact.matches);
  const elapsed = data.days.filter(day => !day.future);
  const lastMonth = elapsed[elapsed.length - 1].month;
  const initial = lastDayWithActivity(elapsed.filter(day => day.month === lastMonth))!;
  const [selected, setSelected] = useState(initial.index);
  const [hovered, setHovered] = useState<number | null>(null);
  const month = data.days[selected].month;
  const visible = monthly ? data.days.filter(day => day.month === month) : data.days;
  const selectedDay = data.days[hovered ?? selected];
  const weeks = data.days[data.days.length - 1].week + 1;
  const gridRef = useRef<HTMLDivElement>(null);

  function changeMonth(next: number) {
    const chosen = lastDayWithActivity(data.days.filter(day => day.month === next));
    if (chosen) setSelected(chosen.index);
    setHovered(null);
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, day: Day) {
    const steps: Record<string, number> = {
      ArrowLeft: monthly ? -1 : -7, ArrowRight: monthly ? 1 : 7,
      ArrowUp: monthly ? -7 : -1, ArrowDown: monthly ? 7 : 1,
    };
    const step = steps[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const next = data.days[day.index + step];
    if (!next || next.future || (monthly && next.month !== month)) return;
    setHovered(null);
    gridRef.current?.querySelector<HTMLButtonElement>('[data-day="' + next.iso + '"]')?.focus();
  }

  return (
    <div className="activity-body">
      <div className="activity-summary">
        <div>
          <strong className="activity-total">{data.total.toLocaleString("en-US")}</strong>
          <span className="activity-count-label">Contributions in {year}</span>
        </div>
        <dl className="activity-stats">
          <div><dt>Active days</dt><dd>{data.active}</dd></div>
          <div><dt>Longest streak</dt><dd>{data.longest}<small> d</small></dd></div>
        </dl>
      </div>
      <div className="activity-chart">
        {monthly && (
          <div className="activity-month-nav">
            <strong>{months[month]} {year}</strong>
            <div>
              <button type="button" aria-label="Previous month" disabled={month === 0} onClick={() => changeMonth(month - 1)}><CaretLeft /></button>
              <button type="button" aria-label="Next month" disabled={month === lastMonth} onClick={() => changeMonth(month + 1)}><CaretRight /></button>
            </div>
          </div>
        )}
        <div className={monthly ? "activity-month" : "activity-heatmap"}
          style={monthly ? undefined : { gridTemplateColumns: "2.5em repeat(" + weeks + ", minmax(0, 1fr))" }}
          ref={gridRef} role="group" aria-label={monthly ? months[month] + " " + year + " contributions" : year + " contributions"}>
          {monthly ? weekdays.map((name, i) => (
            <span key={name} aria-hidden="true" className="activity-axis" style={{ gridColumn: i + 1, gridRow: 1 }}>{name}</span>
          )) : <>
            {data.days.filter(day => day.number === 1).map(day => (
              <span key={day.iso} aria-hidden="true" className="activity-axis activity-month-label"
                style={{ gridRow: 1, gridColumn: (day.week + 2) + " / span 3" }}>{months[day.month].slice(0, 3)}</span>
            ))}
            {[1, 3, 5].map(i => <span key={i} aria-hidden="true" className="activity-axis" style={{ gridRow: i + 2, gridColumn: 1 }}>{weekdays[i]}</span>)}
          </>}
          {visible.map(day => {
            const label = formatDate.format(new Date(day.iso)) + ", " + (day.future ? "upcoming" : day.count + (day.count === 1 ? " contribution" : " contributions"));
            return (
              <button key={day.iso} type="button" className="activity-cell" data-level={day.level} data-day={day.iso}
                disabled={day.future} aria-label={label} aria-pressed={selected === day.index} tabIndex={selected === day.index ? 0 : -1}
                style={monthly
                  ? { gridColumn: day.weekday + 1, gridRow: day.week - visible[0].week + 2 }
                  : { gridColumn: day.week + 2, gridRow: day.weekday + 2 }}
                onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(day.index); }}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => { setSelected(day.index); setHovered(null); }}
                onClick={() => setSelected(day.index)} onKeyDown={event => navigate(event, day)}>
                {monthly && day.number}
              </button>
            );
          })}
        </div>
        <div className="activity-caption">
          <div className="activity-readout">
            <time dateTime={selectedDay.iso}>{formatDate.format(new Date(selectedDay.iso))}</time>
            <span>{selectedDay.count} {selectedDay.count === 1 ? "contribution" : "contributions"}</span>
          </div>
          <div className="activity-legend" aria-label="Contribution intensity from less to more">
            Less {[0, 1, 2, 3, 4].map(level => <i key={level} data-level={level} />)} More
          </div>
        </div>
      </div>
    </div>
  );
}

export default function GitHubActivity() {
  const region = useRef<HTMLElement>(null);
  const nearby = useInView(region, { once: true, margin: "350px 0px" });
  const [activity, setActivity] = useState<Activity>(savedActivity);
  const [chosenYear, setChosenYear] = useState<number | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [unavailable, setUnavailable] = useState(false);
  const years = Object.keys(activity.years).map(Number).sort((a, b) => b - a);
  const year = chosenYear !== null && years.includes(chosenYear) ? chosenYear : years[0];
  const data = useMemo(() => calendarYear(year, activity.years[year], activity.asOf), [activity, year]);

  useEffect(() => {
    if (!nearby) return;
    const controller = new AbortController();
    let mounted = true;
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    fetchActivity(username, controller.signal)
      .then(result => { if (mounted) setActivity(result); })
      .catch(() => { if (mounted) setUnavailable(true); })
      .finally(() => window.clearTimeout(timeout));
    return () => { mounted = false; window.clearTimeout(timeout); controller.abort(); };
  }, [nearby, attempt]);

  return (
    <section ref={region} className="shell contribution-section" id="github-activity" aria-labelledby="github-activity-title">
      <RevealMask>
        <div className="activity-heading">
          <h3 id="github-activity-title">GitHub <em>activity.</em></h3>
          <a className="line-link" href={personalInfo.github} target="_blank" rel="noreferrer">@{username}<ArrowUpRight aria-hidden="true" /></a>
        </div>
        <div className="activity-panel">
          <div className="activity-toolbar">
            <span><GithubLogo weight="fill" aria-hidden="true" /> Contribution calendar</span>
            <label className="activity-year"><span className="sr-only">Contribution year</span>
              <select value={year} onChange={event => setChosenYear(Number(event.target.value))}>
                {years.map(value => <option key={value} value={value}>{value}</option>)}
              </select>
              <CaretDown aria-hidden="true" />
            </label>
          </div>
          <Calendar key={year} data={data} year={year} />
          {unavailable && <div className="activity-offline" role="status">
            Showing activity saved on {formatDate.format(new Date(activity.asOf))}.
            <button type="button" onClick={() => { setUnavailable(false); setAttempt(value => value + 1); }}>Retry</button>
          </div>}
        </div>
      </RevealMask>
    </section>
  );
}
