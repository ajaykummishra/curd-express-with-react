import { InputAdornment, TextField } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";

export default function SearchField({
    value,
    onChange,
    placeholder = "Search...",
    sx = {}
}) {
    return (
        <TextField
            size="small"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            InputProps={{
                startAdornment: (
                    <InputAdornment position="start">
                        <SearchIcon
                            sx={{ color: "#94a3b8", fontSize: 20 }}
                        />
                    </InputAdornment>
                )
            }}
            sx={{
                minWidth: { xs: "100%", sm: 280 },
                "& .MuiOutlinedInput-root": {
                    bgcolor: "#fff"
                },
                ...sx
            }}
        />
    );
}
