import { CSSProperties, PointerEvent, ReactNode, useEffect, useRef, useState } from "react";

import styles from "./Dashboard.module.css";

import SensorCard from "../../components/sensorCard/SensorCard";
import SensorGraph, { DataPoint } from "../../components/sensorGraph/SensorGraph";
import Navigation from "../../components/navigation/Navigation";
import {
    getLatestMeasurement,
    getSensors,
    getWeeklyMeasurements,
    Measurement,
    MeasurementSummary,
    Sensor,
} from "../../api/dashboard";

interface SensorWithData {
    sensor: Sensor;
    latest: Measurement | null;
    history: DataPoint[];
    todayMin: number | null;
    todayAvg: number | null;
    changePercent: number | null;
}

const HOUR_MS = 60 * 60 * 1000;

// gets min and average of today from hourly summaries
function getTodayStats(summaries: MeasurementSummary[]) {
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const today = summaries.filter((s) => new Date(s.hourTimestamp) >= midnight);
    if (today.length === 0) return { todayMin: null, todayAvg: null };

    const todayMin = Math.min(...today.map((s) => s.minValue));
    const todayAvg = today.reduce((sum, s) => sum + s.avgValue, 0) / today.length;
    return { todayMin, todayAvg };
}

// gets change of latest value against hourly average 24 hours ago in percent
function getChangePercent(latest: Measurement | null, summaries: MeasurementSummary[]): number | null {
    if (!latest || summaries.length === 0) return null;

    const target = new Date(latest.measuredAt).getTime() - 24 * HOUR_MS;
    const closest = summaries.reduce((best, s) =>
        Math.abs(new Date(s.hourTimestamp).getTime() - target) < Math.abs(new Date(best.hourTimestamp).getTime() - target) ? s : best,
    );
    const distance = Math.abs(new Date(closest.hourTimestamp).getTime() - target);
    if (distance > 2 * HOUR_MS || closest.avgValue === 0) return null;

    return ((latest.value - closest.avgValue) / Math.abs(closest.avgValue)) * 100;
}

