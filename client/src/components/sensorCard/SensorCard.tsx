import { Link } from "react-router-dom";

import styles from './SensorCard.module.css'
import { getSensorStatus } from "../../data/sensorCardData";

interface SensorCardProps {
    title: string;
    type: string;
    unit: string;
    // latest measured value, null when sensor has no data yet
    value: number | null;
    todayMin: number | null;
    todayAvg: number | null;
    // change against value 24 hours ago in percent
    changePercent: number | null;
}

// rounds big values (ppm) to whole numbers and small ones to one decimal place
function roundValue(value: number): number {
    return Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
}

// checks if unit is written right after number (22°C, 45%) or with space (800 ppm)
function isShortUnit(unit: string): boolean {
    return unit === '%' || unit.startsWith('°');
}

// formats value for small stat boxes, long units are left out so value fits
function formatStat(value: number | null, unit: string): string {
    if (value === null) return '-';
    return isShortUnit(unit) ? `${roundValue(value)}${unit}` : `${roundValue(value)}`;
}

function SensorCard({title, type, unit, value, todayMin, todayAvg, changePercent} : SensorCardProps) {
    const status = value === null ? null : getSensorStatus(type, value);
    const isIdeal = status?.segment.isIdeal ?? false;

    let pillClass = styles.pillNeutral;
    let pillLabel = 'No data';
    if (status) {
        pillLabel = isIdeal ? 'Optimal' : status.segment.label;
        pillClass = isIdeal ? styles.pillOptimal : status.segment.tone === 'high' ? styles.pillDanger : styles.pillWarning;
    }

    return (
        <article className={styles.sensorCard}>
            <header className={styles.cardHeader}>
                <span className={styles.cardTitle}>{title}</span>
                <span className={`${styles.pill} ${pillClass}`}>{pillLabel}</span>
            </header>

            <div className={styles.valueRow}>
                <strong className={styles.value}>
                    {value === null ? '-' : roundValue(value)}
                    {value !== null && (
                        <span className={isShortUnit(unit) ? undefined : styles.longUnit}>{unit}</span>
                    )}
                </strong>
                {changePercent !== null && (
                    <span className={styles.change} title="Change against the same time yesterday">
                        {changePercent >= 0 ? '+' : ''}{changePercent.toFixed(2)}% {changePercent >= 0 ? '↗' : '↘'}
                    </span>
                )}
            </div>

            <div className={styles.statsRow}>
                <div className={styles.statBox}>
                    <span className={styles.statLabel}>Min</span>
                    <span className={styles.statValue}>{formatStat(todayMin, unit)}</span>
                </div>
                <div className={styles.statBox}>
                    <span className={styles.statLabel}>Avg</span>
                    <span className={styles.statValue}>{formatStat(todayAvg, unit)}</span>
                </div>
                <div className={styles.statBox}>
                    <span className={styles.statLabel}>Ideal</span>
                    <span className={styles.statValue}>{status ? status.idealRange.replace(` ${unit}`, '') : '-'}</span>
                </div>
            </div>

            <footer className={styles.cardFooter}>
                <span className={styles.hint}>{status?.hint ?? 'Waiting for the first measurement.'}</span>
                {status && (
                    <Link to={`/explanation/${status.metric}`} className={styles.guideLink}>
                        {status.guideLabel} →
                    </Link>
                )}
            </footer>
        </article>
    )
}

export default SensorCard;
