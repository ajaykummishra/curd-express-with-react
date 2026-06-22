import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export default function PageBreadcrumb({ items }) {
    return (
        <Breadcrumbs
            aria-label="breadcrumb"
            sx={{
                mb: 2,
                "& .MuiBreadcrumbs-separator": { mx: 0.5 },
                "& a, & p": { fontSize: "0.875rem" }
            }}
        >
            {items.map((item, index) => {
                const isLast = index === items.length - 1;

                if (isLast) {
                    return (
                        <Typography
                            key={item.label}
                            color="text.primary"
                            fontWeight={500}
                        >
                            {item.label}
                        </Typography>
                    );
                }

                return (
                    <Link
                        key={item.label}
                        component={RouterLink}
                        to={item.path}
                        underline="hover"
                        color="inherit"
                    >
                        {item.label}
                    </Link>
                );
            })}
        </Breadcrumbs>
    );
}

export function ListPageTitle({ title, subtitle, action }) {
    return (
        <Box
            sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: { xs: "flex-start", sm: "center" },
                flexDirection: { xs: "column", sm: "row" },
                gap: 2,
                mb: 2
            }}
        >
            <Box>
                <Typography
                    variant="h5"
                    sx={{
                        fontWeight: 700,
                        fontSize: { xs: "1.35rem", sm: "1.5rem" },
                        color: "#1e293b"
                    }}
                >
                    {title}
                </Typography>
                {subtitle && (
                    <Typography
                        variant="body2"
                        sx={{ color: "#64748b", mt: 0.25 }}
                    >
                        {subtitle}
                    </Typography>
                )}
            </Box>
            {action}
        </Box>
    );
}
