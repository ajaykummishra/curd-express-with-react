import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import { Box, useMediaQuery, useTheme } from "@mui/material";

function formatDateLabel(date, short = false) {
    const value = new Date(`${date}T00:00:00`);

    if (short) {
        return value.toLocaleDateString("en-US", { day: "numeric" });
    }

    return value.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric"
    });
}

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload?.length) {
        return null;
    }

    return (
        <Box
            sx={{
                bgcolor: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 2,
                p: 1.5,
                boxShadow: "0 4px 12px rgba(15,23,42,0.08)"
            }}
        >
            <Box
                sx={{
                    fontWeight: 600,
                    mb: 0.75,
                    color: "#0f172a",
                    fontSize: 13
                }}
            >
                {formatDateLabel(label)}
            </Box>
            {payload.map((entry) => (
                <Box
                    key={entry.dataKey}
                    sx={{
                        color: entry.color,
                        fontSize: 12,
                        fontWeight: 500
                    }}
                >
                    {entry.name}: {entry.value}
                </Box>
            ))}
        </Box>
    );
}

export default function UserGrowthChart({ data }) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

    return (
        <Box sx={{ width: "100%", height: { xs: 260, sm: 320 }, minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={data}
                    margin={{
                        top: 8,
                        right: isMobile ? 4 : 8,
                        left: isMobile ? -20 : -12,
                        bottom: 0
                    }}
                >
                    <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                    />
                    <XAxis
                        dataKey="date"
                        tickFormatter={(value) =>
                            formatDateLabel(value, isMobile)
                        }
                        tick={{ fill: "#64748b", fontSize: isMobile ? 10 : 12 }}
                        axisLine={false}
                        tickLine={false}
                        minTickGap={isMobile ? 12 : 24}
                        interval={isMobile ? "preserveStartEnd" : "equidistantPreserveStart"}
                    />
                    <YAxis
                        allowDecimals={false}
                        tick={{ fill: "#64748b", fontSize: isMobile ? 10 : 12 }}
                        axisLine={false}
                        tickLine={false}
                        width={isMobile ? 28 : 40}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                        wrapperStyle={{
                            paddingTop: 12,
                            fontSize: isMobile ? 11 : 13
                        }}
                        formatter={(value) => (
                            <span style={{ color: "#475569" }}>{value}</span>
                        )}
                    />
                    <Line
                        type="monotone"
                        dataKey="newUsers"
                        name="New users"
                        stroke="#6366f1"
                        strokeWidth={2.5}
                        dot={isMobile ? false : { r: 3, fill: "#6366f1" }}
                        activeDot={{ r: 5 }}
                    />
                    <Line
                        type="monotone"
                        dataKey="totalUsers"
                        name="Total users"
                        stroke="#8b5cf6"
                        strokeWidth={2.5}
                        dot={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </Box>
    );
}