// formats time for graph (e.g. Mon 14:00)
function formatHour(timestamp: string): string {
    return new Date(timestamp).toLocaleString('en-GB', {
        weekday: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
}

// gets column count so rows are balanced and no card stays alone in last row
function getBalancedColumns(itemsCount: number, maxColumns: number): number {
    if (itemsCount <= 0) return 1;
    const rows = Math.ceil(itemsCount / maxColumns);
    return Math.ceil(itemsCount / rows);
}

interface DashboardSliderProps {
    ariaLabel: string;
    itemsCount: number;
    extraClassName?: string;
    children: ReactNode;
}

function DashboardSlider({
    ariaLabel,
    itemsCount,
    extraClassName = "",
    children,
}: DashboardSliderProps) {
    const trackRef = useRef<HTMLDivElement>(null);
    const dragState = useRef<{
        active: boolean;
        startX: number;
        startScrollLeft: number;
    }>({ active: false, startX: 0, startScrollLeft: 0 });
    const [activeIndex, setActiveIndex] = useState(0);
    const [isDragging, setIsDragging] = useState(false);

    const handleScroll = () => {
        const el = trackRef.current;
        if (!el || el.clientWidth === 0 || dragState.current.active) return;
        const nextIndex = Math.round(el.scrollLeft / el.clientWidth);
        if (nextIndex !== activeIndex && nextIndex >= 0 && nextIndex < itemsCount) {
            setActiveIndex(nextIndex);
        }
    };

    const scrollToSlide = (index: number) => {
        const el = trackRef.current;
        if (!el) return;
        const clamped = Math.max(0, Math.min(itemsCount - 1, index));
        setActiveIndex(clamped);
        el.scrollTo({
            left: clamped * el.clientWidth,
            behavior: "smooth",
        });
    };

    // Enable mouse/pen drag swiping alongside native touch scroll-snap
    const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
        if (e.pointerType === "touch") return;
        // skips links so click on guide link still works
        if ((e.target as HTMLElement).closest("a")) return;
        const el = trackRef.current;
        if (!el || el.scrollWidth <= el.clientWidth) return;
        dragState.current = {
            active: true,
            startX: e.clientX,
            startScrollLeft: el.scrollLeft,
        };
        setIsDragging(true);
        el.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
        if (!dragState.current.active) return;
        const el = trackRef.current;
        if (!el) return;
        const dx = e.clientX - dragState.current.startX;
        el.scrollLeft = dragState.current.startScrollLeft - dx;
    };

    const finishDrag = (e: PointerEvent<HTMLDivElement>) => {
        if (!dragState.current.active) return;
        const el = trackRef.current;
        const dx = e.clientX - dragState.current.startX;
        dragState.current.active = false;
        setIsDragging(false);
        if (el && el.hasPointerCapture(e.pointerId)) {
            el.releasePointerCapture(e.pointerId);
        }
        const threshold = 40;
        if (dx < -threshold) {
            scrollToSlide(activeIndex + 1);
        } else if (dx > threshold) {
            scrollToSlide(activeIndex - 1);
        } else {
            scrollToSlide(activeIndex);
        }
    };

    return (
        <section className={`${styles.sliderSection} ${extraClassName}`} aria-label={ariaLabel}>
            <div
                ref={trackRef}
                style={{
                    '--cols-wide': getBalancedColumns(itemsCount, 4),
                    '--cols-mid': getBalancedColumns(itemsCount, 3),
                    '--cols-narrow': getBalancedColumns(itemsCount, 2),
                } as CSSProperties}
                className={`${styles.sliderTrack} ${isDragging ? styles.sliderTrackDragging : ""}`}
                onScroll={handleScroll}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
            >
                {children}
            </div>

            {itemsCount > 1 && (
                <div className={styles.dotsRow} role="tablist" aria-label={`${ariaLabel} slides`}>
                    {Array.from({ length: itemsCount }).map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={idx === activeIndex}
                            aria-label={`Slide ${idx + 1} of ${itemsCount}`}
                            onClick={() => scrollToSlide(idx)}
                            className={`${styles.dotButton} ${idx === activeIndex ? styles.dotButtonActive : ""}`}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default function Dashboard() {
    const [sensors, setSensors] = useState<SensorWithData[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // loads sensors of user and for every sensor latest value and weekly history
    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                const sensorList = await getSensors();
                const withData = await Promise.all(sensorList.map(async (sensor) => {
                    const [latest, weekly] = await Promise.all([
                        getLatestMeasurement(sensor.id),
                        getWeeklyMeasurements(sensor.id),
                    ]);
                    return {
                        sensor,
                        latest,
                        ...getTodayStats(weekly),
                        changePercent: getChangePercent(latest, weekly),
                        history: weekly.map((summary) => ({
                            timestamp: formatHour(summary.hourTimestamp),
                            value: Math.round(summary.avgValue * 10) / 10,
                        })),
                    };
                }));
                if (!cancelled) setSensors(withData);
            } catch (e) {
                if (!cancelled) setError(e instanceof Error ? e.message : 'Loading data failed.');
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        load();
        return () => {
            cancelled = true;
        };
    }, []);

    let content: ReactNode;
    if (isLoading) {
        content = <p className={styles.statusMessage}>Loading sensors...</p>;
    } else if (error) {
        content = <p className={styles.statusMessage}>{error}</p>;
    } else if (sensors.length === 0) {
        content = <p className={styles.statusMessage}>You have no sensors yet.</p>;
    } else {
        content = (
            <>
                <DashboardSlider ariaLabel="Sensor cards" itemsCount={sensors.length}>
                    {sensors.map(({ sensor, latest, todayMin, todayAvg, changePercent }) => (
                        <div key={sensor.id} className={styles.sliderSlide}>
                            <SensorCard
                                title={sensor.name}
                                type={sensor.type}
                                unit={sensor.unit}
                                value={latest ? latest.value : null}
                                todayMin={todayMin}
                                todayAvg={todayAvg}
                                changePercent={changePercent}
                            />
                        </div>
                    ))}
                </DashboardSlider>

                <DashboardSlider
                    ariaLabel="Sensor graphs"
                    itemsCount={sensors.length}
                    extraClassName={styles.graphSection}
                >
                    {sensors.map(({ sensor, history }) => (
                        <div key={sensor.id} className={styles.sliderSlide}>
                            <SensorGraph
                                data={history}
                                unit={sensor.unit}
                                title={sensor.name}
                            />
                        </div>
                    ))}
                </DashboardSlider>
            </>
        );
    }

    return (
        <div className={styles.dashboardContainer}>
            <div className={styles.dashboardNavbar}>
                <Navigation />
            </div>

            {content}
        </div>
    );
}
