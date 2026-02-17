import React, { useState, useEffect } from 'react';
import { getCanchas } from '../services/api';
import {
    Grid, Card, CardContent, CardMedia, Typography,
    Button, Box, Chip, Skeleton, FormControl, InputLabel, Select, MenuItem,
    Container
} from '@mui/material';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import GrassIcon from '@mui/icons-material/Grass';

export default function CourtList({ onSelectCourt }) {
    const [canchas, setCanchas] = useState([]);
    const [filters, setFilters] = useState({ tipo_grama: '', tamano: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadCanchas();
    }, [filters]);

    async function loadCanchas() {
        setLoading(true);
        try {
            const data = await getCanchas(filters);
            setCanchas(data.canchas || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <React.Fragment>
            <Box sx={{ mb: 4, display: 'flex', gap: 2, justifyContent: 'center' }}>
                <FormControl variant="outlined" sx={{ minWidth: 150 }}>
                    <InputLabel id="grama-label">Superficie</InputLabel>
                    <Select
                        labelId="grama-label"
                        name="tipo_grama"
                        value={filters.tipo_grama}
                        onChange={handleFilterChange}
                        label="Superficie"
                    >
                        <MenuItem value="">Todas</MenuItem>
                        <MenuItem value="Sintética">Sintética</MenuItem>
                        <MenuItem value="Natural">Natural</MenuItem>
                    </Select>
                </FormControl>

                <FormControl variant="outlined" sx={{ minWidth: 150 }}>
                    <InputLabel id="tamano-label">Tamaño</InputLabel>
                    <Select
                        labelId="tamano-label"
                        name="tamano"
                        value={filters.tamano}
                        onChange={handleFilterChange}
                        label="Tamaño"
                    >
                        <MenuItem value="">Todos</MenuItem>
                        <MenuItem value="F5">Futbol 5</MenuItem>
                        <MenuItem value="F6">Futbol 6</MenuItem>
                        <MenuItem value="F7">Futbol 7</MenuItem>
                        <MenuItem value="F9">Futbol 9</MenuItem>
                        <MenuItem value="F11">Futbol 11</MenuItem>
                    </Select>
                </FormControl>
            </Box>

            {loading ? (
                <Grid container spacing={3}>
                    {[1, 2, 3].map((n) => (
                        <Grid item xs={12} sm={6} md={4} key={n}>
                            <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2 }} />
                        </Grid>
                    ))}
                </Grid>
            ) : (
                <Grid container spacing={3}>
                    {canchas.map(cancha => (
                        <Grid item xs={12} sm={6} md={4} key={cancha.id}>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    transition: 'transform 0.2s',
                                    '&:hover': {
                                        transform: 'translateY(-5px)',
                                        boxShadow: 6
                                    }
                                }}
                            >
                                <Box sx={{
                                    height: 140,
                                    background: cancha.tipo_grama === 'Sintética' ? 'linear-gradient(45deg, #006064, #00838f)' : 'linear-gradient(45deg, #2e7d32, #43a047)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    <SportsSoccerIcon sx={{ fontSize: 60, color: 'rgba(255,255,255,0.2)' }} />
                                </Box>
                                <CardContent sx={{ flexGrow: 1 }}>
                                    <Typography gutterBottom variant="h5" component="h2" sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                                        {cancha.nombre}
                                    </Typography>

                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <Chip
                                            icon={<GrassIcon fontSize="small" />}
                                            label={cancha.tipo_grama}
                                            size="small"
                                            color={cancha.tipo_grama === 'Sintética' ? 'info' : 'success'}
                                            variant="outlined"
                                        />
                                        <Chip
                                            label={cancha.tamano}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </Box>

                                    <Typography variant="h6" color="text.primary">
                                        ${cancha.precio_hora.toLocaleString()} <Typography component="span" variant="body2" color="text.secondary">/ hora</Typography>
                                    </Typography>
                                </CardContent>
                                <Box sx={{ p: 2, pt: 0 }}>
                                    <Button
                                        variant="contained"
                                        fullWidth
                                        onClick={() => onSelectCourt(cancha)}
                                        sx={{ borderRadius: 2 }}
                                    >
                                        Reservar
                                    </Button>
                                </Box>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}
        </React.Fragment>
    );
}
