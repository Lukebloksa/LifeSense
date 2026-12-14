import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';

import { useTheme } from '../../hooks/useTheme';
import styles from './SensorGraph.module.css';

export interface DataPoint {
    timestamp: string;
    value: number;
}

type SensorGraphProps = {
    data: DataPoint[];
    unit: string;
    title: string;
};

function SensorGraph({ data, unit, title }: SensorGraphProps) {
    const { isDark } = useTheme();
    const axisColor = isDark ? '#00bf2a' : '#000000';
    const lineColor = isDark ? '#00bf2a' : '#31AE4D';
    const gridColor = isDark ? '#ffffff' : '#000000';
    const gridOpacity = isDark ? 0.14 : 0.1;

    return (
        <div className={styles.graphConteiner}>
            <div className={styles.graphHeader}>
                <span className={styles.graphTitle}>{title}</span>
            </div>

            {data.length === 0 ? (
                <div className={styles.emptyMessage}>No data for the last week</div>
            ) : (
            <ResponsiveContainer className={styles.sensorGraphContainer} width="100%" height="100%">
                <LineChart data={data}>
                    <CartesianGrid stroke={gridColor} strokeDasharray="3 3" opacity={gridOpacity} />
                    <XAxis dataKey="timestamp" stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} />
                    <YAxis stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} unit={unit} />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: isDark ? '#161b22' : '#ffffff',
                            borderColor: isDark ? '#2d333b' : '#e3e3e3',
                            color: isDark ? '#f1f1f1' : '#1e1e1e',
                            borderRadius: '12px',
                        }}
                    />
                    <Line
                        type="monotone"
                        dataKey="value"
                        stroke={lineColor}
                        strokeWidth={2}
                        dot={{ r: 3, fill: lineColor }}
                    />
                </LineChart>
            </ResponsiveContainer>
            )}
        </div>
    );
}

export default SensorGraph;
