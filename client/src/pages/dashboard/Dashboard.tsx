import { PointerEvent, ReactNode, useRef, useState } from "react";

import styles from "./Dashboard.module.css";

import SensorCard from "../../components/sensorCard/SensorCard";
import SensorGraph, { DataPoint } from "../../components/sensorGraph/SensorGraph";
import Navigation from "../../components/navigation/Navigation";

export interface SensorData {
    id: string | number;
    title: string;
    value: number;
    unit: string;
    timestamp?: String;
    isDark?: boolean;
}

const initialSensors: SensorData[] = [
    { id: 1, title: 'Temperature', value: 24.5, unit: '°C', isDark: false },
    { id: 2, title: 'Humidity', value: 45, unit: '%', isDark: false },
    { id: 3, title: 'CO₂', value: 620, unit: 'ppm', isDark: false },
];

const mockSensorData: SensorData[] = [
    { id: 1, title: 'Temperature', value: 24.5, unit: '°C', timestamp: '12:00', isDark: false },
    { id: 2, title: 'Humidity', value: 45, unit: '%', timestamp: '13:00', isDark: false },
    { id: 3, title: 'CO₂', value: 620, unit: 'ppm', timestamp: '14:00', isDark: false },
];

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

    const [history, setHistory] = useState<DataPoint[]>([
        { timestamp: '00:00', value: 19.8 },
        { timestamp: '01:00', value: 19.4 },
        { timestamp: '02:00', value: 19.1 },
        { timestamp: '03:00', value: 18.9 },
        { timestamp: '04:00', value: 18.7 },
        { timestamp: '05:00', value: 18.8 },
        { timestamp: '06:00', value: 19.2 },
        { timestamp: '07:00', value: 20.1 },
        { timestamp: '08:00', value: 21.3 },
        { timestamp: '09:00', value: 22.4 },
        { timestamp: '10:00', value: 23.2 },
        { timestamp: '11:00', value: 23.8 },
        { timestamp: '12:00', value: 24.1 },
        { timestamp: '13:00', value: 24.6 },
        { timestamp: '14:00', value: 25.2 },
        { timestamp: '15:00', value: 25.5 },
        { timestamp: '16:00', value: 25.1 },
        { timestamp: '17:00', value: 24.6 },
        { timestamp: '18:00', value: 23.8 },
        { timestamp: '19:00', value: 22.9 },
        { timestamp: '20:00', value: 22.1 },
        { timestamp: '21:00', value: 21.4 },
        { timestamp: '22:00', value: 20.7 },
        { timestamp: '23:00', value: 20.2 },
    ]);

    const addMeasurement = (time: string, val: number) => {
        setHistory((prev) => [...prev, { timestamp: time, value: val }]);
    };

    const removeOldest = () => {
        setHistory((prev) => prev.slice(1));
    };

    const removeNewest = () => {
        setHistory((prev) => prev.slice(0, -1));
    };

    const pushNewAndKeepMax = (time: string, val: number) => {
        setHistory((prev) => {
            const updated = [...prev, { timestamp: time, value: val }];
            return updated.length > 10 ? updated.slice(1) : updated;
        });
    };
    void addMeasurement;
    void removeOldest;
    void removeNewest;
    void pushNewAndKeepMax;

    return (
        <div className={styles.dashboardContainer}>
            <div className={styles.dashboardNavbar}>
                <Navigation />
            </div>

            <DashboardSlider ariaLabel="Sensor cards" itemsCount={initialSensors.length}>
                {initialSensors.map((sensor) => (
                    <div key={sensor.id} className={styles.sliderSlide}>
                        <SensorCard
                            title={sensor.title}
                            unit={sensor.unit}
                            value={sensor.value}
                            isDark={sensor.isDark}
                        />
                    </div>
                ))}
            </DashboardSlider>

            <DashboardSlider
                ariaLabel="Sensor graphs"
                itemsCount={mockSensorData.length}
                extraClassName={styles.graphSection}
            >
                {mockSensorData.map((sensor) => (
                    <div key={sensor.id} className={styles.sliderSlide}>
                        <SensorGraph
                            data={history}
                            unit={sensor.unit}
                            title={sensor.title}
                        />
                    </div>
                ))}
            </DashboardSlider>
        </div>
    );
}
